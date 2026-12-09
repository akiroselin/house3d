// 零云端付费依赖配置：本地开发连同源后端，线上纯静态默认走浏览器本地离线模式（支持 ?apiBase= 接入自托管 Rust/Python 后端）。
(function () {
  var h = window.location.hostname || '';
  var isLocal = h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || h.endsWith('.local');
  if (isLocal) {
    window.COLLAB_API_BASE = window.COLLAB_API_BASE || window.location.origin;
  } else {
    window.COLLAB_API_BASE = window.COLLAB_API_BASE || '';
  }
})();
