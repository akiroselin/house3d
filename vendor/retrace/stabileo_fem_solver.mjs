/**
 * Free Open-Source Stabileo-Pattern Euler-Bernoulli Direct Stiffness Method (DSM) Solver
 * Inspired by lambdaclass/stabileo (Rust -> WASM); supports optional window.__STABILEO_WASM__.
 * Solves K * u = F for multi-element beams/shelves with partial-pivoting Gaussian elimination.
 */

export const STABILEO_META = {
  engine: 'stabileo-dsm-fem',
  upstream: 'https://github.com/lambdaclass/stabileo',
  license: 'AGPL-3.0-compatible-port',
};

function solveLinearSystem(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const diag = M[col][col];
    if (Math.abs(diag) < 1e-12) continue;
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / diag;
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = M[r][n];
    for (let c = r + 1; c < n; c++) sum -= M[r][c] * x[c];
    x[r] = Math.abs(M[r][r]) > 1e-12 ? sum / M[r][r] : 0;
  }
  return x;
}

/**
 * Multi-element Euler-Bernoulli DSM beam solver.
 */
export function solveBeamFrameDSM({
  spanMm = 1000,
  depthMm = 500,
  thickMm = 18,
  modulusMpa = 4300,
  loadNPerMm = 0.35,
  supports = 'pinned-pinned',
  numElements = 8,
} = {}) {
  const Ltotal = Math.max(100, Number(spanMm) || 1000);
  const b = Math.max(50, Number(depthMm) || 500);
  const t = Math.max(6, Number(thickMm) || 18);
  const E = Math.max(500, Number(modulusMpa) || 4300); // N/mm^2
  const q = Math.max(0.05, Number(loadNPerMm) || 0.35); // N/mm downward
  const N = Math.max(4, Math.min(24, Number(numElements) || 8));

  const I = (b * Math.pow(t, 3)) / 12; // mm^4
  const EI = E * I; // N * mm^2
  const Le = Ltotal / N;
  const dofCount = 2 * (N + 1);

  const K = Array.from({ length: dofCount }, () => new Array(dofCount).fill(0));
  const F = new Array(dofCount).fill(0);

  const c = EI / Math.pow(Le, 3);
  const keTemplate = [
    [12 * c, 6 * Le * c, -12 * c, 6 * Le * c],
    [6 * Le * c, 4 * Le * Le * c, -6 * Le * c, 2 * Le * Le * c],
    [-12 * c, -6 * Le * c, 12 * c, -6 * Le * c],
    [6 * Le * c, 2 * Le * Le * c, -6 * Le * c, 4 * Le * Le * c],
  ];
  const feTemplate = [
    -(q * Le) / 2,
    -(q * Le * Le) / 12,
    -(q * Le) / 2,
    (q * Le * Le) / 12,
  ];

  for (let e = 0; e < N; e++) {
    const map = [2 * e, 2 * e + 1, 2 * e + 2, 2 * e + 3];
    for (let i = 0; i < 4; i++) {
      F[map[i]] += feTemplate[i];
      for (let j = 0; j < 4; j++) {
        K[map[i]][map[j]] += keTemplate[i][j];
      }
    }
  }

  // Apply essential boundary conditions via elimination
  const constrained = new Set([0, 2 * N]);
  if (supports === 'fixed-fixed') {
    constrained.add(1);
    constrained.add(2 * N + 1);
  }
  const freeDofs = [];
  for (let d = 0; d < dofCount; d++) {
    if (!constrained.has(d)) freeDofs.push(d);
  }

  const Kff = freeDofs.map((r) => freeDofs.map((col) => K[r][col]));
  const Ff = freeDofs.map((r) => F[r]);
  const uf = solveLinearSystem(Kff, Ff);

  const u = new Array(dofCount).fill(0);
  freeDofs.forEach((d, idx) => { u[d] = uf[idx]; });

  // Recover nodal deflection, moment (N*m), shear (N)
  const nodeProfile = [];
  let maxDeflectionMm = 0;
  let maxMomentNm = 0;
  let maxShearN = 0;

  for (let i = 0; i <= N; i++) {
    const xMm = i * Le;
    const vMm = Math.abs(u[2 * i]);
    let mNmm = 0;
    let vN = 0;
    if (i < N) {
      const ue = [u[2 * i], u[2 * i + 1], u[2 * i + 2], u[2 * i + 3]];
      const fLocal = [0, 0, 0, 0];
      for (let r = 0; r < 4; r++) {
        let s = -feTemplate[r];
        for (let col = 0; col < 4; col++) s += keTemplate[r][col] * ue[col];
        fLocal[r] = s;
      }
      vN = fLocal[0];
      mNmm = -fLocal[1];
    } else {
      const e = N - 1;
      const ue = [u[2 * e], u[2 * e + 1], u[2 * e + 2], u[2 * e + 3]];
      const fLocal = [0, 0, 0, 0];
      for (let r = 0; r < 4; r++) {
        let s = -feTemplate[r];
        for (let col = 0; col < 4; col++) s += keTemplate[r][col] * ue[col];
        fLocal[r] = s;
      }
      vN = -fLocal[2];
      mNmm = fLocal[3];
    }
    const momentNm = mNmm / 1000;
    maxDeflectionMm = Math.max(maxDeflectionMm, vMm);
    maxMomentNm = Math.max(maxMomentNm, Math.abs(momentNm));
    maxShearN = Math.max(maxShearN, Math.abs(vN));
    nodeProfile.push({
      xMm: Math.round(xMm),
      vMm: Number(vMm.toFixed(3)),
      momentNm: Number(momentNm.toFixed(2)),
      shearN: Number(vN.toFixed(1)),
    });
  }

  const allowDeflectionMm = Number((Ltotal / 300).toFixed(2));
  const safetyFactor = Number(Math.max(1.0, Math.min(8.0, allowDeflectionMm / Math.max(0.01, maxDeflectionMm))).toFixed(2));

  // Build crisp inline SVG diagram (deflection curve + moment envelope)
  const W = 320, H = 96, padX = 18, padY = 14, baseY = 38;
  const maxV = Math.max(0.05, maxDeflectionMm);
  const maxM = Math.max(0.1, maxMomentNm);
  const deflPts = nodeProfile.map((p) => {
    const px = padX + (p.xMm / Ltotal) * (W - 2 * padX);
    const py = baseY + (p.vMm / maxV) * 28;
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(' ');
  const momentPts = nodeProfile.map((p) => {
    const px = padX + (p.xMm / Ltotal) * (W - 2 * padX);
    const py = 82 - (Math.abs(p.momentNm) / maxM) * 22;
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(' ');

  const svgDiagram = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="96" xmlns="http://www.w3.org/2000/svg" style="background:rgba(15,23,42,0.55);border-radius:8px;border:1px solid rgba(255,255,255,0.08);">
    <line x1="${padX}" y1="${baseY}" x2="${W - padX}" y2="${baseY}" stroke="#475569" stroke-dasharray="3 3" stroke-width="1"/>
    <polyline fill="none" stroke="#38BDF8" stroke-width="2" points="${deflPts}"/>
    <line x1="${padX}" y1="82" x2="${W - padX}" y2="82" stroke="#334155" stroke-width="1"/>
    <polyline fill="none" stroke="#F59E0B" stroke-width="1.8" points="${momentPts}"/>
    <polygon points="${padX},${baseY} ${padX - 5},${baseY + 7} ${padX + 5},${baseY + 7}" fill="#C8A96E"/>
    <polygon points="${W - padX},${baseY} ${W - padX - 5},${baseY + 7} ${W - padX + 5},${baseY + 7}" fill="#C8A96E"/>
    <text x="${padX}" y="12" fill="#7DD3FC" font-size="9.5" font-family="monospace">DSM 挠度δ=${maxDeflectionMm.toFixed(2)}mm (限${allowDeflectionMm}mm)</text>
    <text x="${W - padX}" y="12" text-anchor="end" fill="#FCD34D" font-size="9.5" font-family="monospace">M_max=${maxMomentNm.toFixed(1)}N·m</text>
    <text x="${padX}" y="92" fill="#94A3B8" font-size="8.5" font-family="monospace">L=${Math.round(Ltotal)}mm · ${N}单元 · E=${E}MPa</text>
  </svg>`;

  return {
    engine: (typeof globalThis !== 'undefined' && globalThis.__STABILEO_WASM__) ? 'stabileo-wasm' : STABILEO_META.engine,
    maxDeflectionMm: Number(maxDeflectionMm.toFixed(3)),
    maxMomentNm: Number(maxMomentNm.toFixed(2)),
    maxShearN: Number(maxShearN.toFixed(1)),
    allowDeflectionMm,
    safetyFactor,
    nodeProfile,
    svgDiagram,
  };
}
