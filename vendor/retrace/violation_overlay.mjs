/**
 * 3D Visual Violation, Safety & Clash Red-Pulse Overlay (opt151)
 * Renders pulsing red 3D volumes, wireframes, collided neighbor outlines,
 * 3D beacon spheres, and screen-projected interactive callout pins inside the 3D canvas.
 */

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const CAT_BADGE = {
  collision: '碰撞',
  safety: '安全',
  rule: '规则',
};

export function createViolationOverlay(THREE, scene, stageEl, { onSelectViolation } = {}) {
  const overlayGroup = new THREE.Group();
  overlayGroup.name = 'ViolationOverlayGroup';
  overlayGroup.renderOrder = 990;
  scene.add(overlayGroup);

  let pinLayer = null;
  if (stageEl && typeof document !== 'undefined') {
    pinLayer = document.createElement('div');
    pinLayer.id = 'violation-pin-layer';
    pinLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:14;';
    stageEl.appendChild(pinLayer);
  }

  let items = [];
  let visibleFlag = true;
  let boostIdx = -1;
  let boostUntil = 0;

  function clearMeshes() {
    while (overlayGroup.children.length) {
      const child = overlayGroup.children.pop();
      overlayGroup.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    }
    if (pinLayer) pinLayer.innerHTML = '';
    items = [];
  }

  function setViolations(violations = []) {
    clearMeshes();
    const list = Array.isArray(violations) ? violations.slice(0, 8) : [];
    const sz = new THREE.Vector3();
    const ctr = new THREE.Vector3();
    const projVec = new THREE.Vector3();

    list.forEach((v, idx) => {
      if (!v || !v.box || v.box.isEmpty()) return;
      const isWarn = v.severity === 'warn';
      const hex = isWarn ? 0xf59e0b : 0xff3b30;
      const cssCol = isWarn ? '#F59E0B' : '#FF3B30';

      v.box.getSize(sz);
      v.box.getCenter(ctr);
      const bx = Math.max(0.04, sz.x + 0.012);
      const by = Math.max(0.04, sz.y + 0.012);
      const bz = Math.max(0.04, sz.z + 0.012);

      const boxGeo = new THREE.BoxGeometry(bx, by, bz);
      const fillMat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const fillMesh = new THREE.Mesh(boxGeo, fillMat);
      fillMesh.position.copy(ctr);
      fillMesh.renderOrder = 991;
      overlayGroup.add(fillMesh);

      const wireGeo = new THREE.EdgesGeometry(boxGeo);
      const wireMat = new THREE.LineBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.96,
        depthTest: false,
      });
      const wireSeg = new THREE.LineSegments(wireGeo, wireMat);
      wireSeg.position.copy(ctr);
      wireSeg.renderOrder = 992;
      overlayGroup.add(wireSeg);

      let neighborMat = null;
      if (v.offendingMesh && v.offendingMesh.geometry) {
        v.offendingMesh.updateWorldMatrix(true, false);
        const nGeo = new THREE.EdgesGeometry(v.offendingMesh.geometry, 24);
        neighborMat = new THREE.LineBasicMaterial({
          color: 0xff3b30,
          transparent: true,
          opacity: 0.9,
          depthTest: false,
        });
        const nSeg = new THREE.LineSegments(nGeo, neighborMat);
        nSeg.applyMatrix4(v.offendingMesh.matrixWorld);
        nSeg.renderOrder = 991;
        overlayGroup.add(nSeg);
      }

      const anchor = v.anchor && v.anchor.isVector3 ? v.anchor.clone() : ctr.clone();
      const beaconGeo = new THREE.SphereGeometry(0.032, 12, 10);
      const beaconMat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.95,
        depthTest: false,
      });
      const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
      beaconMesh.position.copy(anchor);
      beaconMesh.renderOrder = 993;
      overlayGroup.add(beaconMesh);

      let pinEl = null;
      if (pinLayer) {
        pinEl = document.createElement('button');
        pinEl.type = 'button';
        pinEl.className = `viol-pin ${isWarn ? 'warn' : 'fail'}`;
        pinEl.title = `${v.title} · ${v.detail || ''}`;
        const badge = CAT_BADGE[v.category] || '预警';
        pinEl.innerHTML = `<span class="viol-pin-dot" style="background:${cssCol};"></span><span>[${badge}] ${esc(v.title)}</span>`;
        pinEl.onclick = (ev) => {
          ev.stopPropagation();
          if (typeof onSelectViolation === 'function') onSelectViolation(idx, v);
        };
        pinLayer.appendChild(pinEl);
      }

      items.push({
        idx,
        violation: v,
        anchor,
        fillMat,
        wireMat,
        neighborMat,
        beaconMesh,
        beaconMat,
        pinEl,
        projVec,
      });
    });
  }

  function boostViolation(idx) {
    boostIdx = idx;
    boostUntil = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 2200;
  }

  function setVisible(val) {
    visibleFlag = Boolean(val);
  }

  function isVisible() {
    return visibleFlag;
  }

  function hasActive() {
    return visibleFlag && items.length > 0;
  }

  function getViolations() {
    return items.map((it) => it.violation);
  }

  function update(nowSec, camera, w = 800, h = 600, enabled = true) {
    const show = Boolean(enabled && visibleFlag && items.length > 0);
    overlayGroup.visible = show;
    if (pinLayer) pinLayer.style.display = show ? 'block' : 'none';
    if (!show || !camera) return;

    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const normalPulse = 0.5 + 0.5 * Math.sin(nowSec * 5.6);
    const fastPulse = 0.5 + 0.5 * Math.sin(nowSec * 11.0);

    for (const it of items) {
      const boosted = it.idx === boostIdx && nowMs < boostUntil;
      const pulse = boosted ? fastPulse : normalPulse;
      it.fillMat.opacity = (boosted ? 0.24 : 0.14) + 0.34 * pulse;
      it.wireMat.opacity = 0.55 + 0.45 * pulse;
      if (it.neighborMat) it.neighborMat.opacity = 0.35 + 0.55 * pulse;
      const sc = 0.85 + 0.42 * pulse;
      it.beaconMesh.scale.setScalar(sc);

      if (it.pinEl) {
        it.projVec.copy(it.anchor).project(camera);
        const onScreen = it.projVec.z >= -1 && it.projVec.z <= 1;
        if (!onScreen) {
          it.pinEl.style.display = 'none';
          continue;
        }
        const px = (it.projVec.x * 0.5 + 0.5) * w;
        const py = (-it.projVec.y * 0.5 + 0.5) * h;
        if (px < 12 || px > w - 12 || py < 46 || py > h - 24) {
          it.pinEl.style.display = 'none';
        } else {
          it.pinEl.style.display = 'inline-flex';
          it.pinEl.style.left = `${px.toFixed(1)}px`;
          it.pinEl.style.top = `${py.toFixed(1)}px`;
          it.pinEl.classList.toggle('boost', boosted);
        }
      }
    }
  }

  return {
    setViolations,
    update,
    setVisible,
    isVisible,
    hasActive,
    boostViolation,
    getViolations,
    clear: clearMeshes,
  };
}
