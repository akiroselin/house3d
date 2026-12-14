/**
 * Architectural & Millwork Teardown Controller (opt129 · teardown skill)
 * Explodes multi-part groups or synthesizes clean anatomical sub-layers for single meshes,
 * with per-part isolation and animated demo playback.
 */
import * as THREE from 'three';
import { humanizeMeshName } from './humanize_cn.mjs';

function partRoleScore(name) {
  const s = String(name || '');
  if (/top|roof|cornice|顶/i.test(s)) return { dir: [0, 1, 0], label: '顶板饰面' };
  if (/bottom|base|plinth|kick|底|踢脚/i.test(s)) return { dir: [0, -1, 0], label: '底板与踢脚' };
  if (/back|rear|背/i.test(s)) return { dir: [0, 0, -1], label: '背板结构' };
  if (/door|front|panel|门/i.test(s)) return { dir: [0, 0, 1], label: '门扇面板' };
  if (/drawer|drw|抽屉/i.test(s)) return { dir: [0, 0, 1.2], label: '抽屉滑轨组件' };
  if (/shelf|shelves|层板/i.test(s)) return { dir: [0.35, 0.25, 0.65], label: '活动层板' };
  if (/rod|rail|hang|挂衣/i.test(s)) return { dir: [0, 0.4, 0.85], label: '金属挂杆/五金' };
  if (/mirror|glass|镜|玻/i.test(s)) return { dir: [-0.45, 0.2, 0.9], label: '镜面/玻璃镶嵌' };
  if (/left|左/i.test(s)) return { dir: [-1, 0, 0], label: '左侧立板' };
  if (/right|右/i.test(s)) return { dir: [1, 0, 0], label: '右侧立板' };
  return null;
}

export function createTeardownController(scene) {
  let attachedObj = null;
  let proxyGroup = null;
  let hiddenOriginal = null;
  let parts = []; // { mesh, restPos: Vector3, offset: Vector3, name, dimsMm, origMat, origOpacity, origTransparent }
  let progress = 0;
  let isolatedIdx = null;
  let animHandle = null;

  function computeDimsMm(obj) {
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return [0, 0, 0];
    const sz = box.getSize(new THREE.Vector3());
    return [Math.round(sz.x * 1000), Math.round(sz.z * 1000), Math.round(sz.y * 1000)];
  }

  function cloneMatSafe(mat) {
    if (Array.isArray(mat)) return mat.map((m) => (m && m.clone ? m.clone() : m));
    return mat && mat.clone ? mat.clone() : mat;
  }

  function synthesizePartsFromMonolith(mesh) {
    const box = new THREE.Box3().setFromObject(mesh);
    if (box.isEmpty()) return null;
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const baseMat = cloneMatSafe(mesh.material) || new THREE.MeshStandardMaterial({ color: 0xc8a97e, roughness: 0.55 });
    const grp = new THREE.Group();
    grp.name = `${mesh.name || '构件'}_拆解视图`;

    const t = Math.max(0.018, Math.min(size.x, size.y, size.z) * 0.08);
    const defs = [
      { label: '核心主结构', dims: [Math.max(0.02, size.x - t * 2), Math.max(0.02, size.y - t * 2), Math.max(0.02, size.z - t * 2)], pos: [0, 0, 0], dir: [0, 0, 0], color: null },
      { label: '顶帽封板', dims: [size.x, t, size.z], pos: [0, size.y * 0.5 - t * 0.5, 0], dir: [0, 1, 0], color: 0xd9bf8c },
      { label: '底部踢脚/基座', dims: [size.x, t, size.z], pos: [0, -size.y * 0.5 + t * 0.5, 0], dir: [0, -1, 0], color: 0x64748b },
      { label: '左侧立板', dims: [t, Math.max(0.02, size.y - t * 2), size.z], pos: [-size.x * 0.5 + t * 0.5, 0, 0], dir: [-1, 0, 0], color: null },
      { label: '右侧立板', dims: [t, Math.max(0.02, size.y - t * 2), size.z], pos: [size.x * 0.5 - t * 0.5, 0, 0], dir: [1, 0, 0], color: null },
      { label: '背板', dims: [Math.max(0.02, size.x - t * 2), Math.max(0.02, size.y - t * 2), t * 0.6], pos: [0, 0, -size.z * 0.5 + t * 0.3], dir: [0, 0, -1], color: 0x94a3b8 },
      { label: '前饰面/门板', dims: [Math.max(0.02, size.x - t * 0.4), Math.max(0.02, size.y - t * 0.4), t * 0.7], pos: [0, 0, size.z * 0.5 - t * 0.35], dir: [0, 0, 1.15], color: 0xe5cfa0 },
    ];

    defs.forEach((d) => {
      const m = baseMat.clone ? baseMat.clone() : new THREE.MeshStandardMaterial({ color: 0xc8a97e });
      if (d.color) {
        m.color = new THREE.Color(d.color);
      }
      const partMesh = new THREE.Mesh(new THREE.BoxGeometry(d.dims[0], d.dims[1], d.dims[2]), m);
      partMesh.position.set(center.x + d.pos[0], center.y + d.pos[1], center.z + d.pos[2]);
      partMesh.castShadow = true;
      partMesh.receiveShadow = true;
      partMesh.userData.__teardownDir = new THREE.Vector3(d.dir[0], d.dir[1], d.dir[2]);
      partMesh.name = d.label;
      grp.add(partMesh);
    });
    return grp;
  }

  function attach(targetObj) {
    detach();
    if (!targetObj) return [];
    attachedObj = targetObj;

    // Collect direct mesh children or recursively found sub-meshes
    let candidates = [];
    targetObj.traverse((node) => {
      if (node.isMesh && node.geometry) candidates.push(node);
    });

    if (candidates.length <= 1 && candidates[0]) {
      proxyGroup = synthesizePartsFromMonolith(candidates[0]);
      if (proxyGroup) {
        hiddenOriginal = candidates[0];
        hiddenOriginal.visible = false;
        scene.add(proxyGroup);
        candidates = [...proxyGroup.children];
      }
    }

    const wholeBox = new THREE.Box3().setFromObject(proxyGroup || targetObj);
    const wholeCenter = wholeBox.getCenter(new THREE.Vector3());
    const wholeSize = wholeBox.getSize(new THREE.Vector3());
    const radius = Math.max(0.35, Math.min(1.4, wholeSize.length() * 0.32));

    parts = candidates.map((mesh, idx) => {
      const restPos = mesh.position.clone();
      let offset;
      if (mesh.userData.__teardownDir) {
        offset = mesh.userData.__teardownDir.clone().multiplyScalar(radius);
      } else {
        const role = partRoleScore(mesh.name);
        if (role) {
          offset = new THREE.Vector3(role.dir[0], role.dir[1], role.dir[2]).multiplyScalar(radius * 0.9);
        } else {
          const mBox = new THREE.Box3().setFromObject(mesh);
          const mCenter = mBox.getCenter(new THREE.Vector3());
          const dir = mCenter.sub(wholeCenter);
          if (dir.lengthSq() < 1e-4) {
            const angle = (idx / Math.max(1, candidates.length)) * Math.PI * 2;
            dir.set(Math.cos(angle), ((idx % 3) - 1) * 0.35, Math.sin(angle));
          }
          offset = dir.normalize().multiplyScalar(radius * (0.65 + (idx % 3) * 0.18));
        }
      }

      const roleInfo = partRoleScore(mesh.name);
      const cleanName = mesh.userData.__teardownDir
        ? mesh.name
        : (roleInfo ? `${roleInfo.label} #${idx + 1}` : `${humanizeMeshName(mesh.name)} · 分件 ${idx + 1}`);

      const origMat = mesh.material;
      return {
        mesh,
        restPos,
        offset,
        name: cleanName,
        dimsMm: computeDimsMm(mesh),
        origMat,
        clonedMat: cloneMatSafe(origMat),
      };
    });

    progress = 0;
    isolatedIdx = null;
    return getSummary();
  }

  function setProgress(t) {
    progress = Math.max(0, Math.min(1, Number(t) || 0));
    parts.forEach((p) => {
      p.mesh.position.copy(p.restPos).addScaledVector(p.offset, progress);
    });
    return progress;
  }

  function applyMatOpacity(mat, opacity, highlight) {
    const arr = Array.isArray(mat) ? mat : [mat];
    arr.forEach((m) => {
      if (!m) return;
      m.transparent = opacity < 0.99;
      m.opacity = opacity;
      if ('emissive' in m && m.emissive) {
        m.emissive.setHex(highlight ? 0x3b2c12 : 0x000000);
      }
      m.needsUpdate = true;
    });
  }

  function isolatePart(indexOrNull) {
    isolatedIdx = indexOrNull === null || indexOrNull === undefined ? null : Number(indexOrNull);
    parts.forEach((p, idx) => {
      if (isolatedIdx === null) {
        p.mesh.material = p.origMat;
      } else {
        p.mesh.material = p.clonedMat;
        if (idx === isolatedIdx) {
          applyMatOpacity(p.mesh.material, 1.0, true);
        } else {
          applyMatOpacity(p.mesh.material, 0.16, false);
        }
      }
    });
    return getSummary();
  }

  function playDemoCycle(durationMs = 4500, onTick, onDone) {
    stopAnim();
    const start = performance.now();
    const step = (now) => {
      const u = Math.min(1, (now - start) / durationMs);
      // Smooth 0 -> 1 -> 0 sine bell
      const val = Math.sin(u * Math.PI);
      setProgress(val);
      if (typeof onTick === 'function') onTick(val);
      if (u < 1) {
        animHandle = requestAnimationFrame(step);
      } else {
        setProgress(0);
        if (typeof onTick === 'function') onTick(0);
        animHandle = null;
        if (typeof onDone === 'function') onDone();
      }
    };
    animHandle = requestAnimationFrame(step);
  }

  function stopAnim() {
    if (animHandle) {
      cancelAnimationFrame(animHandle);
      animHandle = null;
    }
  }

  function reset() {
    stopAnim();
    setProgress(0);
    isolatePart(null);
  }

  function detach() {
    stopAnim();
    parts.forEach((p) => {
      p.mesh.position.copy(p.restPos);
      p.mesh.material = p.origMat;
    });
    if (hiddenOriginal) {
      hiddenOriginal.visible = true;
      hiddenOriginal = null;
    }
    if (proxyGroup) {
      scene.remove(proxyGroup);
      proxyGroup.traverse((n) => {
        if (n.geometry) n.geometry.dispose();
        if (n.material && n.material.dispose) n.material.dispose();
      });
      proxyGroup = null;
    }
    parts = [];
    attachedObj = null;
    progress = 0;
    isolatedIdx = null;
  }

  function getSummary() {
    return {
      progress,
      isolatedIdx,
      partCount: parts.length,
      parts: parts.map((p, idx) => ({
        index: idx,
        name: p.name,
        dimsMm: p.dimsMm,
      })),
      selected: isolatedIdx !== null && parts[isolatedIdx] ? {
        name: parts[isolatedIdx].name,
        dimsMm: parts[isolatedIdx].dimsMm,
      } : null,
    };
  }

  function getPartMeshes() {
    return parts.map((p) => p.mesh);
  }

  return {
    attach,
    setProgress,
    isolatePart,
    playDemoCycle,
    stopAnim,
    reset,
    detach,
    getSummary,
    getPartMeshes,
  };
}
