/**
 * Interactive Zero-LLM 2D <-> 3D Structural Floorplan Engine (opt126)
 * Inspired by house-plan-designer, neonplan3d, Blueprint3D & pascalorg/editor:
 *   - Editable existing + newly drawn walls with true point-to-segment hit testing
 *   - Snapshots Undo/Redo stack (Cmd+Z / Cmd+Shift+Z + toolbar buttons)
 *   - Magnetic endpoint + 50mm grid + ortho snapping
 *   - Real-time 3D extrusion with physical door/window cutouts & demolition sync
 */
import * as THREE from 'three';

const WALL_MESH_RE = /(wall|partition|bulkhead|curtain|manifold|墙)/i;
const CEILING_MESH_RE = /(ceiling|soffit|roof|skylight|吊顶|天花|藻井)/i;

function uid(pfx = 'id') {
  return `${pfx}_${Math.random().toString(36).slice(2, 9)}`;
}

function cloneWalls(walls) {
  return (walls || []).map(w => ({
    ...w,
    openings: (w.openings || []).map(o => ({ ...o })),
  }));
}

function distToSegment(px, pz, x1, z1, x2, z2) {
  const vx = x2 - x1, vz = z2 - z1;
  const wx = px - x1, wz = pz - z1;
  const c1 = wx * vx + wz * vz;
  if (c1 <= 0) return { dist: Math.hypot(px - x1, pz - z1), t: 0, cx: x1, cz: z1 };
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return { dist: Math.hypot(px - x2, pz - z2), t: 1, cx: x2, cz: z2 };
  const t = c1 / Math.max(1e-9, c2);
  const cx = x1 + t * vx, cz = z1 + t * vz;
  return { dist: Math.hypot(px - cx, pz - cz), t, cx, cz };
}

export function extractFloorFromGLB(floorRoot, defaultHeightMm = 2800) {
  const walls = [];
  const slabs = [];
  const bbox = new THREE.Box3();
  if (!floorRoot) return { walls, slabs, bbox };

  floorRoot.updateWorldMatrix(true, true);
  const b = new THREE.Box3();
  const sz = new THREE.Vector3();
  const ctr = new THREE.Vector3();

  floorRoot.traverse((ch) => {
    if (!ch.isMesh) return;
    b.setFromObject(ch);
    if (b.isEmpty()) return;
    b.getSize(sz);
    b.getCenter(ctr);
    const n = ch.name || '';
    if (/(slab|floor|ground|terrain|底板|楼板)/i.test(n) && sz.x > 1.0 && sz.z > 1.0 && sz.y < 0.8) {
      slabs.push({ minX: b.min.x, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z });
      bbox.expandByPoint(b.min);
      bbox.expandByPoint(b.max);
      return;
    }
    if (!WALL_MESH_RE.test(n) || sz.y < 1.1) return;
    const spanX = sz.x, spanZ = sz.z;
    const maxSpan = Math.max(spanX, spanZ);
    const minSpan = Math.min(spanX, spanZ);
    if (maxSpan < 0.45) return;
    bbox.expandByPoint(b.min);
    bbox.expandByPoint(b.max);

    // Axis-aligned centerline extraction
    let x1, z1, x2, z2, thickM;
    if (spanX >= spanZ) {
      x1 = b.min.x; x2 = b.max.x;
      z1 = ctr.z; z2 = ctr.z;
      thickM = minSpan;
    } else {
      x1 = ctr.x; x2 = ctr.x;
      z1 = b.min.z; z2 = b.max.z;
      thickM = minSpan;
    }
    const thickMm = Math.max(100, Math.min(450, Math.round((thickM * 1000) / 10) * 10));
    const dup = walls.some(w =>
      Math.hypot(w.x1 - x1, w.z1 - z1) < 0.14 && Math.hypot(w.x2 - x2, w.z2 - z2) < 0.14
    );
    if (!dup) {
      walls.push({
        id: uid('w'),
        x1: +x1.toFixed(3),
        z1: +z1.toFixed(3),
        x2: +x2.toFixed(3),
        z2: +z2.toFixed(3),
        thickMm,
        heightMm: Math.max(2200, Math.round(sz.y * 1000)) || defaultHeightMm,
        origin: 'existing',
        demolished: false,
        meshName: n,
        openings: [],
      });
    }
  });

  // Fallback perimeter if no individual wall mesh matched
  if (!walls.length && !bbox.isEmpty()) {
    const x0 = +bbox.min.x.toFixed(2), x1 = +bbox.max.x.toFixed(2);
    const z0 = +bbox.min.z.toFixed(2), z1 = +bbox.max.z.toFixed(2);
    [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]].forEach(([a, c, d, e]) => {
      walls.push({
        id: uid('w'), x1: a, z1: c, x2: d, z2: e,
        thickMm: 200, heightMm: defaultHeightMm, origin: 'existing', demolished: false, openings: [],
      });
    });
  }

  return { walls, slabs, bbox };
}

export class Plan2DEditor {
  constructor({ canvas, previewGroup, floorZMap, onStateChange, onStatus }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.previewGroup = previewGroup;
    this.floorZMap = floorZMap;
    this.onStateChange = onStateChange || (() => {});
    this.onStatus = onStatus || (() => {});

    this.floorKey = '1F';
    this.floorRoot = null;
    this.tool = 'wall'; // 'select' | 'wall' | 'door' | 'window' | 'erase'
    this.walls = [];
    this.slabs = [];
    this.bbox = new THREE.Box3();
    this.history = [];
    this.redoStack = [];
    this.cam = { cx: 0, cz: 0, pxPerM: 38 };

    this.wallThickMm = 200;
    this.wallHeightMm = 2800;

    this.hoverHit = null;
    this.selectedWallId = null;
    this.snapPt = null;
    this.drag = null; // { kind: 'wall'|'pan'|'handle', ... }

    this.bindEvents();
  }

  setFloor(floorKey, floorRoot, savedPlanItems = []) {
    this.floorKey = floorKey;
    this.floorRoot = floorRoot;
    this.history = [];
    this.redoStack = [];
    this.selectedWallId = null;
    this.hoverHit = null;

    const extracted = extractFloorFromGLB(floorRoot, this.wallHeightMm);
    this.slabs = extracted.slabs;
    this.bbox = extracted.bbox;
    this.walls = extracted.walls;

    // Merge saved edits cleanly
    if (Array.isArray(savedPlanItems) && savedPlanItems.length) {
      for (const item of savedPlanItems) {
        if (item.origin === 'existing' && item.meshName) {
          const ex = this.walls.find(w => w.meshName === item.meshName);
          if (ex) {
            ex.demolished = Boolean(item.demolished);
            ex.openings = (item.openings || []).map(o => ({ ...o }));
            continue;
          }
        }
        this.walls.push({
          id: item.id || uid('w'),
          x1: Number(item.x1) || 0,
          z1: Number(item.z1) || 0,
          x2: Number(item.x2) || 0,
          z2: Number(item.z2) || 0,
          thickMm: item.thickMm || 200,
          heightMm: item.heightMm || 2800,
          origin: item.origin || 'new',
          demolished: Boolean(item.demolished),
          meshName: item.meshName || '',
          openings: (item.openings || []).map(o => ({ ...o })),
        });
      }
    }

    this.fitView();
    this.draw();
    this.emitChange();
  }

  fitView() {
    if (this.bbox.isEmpty()) {
      this.cam = { cx: 0, cz: 0, pxPerM: 38 };
      return;
    }
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const vw = Math.max(300, rect?.width || 700);
    const vh = Math.max(240, rect?.height || 500);
    const ctr = this.bbox.getCenter(new THREE.Vector3());
    const sz = this.bbox.getSize(new THREE.Vector3());
    this.cam.cx = ctr.x;
    this.cam.cz = ctr.z;
    const px = Math.min(vw * 0.72 / Math.max(2, sz.x), vh * 0.68 / Math.max(2, sz.z));
    this.cam.pxPerM = Math.max(18, Math.min(72, px));
  }

  setTool(tool) {
    this.tool = tool;
    this.drag = null;
    this.draw();
    const hints = {
      wall: '按住左键拖拽画墙（自动捕捉 50mm 网格与端点 · 按 Shift 正交）',
      door: '悬停任意墙体点击插入 900mm 门洞',
      window: '悬停任意墙体点击插入 1400mm 窗洞',
      erase: '点击门窗洞口、新建墙或已有墙体进行删除 / 拆除',
      select: '点击选中墙体拖拽端点调尺，拖拽空白处平移图纸',
    };
    this.onStatus(hints[tool] || '');
  }

  setCeilingsVisibleForPlan(inPlanMode) {
    if (!this.floorRoot) return;
    this.floorRoot.traverse((ch) => {
      if (!ch.isMesh) return;
      if (CEILING_MESH_RE.test(ch.name || '')) {
        if (ch.userData._origVisPlan === undefined) ch.userData._origVisPlan = ch.visible;
        ch.visible = inPlanMode ? false : ch.userData._origVisPlan;
      }
    });
  }

  pushHistory() {
    this.history.push(cloneWalls(this.walls));
    if (this.history.length > 60) this.history.shift();
    this.redoStack = [];
  }

  undo() {
    if (!this.history.length) return false;
    this.redoStack.push(cloneWalls(this.walls));
    this.walls = this.history.pop();
    this.selectedWallId = null;
    this.syncPlan3D();
    this.draw();
    this.emitChange();
    return true;
  }

  redo() {
    if (!this.redoStack.length) return false;
    this.history.push(cloneWalls(this.walls));
    this.walls = this.redoStack.pop();
    this.selectedWallId = null;
    this.syncPlan3D();
    this.draw();
    this.emitChange();
    return true;
  }

  resetAll() {
    this.pushHistory();
    this.walls = this.walls
      .filter(w => w.origin === 'existing')
      .map(w => ({ ...w, demolished: false, openings: [] }));
    this.syncPlan3D();
    this.draw();
    this.emitChange();
  }

  getPersistableEdits() {
    return this.walls
      .filter(w => w.origin === 'new' || w.demolished || (w.openings && w.openings.length))
      .map(w => ({ ...w, openings: (w.openings || []).map(o => ({ ...o })) }));
  }

  screenToWorldRaw(sx, sy) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: this.cam.cx + (sx - rect.left - rect.width / 2) / this.cam.pxPerM,
      z: this.cam.cz + (sy - rect.top - rect.height / 2) / this.cam.pxPerM,
    };
  }

  snapWorld(rawPt, anchorPt = null, forceOrtho = false) {
    let best = null;
    let bestDist = 0.24;
    for (const w of this.walls) {
      for (const [px, pz] of [[w.x1, w.z1], [w.x2, w.z2]]) {
        const d = Math.hypot(rawPt.x - px, rawPt.z - pz);
        if (d < bestDist) {
          bestDist = d;
          best = { x: px, z: pz, snappedEndpoint: true };
        }
      }
    }
    let pt = best || {
      x: Math.round(rawPt.x * 20) / 20,
      z: Math.round(rawPt.z * 20) / 20,
      snappedEndpoint: false,
    };
    if (anchorPt && !best) {
      const dx = pt.x - anchorPt.x, dz = pt.z - anchorPt.z;
      if (forceOrtho || Math.abs(dz) < Math.abs(dx) * 0.09) pt.z = anchorPt.z;
      else if (Math.abs(dx) < Math.abs(dz) * 0.09) pt.x = anchorPt.x;
    }
    return pt;
  }

  worldToScreen(wx, wz) {
    return {
      x: this.canvas.width / 2 + (wx - this.cam.cx) * this.cam.pxPerM,
      y: this.canvas.height / 2 + (wz - this.cam.cz) * this.cam.pxPerM,
    };
  }

  hitTest(rawPt) {
    // 1. Check openings first
    for (let i = this.walls.length - 1; i >= 0; i--) {
      const w = this.walls[i];
      if (w.demolished) continue;
      for (const op of (w.openings || [])) {
        const ox = w.x1 + (w.x2 - w.x1) * op.t;
        const oz = w.z1 + (w.z2 - w.z1) * op.t;
        if (Math.hypot(rawPt.x - ox, rawPt.z - oz) <= Math.max(0.36, (op.widthMm / 2000) + 0.12)) {
          return { target: 'opening', wall: w, opening: op, t: op.t, cx: ox, cz: oz };
        }
      }
    }
    // 2. Check walls
    let best = null;
    let minDist = 1e9;
    for (let i = this.walls.length - 1; i >= 0; i--) {
      const w = this.walls[i];
      const hit = distToSegment(rawPt.x, rawPt.z, w.x1, w.z1, w.x2, w.z2);
      const tol = Math.max(0.26, (w.thickMm / 2000) + 0.14);
      if (hit.dist <= tol && hit.dist < minDist) {
        minDist = hit.dist;
        best = { target: 'wall', wall: w, t: Math.max(0.1, Math.min(0.9, hit.t)), cx: hit.cx, cz: hit.cz };
      }
    }
    return best;
  }

  bindEvents() {
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      const raw = this.screenToWorldRaw(e.clientX, e.clientY);

      if (this.tool === 'wall') {
        const sp = this.snapWorld(raw);
        this.drag = { kind: 'wall', x1: sp.x, z1: sp.z, x2: sp.x, z2: sp.z };
        this.draw();
        return;
      }

      if (this.tool === 'door' || this.tool === 'window') {
        const hit = this.hitTest(raw);
        if (hit && hit.wall && !hit.wall.demolished) {
          this.pushHistory();
          hit.wall.openings = hit.wall.openings || [];
          hit.wall.openings.push({
            id: uid('op'),
            kind: this.tool,
            t: hit.t,
            widthMm: this.tool === 'door' ? 900 : 1400,
            heightMm: this.tool === 'door' ? 2150 : 1400,
            sillMm: this.tool === 'door' ? 0 : 900,
          });
          this.syncPlan3D();
          this.draw();
          this.emitChange();
        }
        return;
      }

      if (this.tool === 'erase') {
        const hit = this.hitTest(raw);
        if (hit) {
          this.pushHistory();
          if (hit.target === 'opening') {
            hit.wall.openings = hit.wall.openings.filter(o => o.id !== hit.opening.id);
          } else if (hit.wall.origin === 'new') {
            this.walls = this.walls.filter(w => w.id !== hit.wall.id);
          } else {
            hit.wall.demolished = !hit.wall.demolished;
          }
          this.hoverHit = null;
          this.syncPlan3D();
          this.draw();
          this.emitChange();
        }
        return;
      }

      if (this.tool === 'select') {
        if (this.selectedWallId) {
          const sw = this.walls.find(w => w.id === this.selectedWallId);
          if (sw) {
            if (Math.hypot(raw.x - sw.x1, raw.z - sw.z1) < 0.30) {
              this.pushHistory();
              this.drag = { kind: 'handle', wall: sw, end: 1 };
              return;
            }
            if (Math.hypot(raw.x - sw.x2, raw.z - sw.z2) < 0.30) {
              this.pushHistory();
              this.drag = { kind: 'handle', wall: sw, end: 2 };
              return;
            }
          }
        }
        const hit = this.hitTest(raw);
        if (hit && hit.wall && hit.wall.origin === 'new') {
          this.selectedWallId = hit.wall.id;
          this.draw();
        } else {
          this.selectedWallId = hit?.wall?.id || null;
          this.drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, cx0: this.cam.cx, cz0: this.cam.cz };
          this.draw();
        }
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.canvas.offsetParent === null) return;
      const raw = this.screenToWorldRaw(e.clientX, e.clientY);

      if (this.drag?.kind === 'pan') {
        this.cam.cx = this.drag.cx0 - (e.clientX - this.drag.sx) / this.cam.pxPerM;
        this.cam.cz = this.drag.cz0 - (e.clientY - this.drag.sy) / this.cam.pxPerM;
        this.draw();
        return;
      }
      if (this.drag?.kind === 'wall') {
        const sp = this.snapWorld(raw, { x: this.drag.x1, z: this.drag.z1 }, e.shiftKey);
        this.drag.x2 = sp.x; this.drag.z2 = sp.z;
        this.snapPt = sp;
        const lenMm = Math.round(Math.hypot(sp.x - this.drag.x1, sp.z - this.drag.z1) * 1000);
        this.onStatus(`新建墙体 ${lenMm} mm`);
        this.draw();
        return;
      }
      if (this.drag?.kind === 'handle') {
        const other = this.drag.end === 1 ? { x: this.drag.wall.x2, z: this.drag.wall.z2 } : { x: this.drag.wall.x1, z: this.drag.wall.z1 };
        const sp = this.snapWorld(raw, other, e.shiftKey);
        if (this.drag.end === 1) { this.drag.wall.x1 = sp.x; this.drag.wall.z1 = sp.z; }
        else { this.drag.wall.x2 = sp.x; this.drag.wall.z2 = sp.z; }
        this.syncPlan3D();
        this.draw();
        this.emitChange();
        return;
      }

      this.snapPt = this.tool === 'wall' ? this.snapWorld(raw) : null;
      this.hoverHit = (this.tool === 'erase' || this.tool === 'door' || this.tool === 'window' || this.tool === 'select')
        ? this.hitTest(raw)
        : null;
      this.draw();
    });

    window.addEventListener('mouseup', () => {
      if (!this.drag) return;
      if (this.drag.kind === 'wall') {
        const len = Math.hypot(this.drag.x2 - this.drag.x1, this.drag.z2 - this.drag.z1);
        if (len >= 0.2) {
          this.pushHistory();
          this.walls.push({
            id: uid('w'),
            x1: this.drag.x1, z1: this.drag.z1, x2: this.drag.x2, z2: this.drag.z2,
            thickMm: this.wallThickMm,
            heightMm: this.wallHeightMm,
            origin: 'new',
            demolished: false,
            openings: [],
          });
          this.syncPlan3D();
          this.emitChange();
        }
      }
      this.drag = null;
      this.draw();
    });

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.cam.pxPerM = Math.max(12, Math.min(120, this.cam.pxPerM * (e.deltaY > 0 ? 0.9 : 1.1)));
      this.draw();
    }, { passive: false });
  }

  emitChange() {
    let newLen = 0, demoCount = 0, opCount = 0, newWallCount = 0;
    for (const w of this.walls) {
      if (w.origin === 'new') { newWallCount++; newLen += Math.hypot(w.x2 - w.x1, w.z2 - w.z1); }
      if (w.demolished) demoCount++;
      opCount += (w.openings || []).length;
    }
    this.onStateChange({
      wallCount: newWallCount,
      demoCount,
      totalLenM: newLen,
      openingCount: opCount,
      canUndo: this.history.length > 0,
      canRedo: this.redoStack.length > 0,
    });
  }

  draw() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    if (!rect || rect.width < 10 || rect.height < 10) return;
    if (this.canvas.width !== Math.floor(rect.width) || this.canvas.height !== Math.floor(rect.height)) {
      this.canvas.width = Math.floor(rect.width);
      this.canvas.height = Math.floor(rect.height);
    }
    const ctx = this.ctx;
    ctx.fillStyle = '#0D1017';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 1m Grid
    const step = this.cam.pxPerM;
    const ox = ((-this.cam.cx) * step + this.canvas.width / 2) % step;
    const oy = ((-this.cam.cz) * step + this.canvas.height / 2) % step;
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ox; x < this.canvas.width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, this.canvas.height); }
    for (let y = oy; y < this.canvas.height; y += step) { ctx.moveTo(0, y); ctx.lineTo(this.canvas.width, y); }
    ctx.stroke();

    // Subtle Slab Underlay
    ctx.fillStyle = 'rgba(148, 163, 184, 0.06)';
    for (const s of this.slabs) {
      const p1 = this.worldToScreen(s.minX, s.minZ);
      const p2 = this.worldToScreen(s.maxX, s.maxZ);
      ctx.fillRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
    }

    // Walls
    for (const w of this.walls) {
      const a = this.worldToScreen(w.x1, w.z1);
      const b = this.worldToScreen(w.x2, w.z2);
      const thickPx = Math.max(4, (w.thickMm / 1000) * this.cam.pxPerM);
      const isHoverErase = this.tool === 'erase' && this.hoverHit?.target === 'wall' && this.hoverHit.wall.id === w.id;
      const isSelected = this.selectedWallId === w.id;

      ctx.save();
      ctx.lineCap = 'square';
      if (w.demolished) {
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.72)';
        ctx.lineWidth = Math.max(2, thickPx * 0.6);
      } else if (isHoverErase) {
        ctx.strokeStyle = '#F87171';
        ctx.lineWidth = thickPx + 3;
      } else if (isSelected) {
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = thickPx + 2;
      } else if (w.origin === 'new') {
        ctx.strokeStyle = '#E6CFA0';
        ctx.lineWidth = thickPx;
      } else {
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)';
        ctx.lineWidth = thickPx;
      }
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.restore();

      // Openings on this wall
      if (!w.demolished) {
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        for (const op of (w.openings || [])) {
          const mx = a.x + (b.x - a.x) * op.t;
          const my = a.y + (b.y - a.y) * op.t;
          const opPx = (op.widthMm / 1000) * this.cam.pxPerM;
          const isHoverOp = this.tool === 'erase' && this.hoverHit?.target === 'opening' && this.hoverHit.opening.id === op.id;

          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(ang);
          ctx.fillStyle = '#0D1017';
          ctx.fillRect(-opPx / 2, -thickPx / 2 - 1, opPx, thickPx + 2);
          if (op.kind === 'door') {
            ctx.strokeStyle = isHoverOp ? '#F87171' : '#38BDF8';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(-opPx / 2, 0);
            ctx.lineTo(-opPx / 2, -opPx);
            ctx.arc(-opPx / 2, 0, opPx, -Math.PI / 2, 0);
            ctx.stroke();
          } else {
            ctx.strokeStyle = isHoverOp ? '#F87171' : '#60A5FA';
            ctx.lineWidth = 2;
            ctx.strokeRect(-opPx / 2, -thickPx / 2, opPx, thickPx);
            ctx.beginPath(); ctx.moveTo(-opPx / 2, 0); ctx.lineTo(opPx / 2, 0); ctx.stroke();
          }
          ctx.restore();
        }
      }

      if (w.origin === 'new' || isSelected) {
        const lenMm = Math.round(Math.hypot(w.x2 - w.x1, w.z2 - w.z1) * 1000);
        ctx.fillStyle = w.demolished ? '#FCA5A5' : '#FDE68A';
        ctx.font = '11px JetBrains Mono, monospace';
        ctx.fillText(`${lenMm}mm`, (a.x + b.x) / 2 + 6, (a.y + b.y) / 2 - 7);
      }

      if (isSelected && w.origin === 'new') {
        for (const pt of [a, b]) {
          ctx.fillStyle = '#C8A96E';
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Hover preview for Door / Window placement
    if ((this.tool === 'door' || this.tool === 'window') && this.hoverHit?.wall && !this.hoverHit.wall.demolished) {
      const p = this.worldToScreen(this.hoverHit.cx, this.hoverHit.cz);
      ctx.strokeStyle = this.tool === 'door' ? '#38BDF8' : '#60A5FA';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.stroke();
    }

    // Active drag wall preview
    if (this.drag?.kind === 'wall') {
      const a = this.worldToScreen(this.drag.x1, this.drag.z1);
      const b = this.worldToScreen(this.drag.x2, this.drag.z2);
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = Math.max(5, (this.wallThickMm / 1000) * this.cam.pxPerM);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    // Magnetic snap indicator
    if (this.snapPt && this.tool === 'wall') {
      const sp = this.worldToScreen(this.snapPt.x, this.snapPt.z);
      ctx.strokeStyle = this.snapPt.snappedEndpoint ? '#FBBF24' : 'rgba(200, 169, 110, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, this.snapPt.snappedEndpoint ? 7 : 4, 0, Math.PI * 2); ctx.stroke();
    }
  }

  syncPlan3D() {
    while (this.previewGroup.children.length) {
      const c = this.previewGroup.children.pop();
      if (c.geometry) c.geometry.dispose();
    }
    const baseY = this.floorZMap[this.floorKey] ?? 0.0;
    const matNewWall = syncMats.wall || (syncMats.wall = new THREE.MeshStandardMaterial({ color: 0xE5DFD3, roughness: 0.78, metalness: 0.04 }));
    const matBrassCap = syncMats.cap || (syncMats.cap = new THREE.MeshStandardMaterial({ color: 0xC8A96E, roughness: 0.35, metalness: 0.72 }));
    const matDemo = syncMats.demo || (syncMats.demo = new THREE.MeshBasicMaterial({ color: 0xF87171, transparent: true, opacity: 0.55 }));
    const matDoor = syncMats.door || (syncMats.door = new THREE.MeshStandardMaterial({ color: 0x8B6F4E, roughness: 0.55, metalness: 0.05 }));
    const matGlass = syncMats.glass || (syncMats.glass = new THREE.MeshStandardMaterial({ color: 0x7DD3FC, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.42 }));

    // Track original GLB walls overridden (demolished or has new openings)
    const overrideHiddenMeshes = new Set();
    for (const w of this.walls) {
      if (w.origin === 'existing' && w.meshName && (w.demolished || (w.openings && w.openings.length > 0))) {
        overrideHiddenMeshes.add(w.meshName);
      }
    }
    if (this.floorRoot) {
      this.floorRoot.traverse((ch) => {
        if (!ch.isMesh) return;
        if (CEILING_MESH_RE.test(ch.name || '')) return;
        if (WALL_MESH_RE.test(ch.name || '')) {
          if (ch.userData._origVisWall === undefined) ch.userData._origVisWall = ch.visible;
          ch.visible = overrideHiddenMeshes.has(ch.name) ? false : ch.userData._origVisPlan ?? ch.userData._origVisWall;
        }
      });
    }

    for (const w of this.walls) {
      const dx = w.x2 - w.x1, dz = w.z2 - w.z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) continue;
      const angle = Math.atan2(dz, dx);
      const thick = (w.thickMm || 200) / 1000;
      const h = (w.heightMm || 2800) / 1000;

      if (w.demolished) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(len, 0.03, thick), matDemo);
        strip.position.set((w.x1 + w.x2) / 2, baseY + 0.02, (w.z1 + w.z2) / 2);
        strip.rotation.y = -angle;
        this.previewGroup.add(strip);
        continue;
      }

      const needBuild = w.origin === 'new' || (w.openings && w.openings.length > 0);
      if (!needBuild) continue;

      const wallGrp = new THREE.Group();
      wallGrp.position.set(w.x1, baseY, w.z1);
      wallGrp.rotation.y = -angle;

      const ops = [...(w.openings || [])].sort((a, b) => a.t - b.t);
      let cursor = 0;

      const addBox = (lx1, lx2, y0, y1, tZ, mat) => {
        const slen = lx2 - lx1;
        const sh = y1 - y0;
        if (slen <= 0.02 || sh <= 0.02) return;
        const m = new THREE.Mesh(new THREE.BoxGeometry(slen, sh, tZ), mat);
        m.position.set((lx1 + lx2) / 2, (y0 + y1) / 2, 0);
        m.castShadow = true; m.receiveShadow = true;
        wallGrp.add(m);
      };

      for (const op of ops) {
        const ow = Math.min(len * 0.75, (op.widthMm || 900) / 1000);
        const cx = Math.max(ow / 2 + 0.05, Math.min(len - ow / 2 - 0.05, op.t * len));
        const ox0 = Math.max(cursor, cx - ow / 2);
        const ox1 = Math.min(len, cx + ow / 2);

        addBox(cursor, ox0, 0, h, thick, matNewWall);
        const oh = Math.min(h - 0.12, (op.heightMm || 2150) / 1000);
        const sill = Math.max(0, (op.sillMm || 0) / 1000);
        if (sill > 0.02) addBox(ox0, ox1, 0, sill, thick, matNewWall);
        addBox(ox0, ox1, sill + oh, h, thick, matNewWall);

        if (op.kind === 'door') {
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(ox1 - ox0, oh, 0.045), matDoor);
          leaf.position.set(ox0 + (ox1 - ox0) * 0.16, oh / 2, -(ox1 - ox0) * 0.32);
          leaf.rotation.y = 0.55;
          wallGrp.add(leaf);
        } else {
          const glass = new THREE.Mesh(new THREE.BoxGeometry(ox1 - ox0, oh, 0.03), matGlass);
          glass.position.set((ox0 + ox1) / 2, sill + oh / 2, 0);
          wallGrp.add(glass);
        }
        cursor = Math.max(cursor, ox1);
      }
      addBox(cursor, len, 0, h, thick, matNewWall);

      if (w.origin === 'new') {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(len, 0.025, thick + 0.01), matBrassCap);
        cap.position.set(len / 2, h + 0.012, 0);
        wallGrp.add(cap);
      }
      this.previewGroup.add(wallGrp);
    }
  }

  focusCamera(camera, controls) {
    if (!this.bbox.isEmpty()) {
      const ctr = this.bbox.getCenter(new THREE.Vector3());
      const sz = this.bbox.getSize(new THREE.Vector3());
      const span = Math.max(sz.x, sz.z, 6);
      const baseY = this.floorZMap[this.floorKey] ?? ctr.y;
      controls.target.set(ctr.x, baseY + 1.0, ctr.z);
      camera.position.set(ctr.x + span * 0.55, baseY + span * 0.92, ctr.z + span * 0.85);
      camera.lookAt(controls.target);
      controls.update();
    }
  }

  getDxfEntities() {
    const lines = [], texts = [];
    for (const w of this.walls) {
      const layer = w.demolished ? 'A-WALL-DEMO' : (w.origin === 'new' ? 'A-WALL-NEW' : 'A-WALL');
      lines.push({ layer, x1: w.x1 * 1000, y1: w.z1 * 1000, x2: w.x2 * 1000, y2: w.z2 * 1000 });
      for (const op of (w.openings || [])) {
        const ox = (w.x1 + (w.x2 - w.x1) * op.t) * 1000;
        const oz = (w.z1 + (w.z2 - w.z1) * op.t) * 1000;
        texts.push({ layer: op.kind === 'door' ? 'A-DOOR' : 'A-WIND', x: ox, y: oz, h: 110, txt: `${op.kind.toUpperCase()} ${op.widthMm}` });
      }
    }
    texts.push({ layer: 'A-ANNO', x: 0, y: 4000, h: 180, txt: `${this.floorKey} FLOOR PLAN (MM)` });
    return { lines, texts };
  }
}

const syncMats = {};
