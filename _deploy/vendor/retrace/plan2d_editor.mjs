/**
 * Interactive Zero-LLM 2D <-> 3D Structural Floorplan Engine (opt128)
 * Strict 1:1 2D <-> 3D Scope Parity:
 *   - Renders EVERY active wall (both existing & newly drawn) directly from the 2D wall graph
 *   - Supports 'all' (full floor shell) AND 'focus' (single local wall zone <= 3.2m) in BOTH 2D & 3D
 *   - Supports reference underlay image tracing, DXF LINE import, area CSV export & full Undo/Redo
 */
import * as THREE from 'three';

const WALL_MESH_RE = /(wall|partition|bulkhead|curtain|manifold|墙)/i;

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
  const ySamples = [];
  const bbox = new THREE.Box3();
  if (!floorRoot) return { walls, slabs, bbox, baseY: null };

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
      slabs.push({ minX: b.min.x, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z, topY: b.max.y, minY: b.min.y });
      ySamples.push(b.max.y);
      bbox.expandByPoint(b.min);
      bbox.expandByPoint(b.max);
      return;
    }
    if (!WALL_MESH_RE.test(n) || sz.y < 1.1) return;
    const maxSpan = Math.max(sz.x, sz.z);
    const minSpan = Math.min(sz.x, sz.z);
    if (maxSpan < 0.45) return;
    ySamples.push(b.min.y);
    bbox.expandByPoint(b.min);
    bbox.expandByPoint(b.max);

    let x1, z1, x2, z2, thickM;
    if (sz.x >= sz.z) {
      x1 = b.min.x; x2 = b.max.x; z1 = ctr.z; z2 = ctr.z; thickM = minSpan;
    } else {
      x1 = ctr.x; x2 = ctr.x; z1 = b.min.z; z2 = b.max.z; thickM = minSpan;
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

  let baseY = null;
  if (slabs.length) {
    const slabTops = slabs.map(s => s.topY).sort((a, c) => a - c);
    baseY = slabTops[Math.floor(slabTops.length / 2)];
  } else if (ySamples.length) {
    const sorted = [...ySamples].sort((a, c) => a - c);
    baseY = sorted[Math.floor(sorted.length / 2)];
  } else if (!bbox.isEmpty()) {
    baseY = bbox.min.y;
  }

  return { walls, slabs, bbox, baseY };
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
    this.floorBaseY = 0;
    this.tool = 'wall';
    this.scopeMode = 'all'; // 'all' | 'focus'
    this.focusWallId = null;
    this.walls = [];
    this.slabs = [];
    this.bbox = new THREE.Box3();
    this.history = [];
    this.redoStack = [];
    this.cam = { cx: 0, cz: 0, pxPerM: 38 };

    this.wallThickMm = 200;
    this.wallHeightMm = 2800;
    this.underlayImg = null;
    this.underlayOpacity = 0.38;

    this.hoverHit = null;
    this.selectedWallId = null;
    this.snapPt = null;
    this.drag = null;

    this.bindEvents();
  }

  setFloor(floorKey, floorRoot, savedPlanItems = []) {
    this.floorKey = floorKey;
    this.floorRoot = floorRoot;
    this.history = [];
    this.redoStack = [];
    this.selectedWallId = null;
    this.focusWallId = null;
    this.hoverHit = null;

    const extracted = extractFloorFromGLB(floorRoot, this.wallHeightMm);
    this.slabs = extracted.slabs;
    this.bbox = extracted.bbox;
    this.walls = extracted.walls;
    this.floorBaseY = (extracted.baseY !== null && Number.isFinite(extracted.baseY))
      ? +extracted.baseY.toFixed(3)
      : (this.floorZMap[floorKey] ?? 0.0);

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

    if (this.walls.length && !this.focusWallId) {
      this.focusWallId = (this.walls.find(w => w.origin === 'new') || this.walls[0]).id;
    }

    this.fitView();
    this.draw();
    this.emitChange();
  }

  getActiveWalls() {
    if (this.scopeMode !== 'focus' || !this.walls.length) return this.walls;
    const anchor = this.walls.find(w => w.id === (this.selectedWallId || this.focusWallId)) || this.walls[0];
    if (!anchor) return this.walls;
    const ax = (anchor.x1 + anchor.x2) / 2;
    const az = (anchor.z1 + anchor.z2) / 2;
    const near = this.walls.filter((w) => {
      if (w.id === anchor.id) return true;
      const d1 = Math.hypot(w.x1 - ax, w.z1 - az);
      const d2 = Math.hypot(w.x2 - ax, w.z2 - az);
      const dm = Math.hypot((w.x1 + w.x2) / 2 - ax, (w.z1 + w.z2) / 2 - az);
      return Math.min(d1, d2, dm) <= 3.6;
    });
    return near.length ? near : [anchor];
  }

  getActiveBounds() {
    const active = this.getActiveWalls();
    const b = new THREE.Box3();
    for (const w of active) {
      b.expandByPoint(new THREE.Vector3(w.x1, 0, w.z1));
      b.expandByPoint(new THREE.Vector3(w.x2, (w.heightMm || 2800) / 1000, w.z2));
    }
    if (b.isEmpty() && !this.bbox.isEmpty()) return this.bbox.clone();
    return b;
  }

  setScopeMode(mode) {
    this.scopeMode = mode === 'focus' ? 'focus' : 'all';
    if (this.scopeMode === 'focus' && !this.selectedWallId && !this.focusWallId && this.walls.length) {
      this.focusWallId = this.walls[0].id;
    }
    this.fitView();
    this.syncPlan3D();
    this.draw();
    this.emitChange();
  }

  setUnderlayImage(img) {
    this.underlayImg = img || null;
    this.draw();
  }

  importDxfText(dxfText) {
    const tokens = String(dxfText || '').split(/\r?\n/).map(s => s.trim());
    const parsed = [];
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i] === '0' && tokens[i + 1] === 'LINE') {
        let x1 = null, y1 = null, x2 = null, y2 = null;
        let j = i + 2;
        while (j < tokens.length - 1 && tokens[j] !== '0') {
          const code = tokens[j], val = tokens[j + 1];
          if (code === '10') x1 = parseFloat(val);
          else if (code === '20') y1 = parseFloat(val);
          else if (code === '11') x2 = parseFloat(val);
          else if (code === '21') y2 = parseFloat(val);
          j += 2;
        }
        if ([x1, y1, x2, y2].every(Number.isFinite)) {
          const maxAbs = Math.max(Math.abs(x1), Math.abs(y1), Math.abs(x2), Math.abs(y2));
          const scale = maxAbs > 50 ? 0.001 : 1.0; // convert mm DXF to meters
          const wx1 = +(x1 * scale).toFixed(3), wz1 = +(y1 * scale).toFixed(3);
          const wx2 = +(x2 * scale).toFixed(3), wz2 = +(y2 * scale).toFixed(3);
          if (Math.hypot(wx2 - wx1, wz2 - wz1) >= 0.2 && parsed.length < 180) {
            parsed.push({
              id: uid('w'), x1: wx1, z1: wz1, x2: wx2, z2: wz2,
              thickMm: this.wallThickMm, heightMm: this.wallHeightMm,
              origin: 'new', demolished: false, openings: [],
            });
          }
        }
      }
    }
    if (!parsed.length) return 0;
    this.pushHistory();
    this.walls.push(...parsed);
    this.focusWallId = parsed[0].id;
    this.fitView();
    this.syncPlan3D();
    this.draw();
    this.emitChange();
    return parsed.length;
  }

  fitView() {
    const b = this.getActiveBounds();
    if (b.isEmpty()) {
      this.cam = { cx: 0, cz: 0, pxPerM: 38 };
      return;
    }
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const vw = Math.max(300, rect?.width || 700);
    const vh = Math.max(240, rect?.height || 500);
    const ctr = b.getCenter(new THREE.Vector3());
    const sz = b.getSize(new THREE.Vector3());
    this.cam.cx = ctr.x;
    this.cam.cz = ctr.z;
    const px = Math.min(vw * 0.72 / Math.max(2, sz.x), vh * 0.68 / Math.max(2, sz.z));
    this.cam.pxPerM = Math.max(18, Math.min(86, px));
  }

  setTool(tool) {
    this.tool = tool;
    this.drag = null;
    this.draw();
    const hints = {
      wall: '按住拖拽画墙（50mm 磁吸 · 双端 2D↔3D 同范围实时立起）',
      door: '点击 2D 任意墙体开 900mm 门洞（右侧 3D 同步开洞）',
      window: '点击 2D 任意墙体开 1400mm 窗洞（右侧 3D 同步开窗）',
      erase: '点谁删谁：点门窗删门窗 · 点新建墙删墙 · 点原墙拆墙',
      select: '选中墙体可拖拽端点调尺，或切到「当前墙区」仅看局部',
    };
    this.onStatus(hints[tool] || '');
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
    this.scopeMode = 'all';
    this.fitView();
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
    for (const w of this.getActiveWalls()) {
      for (const [px, pz] of [[w.x1, w.z1], [w.x2, w.z2]]) {
        const d = Math.hypot(rawPt.x - px, rawPt.z - pz);
        if (d < bestDist) {
          bestDist = d;
          best = { x: px, z: pz, snappedEndpoint: true };
        }
      }
    }
    const pt = best || {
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
    const active = this.getActiveWalls();
    for (let i = active.length - 1; i >= 0; i--) {
      const w = active[i];
      if (w.demolished) continue;
      for (const op of (w.openings || [])) {
        const ox = w.x1 + (w.x2 - w.x1) * op.t;
        const oz = w.z1 + (w.z2 - w.z1) * op.t;
        if (Math.hypot(rawPt.x - ox, rawPt.z - oz) <= Math.max(0.36, (op.widthMm / 2000) + 0.12)) {
          return { target: 'opening', wall: w, opening: op, t: op.t, cx: ox, cz: oz };
        }
      }
    }
    let best = null, minDist = 1e9;
    for (let i = active.length - 1; i >= 0; i--) {
      const w = active[i];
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
          this.focusWallId = hit.wall.id;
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
          this.focusWallId = hit.wall.id;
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
        if (hit && hit.wall) {
          this.selectedWallId = hit.wall.id;
          this.focusWallId = hit.wall.id;
          this.draw();
        } else {
          this.selectedWallId = null;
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
          const newId = uid('w');
          this.walls.push({
            id: newId,
            x1: this.drag.x1, z1: this.drag.z1, x2: this.drag.x2, z2: this.drag.z2,
            thickMm: this.wallThickMm,
            heightMm: this.wallHeightMm,
            origin: 'new',
            demolished: false,
            openings: [],
          });
          this.focusWallId = newId;
          this.selectedWallId = newId;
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
      scopeMode: this.scopeMode,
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

    const step = this.cam.pxPerM;
    const ox = ((-this.cam.cx) * step + this.canvas.width / 2) % step;
    const oy = ((-this.cam.cz) * step + this.canvas.height / 2) % step;
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ox; x < this.canvas.width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, this.canvas.height); }
    for (let y = oy; y < this.canvas.height; y += step) { ctx.moveTo(0, y); ctx.lineTo(this.canvas.width, y); }
    ctx.stroke();

    // Optional reference image underlay
    if (this.underlayImg) {
      const b = this.bbox.isEmpty() ? new THREE.Box3(new THREE.Vector3(-6, 0, -6), new THREE.Vector3(6, 0, 6)) : this.bbox;
      const p1 = this.worldToScreen(b.min.x, b.min.z), p2 = this.worldToScreen(b.max.x, b.max.z);
      ctx.save();
      ctx.globalAlpha = this.underlayOpacity;
      ctx.drawImage(this.underlayImg, p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
      ctx.restore();
    }

    const active = this.getActiveWalls();

    for (const w of active) {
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

      if (w.origin === 'new' || isSelected || this.scopeMode === 'focus') {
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

    if ((this.tool === 'door' || this.tool === 'window') && this.hoverHit?.wall && !this.hoverHit.wall.demolished) {
      const p = this.worldToScreen(this.hoverHit.cx, this.hoverHit.cz);
      ctx.strokeStyle = this.tool === 'door' ? '#38BDF8' : '#60A5FA';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.stroke();
    }

    if (this.drag?.kind === 'wall') {
      const a = this.worldToScreen(this.drag.x1, this.drag.z1);
      const b = this.worldToScreen(this.drag.x2, this.drag.z2);
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = Math.max(5, (this.wallThickMm / 1000) * this.cam.pxPerM);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    if (this.snapPt && this.tool === 'wall') {
      const sp = this.worldToScreen(this.snapPt.x, this.snapPt.z);
      ctx.strokeStyle = this.snapPt.snappedEndpoint ? '#FBBF24' : 'rgba(200, 169, 110, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, this.snapPt.snappedEndpoint ? 7 : 4, 0, Math.PI * 2); ctx.stroke();
    }

    // Concise real floor badge anchored at top-left of 2D canvas
    const labelTxt = `${this.floorKey} 实测楼层平面 · ${this.walls.length} 道墙体`;
    ctx.font = '600 11px sans-serif';
    const tw = ctx.measureText(labelTxt).width;
    ctx.fillStyle = 'rgba(17, 19, 24, 0.84)';
    ctx.fillRect(14, this.canvas.height - 34, tw + 18, 22);
    ctx.strokeStyle = 'rgba(200, 169, 110, 0.42)';
    ctx.lineWidth = 1;
    ctx.strokeRect(14, this.canvas.height - 34, tw + 18, 22);
    ctx.fillStyle = '#E6CFA0';
    ctx.fillText(labelTxt, 23, this.canvas.height - 19);
  }

  /**
   * 1:1 Single-Source-of-Truth 3D Extrusion:
   * Extrudes EVERY wall shown in the 2D canvas cleanly into previewGroup
   * over a dedicated floor plate — zero unrelated GLB obstructions.
   */
  syncPlan3D() {
    while (this.previewGroup.children.length) {
      const c = this.previewGroup.children.pop();
      if (c.geometry) c.geometry.dispose();
    }

    const active = this.getActiveWalls();
    const b = this.getActiveBounds();
    const baseY = Number.isFinite(this.floorBaseY) ? this.floorBaseY : (this.floorZMap[this.floorKey] ?? 0.0);

    const matExist = syncMats.exist || (syncMats.exist = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.85, metalness: 0.04 }));
    const matNewWall = syncMats.wall || (syncMats.wall = new THREE.MeshStandardMaterial({ color: 0xEAE3D4, roughness: 0.76, metalness: 0.04 }));
    const matBrassCap = syncMats.cap || (syncMats.cap = new THREE.MeshStandardMaterial({ color: 0xC8A96E, roughness: 0.35, metalness: 0.72 }));
    const matSlab = syncMats.slab || (syncMats.slab = new THREE.MeshStandardMaterial({ color: 0x1A1E28, roughness: 0.92, metalness: 0.05 }));
    const matDemo = syncMats.demo || (syncMats.demo = new THREE.MeshBasicMaterial({ color: 0xF87171, transparent: true, opacity: 0.65 }));
    const matDoor = syncMats.door || (syncMats.door = new THREE.MeshStandardMaterial({ color: 0x8B6F4E, roughness: 0.55, metalness: 0.05 }));
    const matGlass = syncMats.glass || (syncMats.glass = new THREE.MeshStandardMaterial({ color: 0x7DD3FC, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.45 }));

    // Clean floor plate matching the exact 2D active scope
    if (!b.isEmpty()) {
      const sz = b.getSize(new THREE.Vector3());
      const ctr = b.getCenter(new THREE.Vector3());
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(Math.max(3, sz.x + 1.4), 0.08, Math.max(3, sz.z + 1.4)),
        matSlab
      );
      slab.position.set(ctr.x, baseY - 0.04, ctr.z);
      slab.receiveShadow = true;
      this.previewGroup.add(slab);
    }

    for (const w of active) {
      const dx = w.x2 - w.x1, dz = w.z2 - w.z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) continue;
      const angle = Math.atan2(dz, dx);
      const thick = (w.thickMm || 200) / 1000;
      const h = (w.heightMm || 2800) / 1000;

      if (w.demolished) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(len, 0.03, thick), matDemo);
        strip.position.set((w.x1 + w.x2) / 2, baseY + 0.015, (w.z1 + w.z2) / 2);
        strip.rotation.y = -angle;
        this.previewGroup.add(strip);
        continue;
      }

      const wallGrp = new THREE.Group();
      wallGrp.position.set(w.x1, baseY, w.z1);
      wallGrp.rotation.y = -angle;
      const baseMat = w.origin === 'new' ? matNewWall : matExist;

      const ops = [...(w.openings || [])].sort((a, b2) => a.t - b2.t);
      let cursor = 0;

      const addBox = (lx1, lx2, y0, y1, tZ, mat) => {
        const slen = lx2 - lx1, sh = y1 - y0;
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

        addBox(cursor, ox0, 0, h, thick, baseMat);
        const oh = Math.min(h - 0.12, (op.heightMm || 2150) / 1000);
        const sill = Math.max(0, (op.sillMm || 0) / 1000);
        if (sill > 0.02) addBox(ox0, ox1, 0, sill, thick, baseMat);
        addBox(ox0, ox1, sill + oh, h, thick, baseMat);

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
      addBox(cursor, len, 0, h, thick, baseMat);

      if (w.origin === 'new') {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(len, 0.025, thick + 0.01), matBrassCap);
        cap.position.set(len / 2, h + 0.012, 0);
        wallGrp.add(cap);
      }
      this.previewGroup.add(wallGrp);
    }
  }

  focusCamera(camera, controls) {
    const b = this.getActiveBounds();
    const ctr = b.isEmpty() ? new THREE.Vector3(0, 0, 0) : b.getCenter(new THREE.Vector3());
    const sz = b.isEmpty() ? new THREE.Vector3(6, 2.8, 6) : b.getSize(new THREE.Vector3());
    const span = Math.max(sz.x, sz.z, this.scopeMode === 'focus' ? 3.5 : 6.0);
    const baseY = Number.isFinite(this.floorBaseY) ? this.floorBaseY : (this.floorZMap[this.floorKey] ?? ctr.y);
    controls.target.set(ctr.x, baseY + 1.1, ctr.z);
    camera.position.set(ctr.x + span * 0.52, baseY + span * 0.88, ctr.z + span * 0.84);
    camera.lookAt(controls.target);
    controls.update();
  }

  getDxfEntities() {
    const lines = [], texts = [];
    for (const w of this.getActiveWalls()) {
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

  exportAreaCsv() {
    const active = this.getActiveWalls();
    const b = this.getActiveBounds();
    const sz = b.isEmpty() ? new THREE.Vector3(0, 0, 0) : b.getSize(new THREE.Vector3());
    const bboxArea = (sz.x * sz.z).toFixed(2);
    const rows = ['floor,scope,wall_type,length_m,thick_mm,height_mm,openings'];
    for (const w of active) {
      const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1).toFixed(3);
      const kind = w.demolished ? 'demolished' : w.origin;
      rows.push(`${this.floorKey},${this.scopeMode},${kind},${len},${w.thickMm},${w.heightMm},${(w.openings || []).length}`);
    }
    rows.push(`${this.floorKey},${this.scopeMode},bbox_footprint_m2,${bboxArea},0,0,0`);
    return rows.join('\n');
  }
}

const syncMats = {};
