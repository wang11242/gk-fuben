(function () {
  var Views = window.Views = window.Views || {};

  var COMMON = [
    { t: "先易后难，时间分层", d: "开考先用 1 分钟浏览全卷，按「选择填空 → 中档大题 → 压轴」的顺序作答；单题卡住超过 3 分钟先跳过，把会做的分先拿稳。" },
    { t: "审题先圈三样", d: "时间、主体、限制词（如「至少」「不正确」「结合材料」）。圈出来再动笔，能避开一半低级失误。" },
    { t: "步骤分意识", d: "解答题按步骤给分：写公式、列方程、代数据、得结论，每一步都落在卷面上；算不出结果也别留白。" },
    { t: "选择题快准稳", d: "能特值、排除、数形结合就别硬算；多选题宁少勿错——全对才满分，错选 0 分。" },
    { t: "错题即时复盘", d: "错题本记「错因 + 正确思路 + 同类题」，每周末重做一遍，比盲目刷新题更提分。" },
    { t: "合理取舍", d: "压轴题最后一问拿不到就果断放，回头检查选填和基础题，性价比最高。" }
  ];

  Views.skills = function (el) {
    el.innerHTML =
      '<div class="page-head"><h2>高考解题技巧</h2>' +
      "<p>通用应考策略 + 各科审题、步骤、答题模板与易错点，配合真题使用效果更好。</p>" +
      "</div>" +
      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>通用应考策略</h3><span class="badge">六科都适用</span></div>' +
        '<div class="grid grid-2">' + COMMON.map(function (c) {
          return '<div class="note"><b>' + U.esc(c.t) + "：</b>" + U.esc(c.d) + "</div>";
        }).join("") + "</div></div>" +
      D.KEYS.map(function (k) {
        var d = D.subject(k), m = d.meta || {};
        var tips = m.examTips || [];
        var tpls = d.templates || [];
        return '<div class="card" style="margin-bottom:16px">' +
          '<div class="card-head"><h3>' + U.subjectName(k) + "解题技巧</h3>" +
            '<span class="badge">' + U.esc(m.paper || "") + "</span>" +
            '<a class="btn small" style="margin-left:auto" href="#/zhenti/' + k + '">看' + U.subjectName(k) + '真题 →</a></div>' +
          (tips.length ? '<h4>应试策略</h4><ul class="kp">' + tips.map(function (t) { return "<li>" + U.esc(t) + "</li>"; }).join("") + "</ul>" : "") +
          (tpls.length ? '<h4>答题模板 / 解题步骤</h4><div class="grid grid-2">' + tpls.map(Views.tplHtml).join("") + "</div>" : "") +
          '<div class="row" style="margin-top:10px;flex-wrap:wrap"><a class="btn small" href="#/s/' + k + '">看' + U.subjectName(k) + '考点 →</a>' +
            '<a class="btn small" href="#/s/' + k + '?tab=micro">看' + U.subjectName(k) + '微课 →</a></div>' +
        "</div>";
      }).join("");
    return null;
  };
})();
