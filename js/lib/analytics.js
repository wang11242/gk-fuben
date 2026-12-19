/* =====================================================================
   访问统计（站长看「有多少人来学、学了多久」）
   —— 到 百度统计 https://tongji.baidu.com 注册 → 添加网站 wang11242.github.io
      → 复制站点 ID（一串字母数字，形如 a1b2c3...），填到下面 baiduId。
   填好并重新发布后，百度统计后台就能看到：
     · 有多少人来过（访客数 / 浏览量）
     · 每次访问停留多久（平均访问时长 / 访问明细）
     · 每个人看了哪些页面、来自哪、用什么设备
   留空则统计不启用，不影响网站任何功能。
   ===================================================================== */
window.GK_ANALYTICS = window.GK_ANALYTICS || { baiduId: "" };
(function () {
  var id = String((window.GK_ANALYTICS && window.GK_ANALYTICS.baiduId) || "").trim();
  if (!id) {
    window.GKTrack = function () {};
    window.GKPageview = function () {};
    return;
  }
  var _hmt = window._hmt = window._hmt || [];
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?" + encodeURIComponent(id);
  var s = document.getElementsByTagName("script")[0];
  if (s && s.parentNode) s.parentNode.insertBefore(hm, s);

  // 学习行为事件，例如 GKTrack("学习", "完成番茄", "25分钟", 1)
  window.GKTrack = function (cat, act, label, val) {
    try { _hmt.push(["_trackEvent", cat, act, label || "", val || 0]); } catch (e) {}
  };
  // 单页应用路由切换时手动记一次页面浏览
  window.GKPageview = function (url) {
    try { _hmt.push(["_trackPageview", url]); } catch (e) {}
  };
})();
