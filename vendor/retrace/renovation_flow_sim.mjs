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

export function createRenovationFlowSim(THREE, parentGroup) {
  let root = null;
  let speedMult = 1;
  let paused = false;
  let simClock = 0; // simulated days
  let completedCount = 0;

  let stations = []; // { ...def, crews, x, activeToken, queueIds, ringMesh, queueGroup, crewMeshes }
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
    const startX = -((BASE_STATIONS.length - 1) * spacing) / 2;

    stations = BASE_STATIONS.map((def, idx) => {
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

      // Bottleneck alert ring (visible on bottleneck station)
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.78, 28),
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

      return {
        ...def,
        index: idx,
        crews: def.defaultCrews,
        x,
        activeWorkLeft: 0,
        activeToken: null,
        queue: [],
        ringMesh: ring,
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

    // Advance work at stations
    stations.forEach((st) => {
      if (st.activeToken) {
        st.activeWorkLeft -= simDaysDt;
        // Bob gently while worked on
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
      if (!st.activeToken && st.queue.length > 0) {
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
        if (!targetSt.activeToken && targetSt.queue.length === 0) {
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

    // Highlight bottleneck station ring smoothly
    const bn = getBottleneckStation();
    stations.forEach((st) => {
      const isBn = bn && st.index === bn.index;
      st.ringMesh.material.opacity = isBn ? 0.55 + Math.sin(simClock * 6) * 0.28 : 0.0;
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
      bottleneckName: bn ? bn.name : '—',
      bottleneckIdx: bn ? bn.index : -1,
      estimatedTotalDays,
      stations: stations.map((s) => ({
        index: s.index,
        name: s.name,
        crews: s.crews,
        queueLen: s.queue.length + (s.activeToken ? 1 : 0),
        cycleDays: Number(getStationEffectiveDays(s).toFixed(1)),
      })),
    };
  }

  function focusCamera(camera, controls) {
    controls.target.set(0, 0.2, 0);
    camera.position.set(0, 6.2, 7.6);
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
    update,
    getState,
    focusCamera,
    dispose,
  };
}
