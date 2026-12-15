/**
 * MIT Sculta Rust WASM B-rep Offline Modeling Bridge (wrong-nebula/sculta)
 * Lazily loads `vendor/sculta/edge.mjs` + `sculta.wasm` on demand without altering
 * homepage/studio workflow or blocking initial page load.
 */

let _scultaPromise = null;

export async function getScultaRuntime({ wasmUrl = '', wasmBytes = null } = {}) {
  if (!_scultaPromise) {
    _scultaPromise = (async () => {
      const mod = await import('../sculta/edge.mjs');
      let target = wasmBytes;
      if (!target) {
        if (wasmUrl) target = wasmUrl;
        else target = new URL('../sculta/sculta.wasm', import.meta.url).href;
      }
      const wasm = await mod.loadSculta(target);
      return { mod, wasm };
    })();
  }
  return _scultaPromise;
}

export async function compileScultaAsset({
  dsl = '',
  format = 'glb',
  wasmUrl = '',
  wasmBytes = null,
} = {}) {
  const script = String(dsl || '').trim() || 'box(1.2, 0.45, 2.4) | bevel("vertical", 0.004)';
  const { mod, wasm } = await getScultaRuntime({ wasmUrl, wasmBytes });
  if (format === 'svg') {
    const svg = await mod.drawSvg(script, { wasm });
    return { engine: 'sculta-wasm', format: 'svg', dsl: script, data: svg };
  }
  const out = await mod.exportMesh(script, format, { wasm, scene: true });
  return { engine: 'sculta-wasm', format, dsl: script, data: out };
}

export async function inspectScultaBrep({
  dsl = '',
  wasmUrl = '',
  wasmBytes = null,
} = {}) {
  const script = String(dsl || '').trim();
  if (!script) return { ok: false, parts: 0 };
  const { mod, wasm } = await getScultaRuntime({ wasmUrl, wasmBytes });
  const obs = await mod.evalScript(script, { wasm });
  return {
    ok: true,
    engine: 'sculta-wasm',
    parts: Array.isArray(obs?.parts) ? obs.parts.length : 1,
    observation: obs,
  };
}
