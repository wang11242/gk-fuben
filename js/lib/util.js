(function () {
  var U = {};

  U.$ = function (sel, root) { return (root || document).querySelector(sel); };
  U.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  U.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  U.pad = function (n) { return (n < 10 ? "0" : "") + n; };

  U.todayKey = function (d) {
    d = d || new Date();
    return d.getFullYear() + "-" + U.pad(d.getMonth() + 1) + "-" + U.pad(d.getDate());
  };

  U.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  U.lerp = function (a, b, t) { return a + (b - a) * t; };
  U.rad = function (deg) { return deg * Math.PI / 180; };
  U.deg = function (r) { return r * 180 / Math.PI; };

  U.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  U.fmtClock = function (sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return U.pad(m) + ":" + U.pad(s);
  };

  U.toast = function (msg, type) {
    var box = U.$("#toast-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "toast-box";
      document.body.appendChild(box);
    }
    var item = document.createElement("div");
    item.className = "toast " + (type || "");
    item.textContent = msg;
    box.appendChild(item);
    setTimeout(function () { item.classList.add("out"); }, 2600);
    setTimeout(function () { if (item.parentNode) item.parentNode.removeChild(item); }, 3200);
  };

  U.speak = function (text) {
    if (!("speechSynthesis" in window)) { U.toast("当前浏览器不支持朗读", "warn"); return false; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      U.toast("朗读失败，换个浏览器试试", "warn");
      return false;
    }
  };

  U.stopSpeak = function () {
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  };

  U.setTheme = function (theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("gk_theme", theme); } catch (e) {}
  };

  U.getTheme = function () {
    try { return localStorage.getItem("gk_theme") || "light"; } catch (e) { return "dark"; }
  };

  U.subjectName = function (key) {
    var map = {
      history: "历史", geo: "地理", politics: "政治",
      chinese: "语文", math: "数学", english: "外语", review: "复盘"
    };
    return map[key] || key;
  };

  U.subjectColor = function (key) {
    var map = {
      history: "#B4793F", geo: "#3A78A8", politics: "#B4523F",
      chinese: "#7464A8", math: "#2B857E", english: "#A8892E", review: "#8A93A6"
    };
    return map[key] || "#8A93A6";
  };

  U.dayOfYear = function (d) {
    var start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  };

  U.dateFromDay = function (year, day) {
    var d = new Date(year, 0, day);
    return d;
  };

  U.solarTermName = function (day) {
    var terms = [
      [1, "小寒"], [20, "大寒"], [35, "立春"], [50, "雨水"], [65, "惊蛰"], [80, "春分"],
      [95, "清明"], [110, "谷雨"], [125, "立夏"], [140, "小满"], [155, "芒种"], [172, "夏至"],
      [187, "小暑"], [202, "大暑"], [218, "立秋"], [233, "处暑"], [248, "白露"], [263, "秋分"],
      [278, "寒露"], [293, "霜降"], [308, "立冬"], [323, "小雪"], [338, "大雪"], [355, "冬至"]
    ];
    var name = "";
    for (var i = 0; i < terms.length; i++) {
      if (day >= terms[i][0]) name = terms[i][1];
    }
    return name || "小寒";
  };

  window.U = U;
})();
