/**
 * Whole-House Appliance Cutaway & Live Telemetry Simulator (opt129 · machine-skill)
 * 4 procedural residential MEP appliances with sliding cutaway casing, animated internal
 * mechanics, fluid/airflow particles, live parameter slider, and 3-metric readout.
 */

export const APPLIANCE_CATALOG = [
  {
    id: 'ac',
    name: '中央空调内机',
    sub: '贯流风机 · 铜管翅片蒸发器',
    sliderLabel: '风速档位',
    min: 20,
    max: 100,
    step: 5,
    unit: '%',
    defaultVal: 60,
  },
  {
    id: 'erv',
    name: '全屋新风主机',
    sub: '石墨烯全热交换芯 · 双离心风机',
    sliderLabel: '新风风量',
    min: 100,
    max: 500,
    step: 25,
    unit: ' m³/h',
    defaultVal: 300,
  },
  {
    id: 'floorheat',
    name: '地暖分集水与盘管',
    sub: '多构造地暖断面 · PEX 蛇形盘管',
    sliderLabel: '供水温度',
    min: 35,
    max: 55,
    step: 1,
    unit: '°C',
    defaultVal: 45,
  },
  {
    id: 'purifier',
    name: '厨下 RO 净水机',
    sub: '四级精滤芯 · 隔膜增压泵',
    sliderLabel: '进水水压',
    min: 10,
    max: 40,
    step: 2,
    unit: '×0.01 MPa',
    defaultVal: 25,
  },
];

export function createApplianceSim(THREE, parentGroup) {
  let currentId = 'ac';
  let cutaway = 0.55; // 0 = closed shell, 1 = fully opened cutaway
  let controlVal = 60;
  let elapsed = 0;

  // Scene handles inside current appliance
  let root = null;
  let shellParts = []; // { mesh, restPos, openOffset }
  let spinParts = []; // { mesh, axis, baseSpeed }
  let particles = []; // { mesh, resetFn, stepFn }
  let thermalMeshes = [];

  function clearCurrent() {
    if (root) {
      parentGroup.remove(root);
      root.traverse((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
          else node.material.dispose();
        }
      });
    }
    root = new THREE.Group();
    root.name = 'appliance_sim_root';
    parentGroup.add(root);
    shellParts = [];
    spinParts = [];
    particles = [];
    thermalMeshes = [];
  }

  function makeMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.45,
      metalness: opts.metalness ?? 0.15,
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity ?? 1,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: opts.emissiveIntensity ?? 0.3,
    });
  }

  function addStudioPlinth(width = 2.6, depth = 1.6) {
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.08, depth),
      makeMat(0x1e293b, { roughness: 0.75, metalness: 0.1 })
    );
    plinth.position.set(0, -0.04, 0);
    plinth.receiveShadow = true;
    root.add(plinth);
  }

  function addCutawayPart(mesh, openOffset) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    shellParts.push({
      mesh,
      restPos: mesh.position.clone(),
      openOffset: new THREE.Vector3(openOffset[0], openOffset[1], openOffset[2]),
    });
  }

  // --- 1. 中央空调内机 ---
  function buildAC() {
    addStudioPlinth(2.4, 1.4);
    const bodyY = 0.55;

    // Inner chassis frame
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.34, 0.66),
      makeMat(0x334155, { roughness: 0.5, metalness: 0.55 })
    );
    chassis.position.set(0, bodyY, 0);
    root.add(chassis);

    // Copper-fin evaporator coil (angled bank)
    const coilGroup = new THREE.Group();
    coilGroup.position.set(0, bodyY + 0.03, -0.14);
    coilGroup.rotation.x = -0.35;
    for (let i = -8; i <= 8; i++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.24, 0.14),
        makeMat(0x94a3b8, { roughness: 0.28, metalness: 0.85 })
      );
      fin.position.set(i * 0.075, 0, 0);
      coilGroup.add(fin);
    }
    for (let r = 0; r < 3; r++) {
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 1.32, 12),
        makeMat(0xc87d4b, { roughness: 0.25, metalness: 0.9 })
      );
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(0, (r - 1) * 0.075, 0.07);
      coilGroup.add(pipe);
    }
    root.add(coilGroup);

    // Spinning cross-flow fan drum
    const fanGroup = new THREE.Group();
    fanGroup.position.set(0, bodyY - 0.02, 0.14);
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.36, 12),
      makeMat(0xe2e8f0, { metalness: 0.9, roughness: 0.2 })
    );
    shaft.rotation.z = Math.PI / 2;
    fanGroup.add(shaft);
    for (let b = 0; b < 8; b++) {
      const a = (b / 8) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(1.26, 0.008, 0.045),
        makeMat(0x60a5fa, { metalness: 0.35, roughness: 0.35 })
      );
      blade.position.set(0, Math.sin(a) * 0.075, Math.cos(a) * 0.075);
      blade.rotation.x = a;
      fanGroup.add(blade);
    }
    root.add(fanGroup);
    spinParts.push({ mesh: fanGroup, axis: 'x', baseSpeed: 10 });

    // Drain pan underneath
    const pan = new THREE.Mesh(
      new THREE.BoxGeometry(1.44, 0.035, 0.24),
      makeMat(0x475569, { roughness: 0.6 })
    );
    pan.position.set(0, bodyY - 0.16, 0.02);
    root.add(pan);

    // Cutaway outer shell (top & front housing)
    const topCover = new THREE.Mesh(
      new THREE.BoxGeometry(1.58, 0.08, 0.72),
      makeMat(0xeae6df, { roughness: 0.45, metalness: 0.05 })
    );
    topCover.position.set(0, bodyY + 0.21, 0);
    addCutawayPart(topCover, [0, 0.52, 0]);

    const frontFace = new THREE.Mesh(
      new THREE.BoxGeometry(1.58, 0.34, 0.06),
      makeMat(0xf1efe9, { roughness: 0.4 })
    );
    frontFace.position.set(0, bodyY, 0.36);
    addCutawayPart(frontFace, [0, 0, 0.55]);

    // Cold airflow particles leaving front louvre
    const pGeo = new THREE.SphereGeometry(0.022, 8, 8);
    for (let i = 0; i < 24; i++) {
      const pm = new THREE.Mesh(pGeo, makeMat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.7 }));
      const phase = i / 24;
      const laneX = ((i % 6) - 2.5) * 0.22;
      root.add(pm);
      particles.push({
        mesh: pm,
        t: phase,
        stepFn: (dt, speedFactor) => {
          const p = particles[i];
          p.t = (p.t + dt * (0.55 + speedFactor * 1.1)) % 1;
          pm.position.set(
            laneX,
            bodyY - 0.04 - p.t * 0.28,
            0.22 + p.t * 0.95
          );
          pm.scale.setScalar(1 - p.t * 0.45);
        },
      });
    }
  }

  // --- 2. 全屋新风主机 ---
  function buildERV() {
    addStudioPlinth(2.4, 1.8);
    const bodyY = 0.55;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.36, 1.1),
      makeMat(0x1e293b, { roughness: 0.55, metalness: 0.5 })
    );
    frame.position.set(0, bodyY, 0);
    root.add(frame);

    // Diamond enthalpy heat-exchange core
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.3, 0.54),
      makeMat(0xd4a359, { roughness: 0.35, metalness: 0.45 })
    );
    core.position.set(0, bodyY, 0);
    core.rotation.y = Math.PI / 4;
    root.add(core);

    // HEPA Filter slab (left side)
    const hepa = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.28, 0.42),
      makeMat(0xf8fafc, { roughness: 0.85 })
    );
    hepa.position.set(-0.52, bodyY, -0.2);
    root.add(hepa);

    // Dual centrifugal blowers
    [[-0.44, 0.28], [0.44, -0.28]].forEach(([bx, bz]) => {
      const fan = new THREE.Group();
      fan.position.set(bx, bodyY, bz);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 14), makeMat(0x64748b, { metalness: 0.7 }));
      fan.add(hub);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.13, 0.06), makeMat(0xe2e8f0));
        fin.position.set(Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11);
        fin.rotation.y = -a;
        fan.add(fin);
      }
      root.add(fan);
      spinParts.push({ mesh: fan, axis: 'y', baseSpeed: 7 });
    });

    // Cutaway top lid
    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.06, 1.18),
      makeMat(0xcbd5e1, { roughness: 0.4, metalness: 0.4 })
    );
    lid.position.set(0, bodyY + 0.21, 0);
    addCutawayPart(lid, [0, 0.65, 0]);

    // Dual airstreams: fresh cyan & exhaust amber
    const pGeo = new THREE.SphereGeometry(0.024, 8, 8);
    for (let i = 0; i < 20; i++) {
      const isFresh = i % 2 === 0;
      const pm = new THREE.Mesh(
        pGeo,
        makeMat(isFresh ? 0x2dd4bf : 0xfbbf24, { emissive: isFresh ? 0x0d9488 : 0xd97706, emissiveIntensity: 0.65 })
      );
      root.add(pm);
      particles.push({
        mesh: pm,
        t: i / 20,
        stepFn: (dt, speedFactor) => {
          const p = particles[i];
          p.t = (p.t + dt * (0.4 + speedFactor * 0.85)) % 1;
          const u = p.t * 2 - 1; // -1..1
          if (isFresh) {
            pm.position.set(u * 0.85, bodyY + 0.04, -0.25 + Math.sin(p.t * Math.PI) * 0.25);
          } else {
            pm.position.set(-u * 0.85, bodyY - 0.04, 0.25 - Math.sin(p.t * Math.PI) * 0.25);
          }
        },
      });
    }
  }

  // --- 3. 地暖分集水与盘管 ---
  function buildFloorHeat() {
    addStudioPlinth(2.5, 2.1);

    // Base XPS insulation layer
    const insul = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.06, 1.7),
      makeMat(0x38bdf8, { roughness: 0.8, opacity: 0.88, transparent: true })
    );
    insul.position.set(0, 0.04, 0);
    root.add(insul);

    // Aluminum reflective foil
    const foil = new THREE.Mesh(
      new THREE.BoxGeometry(2.08, 0.01, 1.68),
      makeMat(0xcbd5e1, { roughness: 0.22, metalness: 0.9 })
    );
    foil.position.set(0, 0.075, 0);
    root.add(foil);

    // Serpentine PEX loop coil
    const pts = [];
    for (let row = 0; row < 5; row++) {
      const z = -0.6 + row * 0.3;
      if (row % 2 === 0) {
        pts.push(new THREE.Vector3(-0.75, 0.105, z));
        pts.push(new THREE.Vector3(0.75, 0.105, z));
      } else {
        pts.push(new THREE.Vector3(0.75, 0.105, z));
        pts.push(new THREE.Vector3(-0.75, 0.105, z));
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 96, 0.022, 10, false);
    const tubeMat = makeMat(0xf97316, { roughness: 0.35, emissive: 0xea580c, emissiveIntensity: 0.35 });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    root.add(tubeMesh);
    thermalMeshes.push(tubeMat);

    // Brass manifold header
    const manifold = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.72, 14),
      makeMat(0xd4a359, { roughness: 0.25, metalness: 0.88 })
    );
    manifold.rotation.z = Math.PI / 2;
    manifold.position.set(-0.62, 0.38, -0.82);
    root.add(manifold);

    // Cutaway screed concrete layer
    const screed = new THREE.Mesh(
      new THREE.BoxGeometry(2.06, 0.08, 1.66),
      makeMat(0x94a3b8, { roughness: 0.9, transparent: true, opacity: 0.78 })
    );
    screed.position.set(0, 0.16, 0);
    addCutawayPart(screed, [0, 0.34, 0]);

    // Cutaway walnut wood finish layer
    const wood = new THREE.Mesh(
      new THREE.BoxGeometry(2.06, 0.04, 1.66),
      makeMat(0x7c5338, { roughness: 0.55 })
    );
    wood.position.set(0, 0.23, 0);
    addCutawayPart(wood, [0, 0.68, 0]);

    // Heat beads circulating along PEX curve
    const pGeo = new THREE.SphereGeometry(0.032, 10, 10);
    for (let i = 0; i < 18; i++) {
      const pm = new THREE.Mesh(pGeo, makeMat(0xfef08a, { emissive: 0xf97316, emissiveIntensity: 0.9 }));
      root.add(pm);
      particles.push({
        mesh: pm,
        t: i / 18,
        stepFn: (dt, speedFactor) => {
          const p = particles[i];
          p.t = (p.t + dt * (0.14 + speedFactor * 0.28)) % 1;
          const pos = curve.getPointAt(p.t);
          pm.position.copy(pos);
        },
      });
    }
  }

  // --- 4. 厨下 RO 净水机 ---
  function buildPurifier() {
    addStudioPlinth(2.2, 1.3);
    const stages = [
      { label: 'PP棉', x: -0.54, color: 0xf59e0b },
      { label: '活性炭', x: -0.18, color: 0x334155 },
      { label: 'RO膜', x: 0.18, color: 0x38bdf8 },
      { label: '后置碳', x: 0.54, color: 0x2dd4bf },
    ];
    stages.forEach((st) => {
      const inner = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.62, 16),
        makeMat(st.color, { roughness: 0.45 })
      );
      inner.position.set(st.x, 0.42, 0);
      root.add(inner);

      const shellHalf = new THREE.Mesh(
        new THREE.CylinderGeometry(0.145, 0.145, 0.68, 18),
        makeMat(0xf1f5f9, { roughness: 0.35 })
      );
      shellHalf.position.set(st.x, 0.42, 0);
      addCutawayPart(shellHalf, [0, 0.15, 0.42]);
    });

    // Booster pump flywheel on top
    const pump = new THREE.Group();
    pump.position.set(-0.36, 0.85, 0);
    const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 16), makeMat(0x64748b, { metalness: 0.8 }));
    pump.add(pBody);
    root.add(pump);
    spinParts.push({ mesh: pump, axis: 'y', baseSpeed: 8 });

    // Front cover panel
    const frontHood = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.86, 0.06),
      makeMat(0xe2e8f0, { roughness: 0.38 })
    );
    frontHood.position.set(0, 0.46, 0.24);
    addCutawayPart(frontHood, [0, 0, 0.62]);

    // Water flow beads turning from amber (raw) to cyan (RO purified)
    const pGeo = new THREE.SphereGeometry(0.024, 8, 8);
    for (let i = 0; i < 20; i++) {
      const mat = makeMat(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.7 });
      const pm = new THREE.Mesh(pGeo, mat);
      root.add(pm);
      particles.push({
        mesh: pm,
        t: i / 20,
        stepFn: (dt, speedFactor) => {
          const p = particles[i];
          p.t = (p.t + dt * (0.28 + speedFactor * 0.65)) % 1;
          const x = -0.65 + p.t * 1.3;
          const y = 0.42 + Math.sin(p.t * Math.PI * 6) * 0.22;
          pm.position.set(x, y, 0.18);
          mat.color.setHex(p.t < 0.45 ? 0xf59e0b : 0x2dd4bf);
          mat.emissive.setHex(p.t < 0.45 ? 0xd97706 : 0x0d9488);
        },
      });
    }
  }

  function applyCutaway() {
    shellParts.forEach((sp) => {
      sp.mesh.position.copy(sp.restPos).addScaledVector(sp.openOffset, cutaway);
    });
  }

  function loadAppliance(id) {
    const def = APPLIANCE_CATALOG.find((a) => a.id === id) || APPLIANCE_CATALOG[0];
    currentId = def.id;
    controlVal = def.defaultVal;
    clearCurrent();
    if (currentId === 'ac') buildAC();
    else if (currentId === 'erv') buildERV();
    else if (currentId === 'floorheat') buildFloorHeat();
    else buildPurifier();
    applyCutaway();
    return def;
  }

  function setCutaway(val) {
    cutaway = Math.max(0, Math.min(1, Number(val) || 0));
    applyCutaway();
  }

  function setControlValue(val) {
    controlVal = Number(val) || 0;
  }

  function getSpeedFactor() {
    const def = APPLIANCE_CATALOG.find((a) => a.id === currentId) || APPLIANCE_CATALOG[0];
    return Math.max(0.1, (controlVal - def.min) / Math.max(1, def.max - def.min));
  }

  function update(dt) {
    const clampedDt = Math.min(0.05, dt || 0.016);
    elapsed += clampedDt;
    const speedFactor = getSpeedFactor();
    spinParts.forEach((sp) => {
      sp.mesh.rotation[sp.axis] += clampedDt * sp.baseSpeed * (0.35 + speedFactor * 1.4);
    });
    particles.forEach((p) => p.stepFn(clampedDt, speedFactor));
    thermalMeshes.forEach((m) => {
      m.emissiveIntensity = 0.25 + speedFactor * 0.75;
    });
  }

  function getTelemetry() {
    const s = getSpeedFactor();
    if (currentId === 'ac') {
      const kw = (1.6 + s * 2.4).toFixed(1);
      const db = Math.round(21 + s * 17);
      const watts = Math.round(320 + s * 980);
      return [
        { label: '制冷量', value: `${kw} kW` },
        { label: '运行噪音', value: `${db} dB` },
        { label: '实时功耗', value: `${watts} W` },
      ];
    }
    if (currentId === 'erv') {
      const ach = (0.45 + controlVal / 360).toFixed(2);
      const pm = Math.round(96 + (1 - s) * 3.5);
      const eff = Math.round(82 - s * 7);
      return [
        { label: '整屋换气', value: `${ach} 次/h` },
        { label: 'PM2.5 过滤', value: `${pm}%` },
        { label: '全热回收', value: `${eff}%` },
      ];
    }
    if (currentId === 'floorheat') {
      const roomTemp = (18 + (controlVal - 35) * 0.32).toFixed(1);
      const load = Math.round(65 + s * 72);
      const gas = (4.2 + s * 6.5).toFixed(1);
      return [
        { label: '预计室温', value: `${roomTemp} °C` },
        { label: '热负荷', value: `${load} W/m²` },
        { label: '日耗气量', value: `${gas} m³` },
      ];
    }
    const mpa = (controlVal * 0.01).toFixed(2);
    const lpm = (1.1 + s * 1.6).toFixed(2);
    const tds = Math.round(14 - s * 6);
    return [
      { label: '净水流速', value: `${lpm} L/min` },
      { label: '出水 TDS', value: `${tds} ppm` },
      { label: '实测水压', value: `${mpa} MPa` },
    ];
  }

  function focusCamera(camera, controls) {
    controls.target.set(0, 0.45, 0);
    camera.position.set(2.15, 1.55, 2.45);
    controls.update();
  }

  function dispose() {
    clearCurrent();
  }

  return {
    loadAppliance,
    setCutaway,
    setControlValue,
    update,
    getTelemetry,
    focusCamera,
    dispose,
    getCurrentId: () => currentId,
  };
}
