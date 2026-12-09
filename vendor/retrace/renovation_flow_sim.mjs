/**
 * Whole-House Renovation Flow & Bottleneck Simulator (opt129 · factory-skill)
 * Isometric 6-station renovation pipeline with live work-package tokens, queueing stacks,
 * crew capacity sliders (- / +), and bottleneck shift telemetry.
 */

const BASE_STATIONS = [
  { id: 'demo', name: '拆改砌筑', baseDaysPerRoom: 1.6, defaultCrews: 2, color: 0xf59e0b },
  { id: 'mep', name: '水电暖通', baseDaysPerRoom: 3.2, defaultCrews: 1, color: 0x38bdf8 },
  { id: 'tile', name: '泥瓦找平', baseDaysPerRoom: 2.2, defaultCrews: 2, color: 0xa78bfa },
  { id: 'wood', name: '木作吊顶', baseDaysPerRoom: 2.8, defaultCrews: 1, color: 0xc8a97e },
  { id: 'paint', name: '油漆饰面', baseDaysPerRoom: 1.8, defaultCrews: 2, color: 0xf472b6 },
  { id: 'install', name: '定制安装', baseDaysPerRoom: 2.0, defaultCrews: 2, color: 0x34d399 },
];

const ROOM_PACKAGES = [
  '1F客厅', '1F餐厅', '1F厨房', '2F主卧', '2F次卧', '2F儿童房',
  'B1书房', 'B1温泉', 'B1影音', 'B2酒窖', 'B2健身', '庭院景观',
];

export function createRenovationFlowSim(THREE, parentGroup, pipelineSpec = null) {
  let root = null;
  let speedMult = 1;
  let paused = false;
  let simClock = 0; // simulated days
  let completedCount = 0;
  let selectedIdx = 0;
  let gateAlertMap = {};
  const manualBlocked = new Set();

  const stationDefs = Array.isArray(pipelineSpec) && pipelineSpec.length === 6
    ? pipelineSpec.map((s) => ({
        id: s.id,
        name: s.name,
        baseDaysPerRoom: Number(s.baseDaysPerRoom) || 2.0,
        defaultCrews: Number(s.defaultCrews) || 1,
        color: typeof s.colorHex === 'string' ? parseInt(s.colorHex.replace('#', ''), 16) : (s.color || 0xc8a97e),
      }))
    : BASE_STATIONS;

  let stations = []; // { ...def, crews, x, activeToken, queue, ringMesh, focusRing, gateLedMesh, gateLaserMesh, sopBlocked, alertCount }
  let tokens = []; // { id, label, mesh, stationIdx, progress, state: 'moving'|'queued'|'working'|'done' }
  let nextSpawnIdx = 0;
  let spawnTimer = 0;

  function makeMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.5,
      metalness: opts.metalness ?? 0.15,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: opts.emissiveIntensity ?? 0.4,
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity ?? 1,
    });
  }

  function clearScene() {
    if (root) {
      parentGroup.remove(root);
      root.traverse((n) => {
        if (n.geometry) n.geometry.dispose();
        if (n.material) {
          if (Array.isArray(n.material)) n.material.forEach((m) => m.dispose());
          else n.material.dispose();
        }
      });
    }
    root = new THREE.Group();
    root.name = 'renovation_flow_root';
    parentGroup.add(root);
  }

  function buildStage() {
    clearScene();

    // Base isometric architectural floorplate
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 0.14, 4.2),
      makeMat(0x131922, { roughness: 0.85, metalness: 0.08 })
    );
    floor.position.set(0, -0.07, 0);
    floor.receiveShadow = true;
    root.add(floor);

    const grid = new THREE.GridHelper(10.6, 20, 0x334155, 0x1e293b);
    grid.position.y = 0.005;
    root.add(grid);

    // Conveyor guide rail running left -> right
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 0.04, 0.24),
      makeMat(0x334155, { roughness: 0.4, metalness: 0.6 })
    );
    rail.position.set(0, 0.02, 0.45);
    root.add(rail);

    const spacing = 1.65;
    const startX = -((stationDefs.length - 1) * spacing) / 2;

    stations = stationDefs.map((def, idx) => {
      const x = startX + idx * spacing;

      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.1, 1.35),
        makeMat(0x1e293b, { roughness: 0.55, metalness: 0.3 })
      );
      pad.position.set(x, 0.05, -0.35);
      pad.castShadow = true;
      pad.receiveShadow = true;
      root.add(pad);

      // Accent top bar
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.04, 0.1),
        makeMat(def.color, { emissive: def.color, emissiveIntensity: 0.35 })
      );
      stripe.position.set(x, 0.12, -0.96);
      root.add(stripe);

      // 3D SOP Gate Arch over each station (emerald=pass, amber=bottleneck, crimson=SOP block)
      const pillarMat = makeMat(0x28303d, { roughness: 0.38, metalness: 0.65 });
      const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.07), pillarMat);
      pillarL.position.set(x - 0.56, 0.56, 0.18);
      root.add(pillarL);
      const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.07), pillarMat);
      pillarR.position.set(x + 0.56, 0.56, 0.18);
      root.add(pillarR);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.09, 0.1), pillarMat);
      lintel.position.set(x, 1.04, 0.18);
      root.add(lintel);

      const gateLedMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, 0.045, 0.12),
        makeMat(0x34d399, { emissive: 0x34d399, emissiveIntensity: 0.85 })
      );
      gateLedMesh.position.set(x, 1.04, 0.185);
      root.add(gateLedMesh);

      const gateLaserMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.04, 0.78),
        new THREE.MeshBasicMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      gateLaserMesh.position.set(x, 0.54, 0.18);
      root.add(gateLaserMesh);

      // Selected station focus ring (champagne brass)
      const focusRing = new THREE.Mesh(
        new THREE.RingGeometry(0.79, 0.86, 32),
        makeMat(0xc8a96e, { emissive: 0xc8a96e, emissiveIntensity: 0.9, transparent: true, opacity: idx === selectedIdx ? 0.92 : 0.0 })
      );
      focusRing.rotation.x = -Math.PI / 2;
      focusRing.position.set(x, 0.028, -0.35);
      root.add(focusRing);

      // Bottleneck alert ring (visible on bottleneck station)
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.77, 28),
        makeMat(0xf59e0b, { emissive: 0xf59e0b, emissiveIntensity: 0.9, transparent: true, opacity: 0.0 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.025, -0.35);
      root.add(ring);

      const crewGroup = new THREE.Group();
      crewGroup.position.set(x, 0.12, -0.58);
      root.add(crewGroup);

      const queueGroup = new THREE.Group();
      queueGroup.position.set(x, 0.12, 0.95);
      root.add(queueGroup);

      const alerts = gateAlertMap[def.id] || [];
      const blocked = manualBlocked.has(def.id) || alerts.length > 0;

      return {
        ...def,
        index: idx,
        crews: def.defaultCrews,
        x,
        activeWorkLeft: 0,
        activeToken: null,
        queue: [],
        ringMesh: ring,
        focusRing,
        gateLedMesh,
        gateLaserMesh,
        sopBlocked: blocked,
        alertCount: alerts.length,
        crewGroup,
        queueGroup,
        padMesh: pad,
      };
    });

    renderAllCrews();
    tokens = [];
    nextSpawnIdx = 0;
    spawnTimer = 0;
    simClock = 0;
    completedCount = 0;

    // Seed first 4 room work-packages immediately so stage looks alive on entry
    for (let i = 0; i < 4; i++) spawnPackage();
  }

  function renderAllCrews() {
    stations.forEach((st) => {
      while (st.crewGroup.children.length) {
        const ch = st.crewGroup.children.pop();
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) ch.material.dispose();
      }
      for (let c = 0; c < st.crews; c++) {
        const pill = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.13, 0.34, 12),
          makeMat(st.color, { roughness: 0.35, metalness: 0.25 })
        );
        const offsetX = (c - (st.crews - 1) / 2) * 0.26;
        pill.position.set(offsetX, 0.17, 0);
        pill.castShadow = true;
        st.crewGroup.add(pill);
      }
    });
  }

  function renderStationQueues() {
    stations.forEach((st) => {
      while (st.queueGroup.children.length) {
        const ch = st.queueGroup.children.pop();
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) ch.material.dispose();
      }
      st.queue.forEach((tok, qIdx) => {
        const blk = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.18, 0.32),
          makeMat(qIdx >= 2 ? 0xf87171 : 0x94a3b8, { roughness: 0.45 })
        );
        blk.position.set(0, 0.09 + qIdx * 0.21, 0);
        blk.castShadow = true;
        st.queueGroup.add(blk);
      });
    });
  }

  function spawnPackage() {
    const label = ROOM_PACKAGES[nextSpawnIdx % ROOM_PACKAGES.length];
    nextSpawnIdx += 1;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.28, 0.36),
      makeMat(0xe5cfa0, { roughness: 0.35, metalness: 0.2, emissive: 0xc8a96e, emissiveIntensity: 0.18 })
    );
    mesh.position.set(stations[0].x - 0.9, 0.2, 0.45);
    mesh.castShadow = true;
    root.add(mesh);

    const tok = {
      id: nextSpawnIdx,
      label,
      mesh,
      stationIdx: 0,
      state: 'moving', // moving -> queued -> working -> done
    };
    tokens.push(tok);
  }

  function getStationEffectiveDays(st) {
    return st.baseDaysPerRoom / Math.max(1, st.crews);
  }

  function getBottleneckStation() {
    let best = stations[0];
    let bestScore = -1;
    stations.forEach((st) => {
      const score = getStationEffectiveDays(st) + st.queue.length * 0.55;
      if (score > bestScore) {
        bestScore = score;
        best = st;
      }
    });
    return best;
  }

  function init() {
    buildStage();
  }

  function reset() {
    buildStage();
  }

  function setSpeed(mult) {
    speedMult = Math.max(1, Math.min(4, Number(mult) || 1));
  }

  function togglePause() {
    paused = !paused;
    return paused;
  }

  function adjustCrew(idx, delta) {
    const st = stations[idx];
    if (!st) return;
    st.crews = Math.max(1, Math.min(4, st.crews + delta));
    renderAllCrews();
  }

  function setSelectedStation(idx) {
    selectedIdx = Math.max(0, Math.min((stations.length || 6) - 1, Number(idx) || 0));
    stations.forEach((s) => {
      if (s.focusRing) s.focusRing.material.opacity = s.index === selectedIdx ? 0.92 : 0.0;
    });
  }

  function syncStationGateStates() {
    stations.forEach((s) => {
      const alerts = gateAlertMap[s.id] || [];
      s.alertCount = alerts.length;
      s.sopBlocked = manualBlocked.has(s.id) || alerts.length > 0;
    });
  }

  function setGateAlertMap(alertMap = {}) {
    gateAlertMap = alertMap && typeof alertMap === 'object' ? alertMap : {};
    syncStationGateStates();
  }

  function toggleStationBlock(idx) {
    const st = stations[idx];
    if (!st) return false;
    if (manualBlocked.has(st.id)) manualBlocked.delete(st.id);
    else manualBlocked.add(st.id);
    syncStationGateStates();
    return st.sopBlocked;
  }

  function update(dt) {
    if (!root || paused) return;
    const clampedDt = Math.min(0.05, dt || 0.016);
    const simDaysDt = clampedDt * 1.15 * speedMult;
    simClock += simDaysDt;

    spawnTimer += simDaysDt;
    if (spawnTimer >= 1.25 && tokens.filter((t) => t.state !== 'done').length < 18) {
      spawnTimer = 0;
      spawnPackage();
    }

    // Advance work at stations (halt release if SOP gate is crimson-blocked)
    stations.forEach((st) => {
      if (st.activeToken) {
        if (st.sopBlocked) {
          st.activeToken.mesh.position.y = 0.24;
        } else {
          st.activeWorkLeft -= simDaysDt;
          st.activeToken.mesh.position.y = 0.24 + Math.sin(simClock * 8 + st.index) * 0.04;
          if (st.activeWorkLeft <= 0) {
            const finished = st.activeToken;
            st.activeToken = null;
            if (st.index < stations.length - 1) {
              finished.stationIdx = st.index + 1;
              finished.state = 'moving';
            } else {
              finished.state = 'done';
              completedCount += 1;
              root.remove(finished.mesh);
              finished.mesh.geometry.dispose();
              finished.mesh.material.dispose();
            }
          }
        }
      }
      if (!st.activeToken && !st.sopBlocked && st.queue.length > 0) {
        const nextTok = st.queue.shift();
        st.activeToken = nextTok;
        nextTok.state = 'working';
        nextTok.mesh.position.set(st.x, 0.24, -0.15);
        st.activeWorkLeft = getStationEffectiveDays(st);
        renderStationQueues();
      }
    });

    // Move traveling tokens along rail
    let queueDirty = false;
    tokens.forEach((tok) => {
      if (tok.state !== 'moving') return;
      const targetSt = stations[tok.stationIdx];
      const tx = targetSt.x;
      const dx = tx - tok.mesh.position.x;
      const step = Math.min(Math.abs(dx), clampedDt * 2.4 * speedMult);
      tok.mesh.position.x += Math.sign(dx) * step;
      tok.mesh.position.z += (0.45 - tok.mesh.position.z) * 0.15;
      if (Math.abs(tx - tok.mesh.position.x) < 0.06) {
        if (!targetSt.activeToken && !targetSt.sopBlocked && targetSt.queue.length === 0) {
          targetSt.activeToken = tok;
          tok.state = 'working';
          tok.mesh.position.set(tx, 0.24, -0.15);
          targetSt.activeWorkLeft = getStationEffectiveDays(targetSt);
        } else {
          tok.state = 'queued';
          tok.mesh.position.set(tx, -2, 0.95); // shown cleanly in queue stack
          targetSt.queue.push(tok);
          queueDirty = true;
        }
      }
    });
    if (queueDirty) renderStationQueues();
    tokens = tokens.filter((t) => t.state !== 'done');

    // Highlight bottleneck station ring + 3D SOP Gate Arch LEDs
    const bn = getBottleneckStation();
    const pulse = 0.5 + 0.5 * Math.sin(simClock * 9);
    stations.forEach((st) => {
      const isBn = bn && st.index === bn.index;
      st.ringMesh.material.opacity = isBn ? 0.55 + Math.sin(simClock * 6) * 0.28 : 0.0;
      if (st.focusRing) st.focusRing.material.opacity = st.index === selectedIdx ? 0.92 : 0.0;
      if (st.gateLedMesh && st.gateLaserMesh) {
        if (st.sopBlocked) {
          st.gateLedMesh.material.color.setHex(0xf87171);
          st.gateLedMesh.material.emissive.setHex(0xef4444);
          st.gateLedMesh.material.emissiveIntensity = 0.75 + pulse * 0.85;
          st.gateLaserMesh.material.color.setHex(0xef4444);
          st.gateLaserMesh.material.opacity = 0.16 + pulse * 0.22;
        } else if (isBn) {
          st.gateLedMesh.material.color.setHex(0xf59e0b);
          st.gateLedMesh.material.emissive.setHex(0xf59e0b);
          st.gateLedMesh.material.emissiveIntensity = 0.8;
          st.gateLaserMesh.material.color.setHex(0xf59e0b);
          st.gateLaserMesh.material.opacity = 0.1;
        } else {
          st.gateLedMesh.material.color.setHex(0x34d399);
          st.gateLedMesh.material.emissive.setHex(0x34d399);
          st.gateLedMesh.material.emissiveIntensity = st.activeToken ? 1.15 : 0.65;
          st.gateLaserMesh.material.color.setHex(0x34d399);
          st.gateLaserMesh.material.opacity = st.activeToken ? 0.14 : 0.05;
        }
      }
    });
  }

  function getState() {
    const bn = getBottleneckStation();
    const maxCycle = Math.max(...stations.map(getStationEffectiveDays));
    const sumCycle = stations.reduce((acc, s) => acc + getStationEffectiveDays(s), 0);
    // Pipeline schedule estimate across 12 rooms (first room sum + remaining * bottleneck)
    const estimatedTotalDays = Math.round(sumCycle + (ROOM_PACKAGES.length - 1) * maxCycle);

    return {
      paused,
      speedMult,
      simClock: Number(simClock.toFixed(1)),
      completedCount,
      selectedIdx,
      bottleneckName: bn ? bn.name : '—',
      bottleneckIdx: bn ? bn.index : -1,
      estimatedTotalDays,
      stations: stations.map((s) => ({
        index: s.index,
        id: s.id,
        name: s.name,
        crews: s.crews,
        queueLen: s.queue.length + (s.activeToken ? 1 : 0),
        cycleDays: Number(getStationEffectiveDays(s).toFixed(1)),
        sopBlocked: Boolean(s.sopBlocked),
        alertCount: s.alertCount || 0,
        selected: s.index === selectedIdx,
      })),
    };
  }

  function focusCamera(camera, controls) {
    controls.target.set(0, 0.35, 0);
    camera.position.set(0, 5.9, 7.8);
    controls.update();
  }

  function dispose() {
    clearScene();
    stations = [];
    tokens = [];
  }

  return {
    init,
    reset,
    setSpeed,
    togglePause,
    adjustCrew,
    setSelectedStation,
    setGateAlertMap,
    toggleStationBlock,
    update,
    getState,
    focusCamera,
    dispose,
  };
}
