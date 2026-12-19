(function () {
  var Views = window.Views = window.Views || {};

  Views.gaokao = function (el) {
    var C = window.GK_COMMON, E = C.exam, S = E.scale, M = C.method;
    var subj = "history";

    function mindset(k) {
      var qt = M.questionTypes && M.questionTypes[k] ? M.questionTypes[k] : [];
      return '<div class="grid grid-3">' +
        '<div class="card tight"><h4>时间分配</h4><table><tbody>' +
        (M.timeSplit[k] || []).map(function (t) {
          return "<tr><td>" + U.esc(t.part) + "</td><td><b>" + U.esc(t.time) + '</b></td><td class="muted small">' + U.esc(t.tip) + "</td></tr>";
        }).join("") + "</tbody></table></div>" +
        '<div class="card tight"><h4>核心素养</h4><div class="chips">' +
        (M.literacy[k] || []).map(function (x) { return '<span class="chip">' + U.esc(x) + "</span>"; }).join("") + "</div>" +
        '<div class="note exam" style="margin-top:10px">甘肃卷是情境化命题：材料是新的，考点是旧的。读材料时圈出时间、主体、关键词，考点自己会冒出来。</div></div>' +
        '<div class="card tight"><h4>审题关键词</h4><table><tbody>' +
        (M.keywords[k] || []).map(function (r) {
          return '<tr><td style="white-space:nowrap"><b>' + U.esc(r.word) + "</b></td><td>" + U.esc(r.mean) + "</td></tr>";
        }).join("") + "</tbody></table></div></div>" +
        '<h4 style="margin-top:18px">题型与问答思路</h4>' +
        '<div class="grid grid-2">' + qt.map(function (q) {
          return '<div class="focus-card"><div class="focus-top"><span class="lv lv-key">' + U.esc(q.type) + "</span></div>" +
            '<ol class="kp" style="margin:4px 0 0;padding-left:18px">' + (q.steps || []).map(function (s) { return "<li>" + U.esc(s) + "</li>"; }).join("") + "</ol>" +
            (q.humor ? '<div class="note humor" style="margin-top:8px">' + U.esc(q.humor) + "</div>" : "") + "</div>";
        }).join("") + "</div>";
    }

    el.innerHTML =
      '<div class="page-head"><h2>甘肃高考</h2><p>' + E.mode + " · 满分 " + E.total + " 分 · " + U.esc(E.combo) + "</p></div>" +

      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>你的 750 分怎么来的</h3><span class="badge accent">历史类</span></div>' +
        '<div class="readouts">' + E.subjects.map(function (s) {
          return '<div class="readout"><div class="k">' + s.name + " · " + s.counted + '</div><div class="v">' + s.score + " 分</div></div>";
        }).join("") + "</div>" +
        '<div class="note exam" style="margin-top:12px">语文、数学、外语用全国统一试卷，原始分计入；历史是首选科目，原始分计入；政治、地理是再选科目，按等级赋分后计入。也就是：历史考多少就是多少，政治和地理看你在全省的相对位置。</div></div>' +

      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>考试时间表</h3><span class="badge">参考2026年安排</span></div>' +
        '<div class="scroll-x"><table><thead><tr><th>科目</th><th>日期</th><th>时间</th><th>时长</th><th>试卷</th><th>计分</th></tr></thead><tbody>' +
        E.subjects.map(function (s) {
          return "<tr><td><b>" + s.name + "</b></td><td>" + s.day + "</td><td>" + s.time + "</td><td>" + s.duration +
            "分钟</td><td>" + U.esc(s.paper) + "</td><td>" + s.counted + "</td></tr>";
        }).join("") + "</tbody></table></div>" +
        '<div class="note" style="margin-top:12px">在家复习时，尽量在这些时段做对应科目的题：上午9点练语文和历史，11点练地理，下午2点半练政治，3点练数学和外语。让大脑在考试时间自动进入状态。</div></div>' +

      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>各科怎么答</h3><span class="badge">命题思维</span></div>' +
        '<div class="chips" id="gk-tabs" style="margin-bottom:12px">' + D.KEYS.map(function (k) {
          return '<span class="chip' + (k === subj ? " on" : "") + '" data-k="' + k + '">' + U.subjectName(k) + "</span>";
        }).join("") + "</div><div id=\"gk-mind\"></div></div>" +

      '<div class="grid grid-2" style="margin-bottom:16px">' +
        '<div class="card"><div class="card-head"><h3>等级赋分计算器</h3><span class="badge">政治、地理用</span></div>' +
          '<p class="muted small">' + U.esc(S.formula) + "</p>" +
          '<div class="control"><label>选择等级</label><select id="sc-level" class="field">' +
          S.levels.map(function (l, i) { return '<option value="' + i + '">等级 ' + l.name + "（赋分 " + l.range[0] + "—" + l.range[1] + "）</option>"; }).join("") +
          "</select></div>" +
          '<div class="grid grid-3" style="margin-bottom:10px">' +
            '<div class="control"><label>原始分下限 Y1</label><input id="sc-y1" class="field" type="number" value="83"></div>' +
            '<div class="control"><label>原始分上限 Y2</label><input id="sc-y2" class="field" type="number" value="99"></div>' +
            '<div class="control"><label>你的原始分 Y</label><input id="sc-y" class="field" type="number" value="85"></div></div>' +
          '<button class="btn primary" id="sc-calc">计算赋分</button>' +
          '<div class="readouts" style="margin-top:12px"><div class="readout"><div class="k">你的赋分成绩 X</div><div class="v" id="sc-x">--</div></div>' +
            '<div class="readout"><div class="k">说明</div><div class="v" style="font-size:13px" id="sc-note"></div></div></div>' +
          '<div class="muted small" style="margin-top:10px">' + U.esc(S.formulaNote) + "</div></div>" +
        '<div class="card"><div class="card-head"><h3>赋分等级表</h3><span class="badge">' + U.esc(S.doc) + "</span></div>" +
          "<table><thead><tr><th>等级</th><th>人数比例</th><th>赋分区间</th></tr></thead><tbody>" +
          S.levels.map(function (l) {
            return "<tr><td><b>" + l.name + "</b></td><td>" + l.ratio + "%</td><td>" + l.range[1] + "—" + l.range[0] + " 分</td></tr>";
          }).join("") + "</tbody></table>" +
          '<div class="note humor" style="margin-top:12px">赋分的本质：不是看你考多少分，而是看你比全省多少人强。卷子难，大家分都低，你的中等分数可能赋成高分。</div></div>' +
      "</div>" +

      '<div class="grid grid-2" style="margin-bottom:16px">' +
        '<div class="card"><div class="card-head"><h3>历年分数线（历史类）</h3><span class="badge">甘肃</span></div>' +
          "<table><thead><tr><th>年份</th><th class=\"num\">特殊类型</th><th class=\"num\">本科批</th><th class=\"num\">高职专科</th></tr></thead><tbody>" +
          E.lines.map(function (l) {
            return "<tr><td>" + l.year + '</td><td class="num">' + l.special + '</td><td class="num">' + l.undergrad + '</td><td class="num">' + l.college + "</td></tr>";
          }).join("") + "</tbody></table>" +
          '<div class="muted small" style="margin-top:10px">特殊类型线可以粗略理解成“重点大学参考线”。具体以甘肃省教育考试院当年公布为准。</div></div>' +
        '<div class="card"><div class="card-head"><h3>目标总分拆解</h3><span class="badge">给自己定个靶子</span></div>' +
          '<div class="control"><label>目标总分 <span id="tg-v">550</span></label><input type="range" id="tg" min="350" max="700" step="10" value="550"></div>' +
          '<div class="readouts" id="tg-out"></div>' +
          '<div class="note" style="margin-top:12px">这是按满分比例平均拆的参考值。实际上语文和外语提分稳、数学决定上限，历史政治地理靠术语和模板拿分。把目标写在纸上，比“尽力而为”有用。</div></div>' +
      "</div>" +

      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>重要时间线</h3><span class="badge">2027届参考</span></div>' +
        E.timeline.map(function (t) {
          var cls = t.status === "past" ? "bad" : (t.status === "now" ? "accent" : "");
          var label = t.status === "past" ? "已过" : (t.status === "now" ? "现在" : "待办");
          return '<div class="task"><span class="badge ' + cls + '" style="flex:none">' + label + "</span>" +
            '<span class="task-text"><b>' + U.esc(t.time) + "</b> · " + U.esc(t.what) +
            '<br><span class="muted small">' + U.esc(t.note) + "</span></span></div>";
        }).join("") + "</div>" +

      '<div class="card"><div class="card-head"><h3>报名与学籍提醒</h3><span class="badge bad">要紧</span></div>' +
        "<p>" + U.esc(E.registrationTip) + "</p>" +
        '<div class="muted small">以上政策信息根据甘肃省教育考试院、甘肃省人民政府网站公开信息整理，仅供参考。报名、考试、录取的具体安排以官方最新通知为准。</div></div>';

    var mind = U.$("#gk-mind", el);
    mind.innerHTML = mindset(subj);
    U.$("#gk-tabs", el).addEventListener("click", function (e) {
      var c = e.target.closest ? e.target.closest(".chip[data-k]") : null;
      if (!c) return;
      subj = c.getAttribute("data-k");
      U.$$("#gk-tabs .chip", el).forEach(function (x) { x.classList.toggle("on", x === c); });
      mind.innerHTML = mindset(subj);
    });

    function calc() {
      var lv = S.levels[+U.$("#sc-level", el).value];
      var y1 = parseFloat(U.$("#sc-y1", el).value), y2 = parseFloat(U.$("#sc-y2", el).value), y = parseFloat(U.$("#sc-y", el).value);
      var x1 = lv.range[0], x2 = lv.range[1];
      var xEl = U.$("#sc-x", el), nEl = U.$("#sc-note", el);
      if (isNaN(y1) || isNaN(y2) || isNaN(y) || y2 <= y1) { xEl.textContent = "--"; nEl.textContent = "请检查输入"; return; }
      if (y < y1 || y > y2) { xEl.textContent = "--"; nEl.textContent = "原始分不在这个等级的区间里"; return; }
      var x;
      if (y === y1) x = x1;
      else if (y === y2) x = x2;
      else x = Math.round(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
      xEl.textContent = x + " 分";
      nEl.textContent = y === y1 ? "正好是下限，直接取赋分下限" : (y === y2 ? "正好是上限，直接取赋分上限" : "按等比例换算，四舍五入");
    }
    U.$("#sc-calc", el).addEventListener("click", calc);
    U.$("#sc-level", el).addEventListener("change", function () {
      var defaults = [[83, 99], [72, 82], [58, 71], [45, 57], [30, 44]];
      var i = +this.value;
      U.$("#sc-y1", el).value = defaults[i][0];
      U.$("#sc-y2", el).value = defaults[i][1];
      U.$("#sc-y", el).value = Math.round((defaults[i][0] + defaults[i][1]) / 2);
      calc();
    });
    calc();

    function target() {
      var total = +U.$("#tg", el).value;
      U.$("#tg-v", el).textContent = total;
      U.$("#tg-out", el).innerHTML = E.subjects.map(function (s) {
        return '<div class="readout"><div class="k">' + s.name + '</div><div class="v">' + Math.round(total * s.score / E.total) + " 分</div></div>";
      }).join("");
    }
    U.$("#tg", el).addEventListener("input", target);
    target();

    return null;
  };
})();
