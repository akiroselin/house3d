/**
 * Canvas WebM Video Recorder for Three.js Viewport (opt129)
 * Inspired by teardown / machine-skill / factory-skill recording workflow.
 */

export function createCanvasRecorder(canvas, { fps = 30, onStateChange } = {}) {
  let mediaRecorder = null;
  let chunks = [];
  let stream = null;
  let recording = false;
  let stopTimer = null;

  function notify(state, detail = '') {
    if (typeof onStateChange === 'function') {
      onStateChange({ recording: state, detail });
    }
  }

  function pickMimeType() {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c)) return c;
    }
    return '';
  }

  function start(filenamePrefix = 'house4d_demo', autoStopMs = 0) {
    if (recording) return false;
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      notify(false, '当前浏览器不支持画布录制');
      return false;
    }
    try {
      stream = canvas.captureStream(fps);
      const mimeType = pickMimeType();
      mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 }) : new MediaRecorder(stream);
      chunks = [];
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filenamePrefix}_${ts}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        if (stream) {
          stream.getTracks().forEach((t) => t.stop());
          stream = null;
        }
        recording = false;
        notify(false, `已导出演示视频 (${(blob.size / 1024).toFixed(0)} KB)`);
      };
      mediaRecorder.start(200);
      recording = true;
      notify(true, '正在录制画布演示…');
      if (autoStopMs > 0) {
        stopTimer = setTimeout(() => stop(), autoStopMs);
      }
      return true;
    } catch (err) {
      recording = false;
      notify(false, `录制启动失败: ${err?.message || err}`);
      return false;
    }
  }

  function stop() {
    if (stopTimer) {
      clearTimeout(stopTimer);
      stopTimer = null;
    }
    if (!recording || !mediaRecorder) return false;
    try {
      if (mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
      return true;
    } catch {
      recording = false;
      notify(false, '录制已停止');
      return false;
    }
  }

  function isRecording() {
    return recording;
  }

  return { start, stop, isRecording };
}
