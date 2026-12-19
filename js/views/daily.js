(function () {
  var Views = window.Views = window.Views || {};

  // 每日一练：六科各抽一题，题目按日期轮换
  Views.daily = function (el) {
    var d = new Date(), seed = d.getFullYear() * 1000 + U.dayOfYear(d);
    var picks = [];
    D.KEYS.forEach(function (k, i) {
      var qs = D.subject(k).questions;
      if (qs.length) picks.push({ key: k, q: qs[(seed + i * 7) % qs.length] });
    });
    if (!picks.length) {
      el.innerHTML = '<div class="empty">题库还在准备中。</div>';
      return null;
    }
    var total = picks.reduce(function (a, p) { return a + D.qScore(p.key, p.q); }, 0);
    var res = {};

    el.innerHTML =
      '<div class="page-head"><h2>今日一练</h2><p>六科各抽一题，共 ' + picks.length + " 道，约 10 分钟。做完点“对答案”，错题自动进错题本。</p></div>" +
      '<div class="card"><div class="card-head"><h3>今日题目</h3><span class="badge" id="dl-info"></span></div><div id="dl-qs"></div></div>';

    function info() {
      var s = 0, n = Object.keys(res).length;
      Object.keys(res).forEach(function (k) { s += res[k].score; });
      U.$("#dl-info", el).textContent = "已判 " + n + " / " + picks.length + " 题，得分 " + s + " / " + total;
    }

    picks.forEach(function (p) {
      var full = D.qScore(p.key, p.q);
      var wrap = document.createElement("div");
      wrap.innerHTML = '<div class="tag-sub" style="--c:' + U.subjectColor(p.key) + ';margin:4px 0 6px">' + U.subjectName(p.key) + "</div>" +
        Q.html(p.q, { full: full });
      U.$("#dl-qs", el).appendChild(wrap);
      Q.bind(wrap.querySelector(".q"), p.q, {
        subject: p.key, full: full,
        onResult: function (r, box) { res[box.getAttribute("data-id")] = r; info(); }
      });
    });

    info();
    return null;
  };
})();
