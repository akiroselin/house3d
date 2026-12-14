// 协作后端地址（标注、温度板、Blender 精模生成共享用）。
// 本地开发/内网运行时优先使用当前页面同源 collab_server.py，线上托管（Vercel / GitHub Pages）指向云端后端。
(function () {
  var h = window.location.hostname || '';
  var isLocal = h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || h.endsWith('.local');
  if (isLocal) {
    window.COLLAB_API_BASE = window.COLLAB_API_BASE || window.location.origin;
  } else {
    window.COLLAB_API_BASE = window.COLLAB_API_BASE || 'https://house3d-348255-13-1396089953.sh.run.tcloudbase.com';
  }
})();
