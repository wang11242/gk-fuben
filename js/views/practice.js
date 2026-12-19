(function () {
  var Views = window.Views = window.Views || {};

  function essayHtml(e) {
    var total = (e.subs || []).reduce(function (a, s) { return a + (s.score || 0); }, 0);
    return '<div class="essay"><div class="q-head"><span class="badge">' + U.esc(e.tag || "") + '</span><span class="q-score">共 ' + total + " 分</span></div>" +
      '<div class="material">' + U.esc(e.material || "").replace(/\n/g, "<br>") + "</div>" +
      (e.subs || []).map(function (s, i) {
        var each = s.points && s.points.length ? (s.score || 0) / s.points.length : 0;
        return '<div class="sub"><div class="sub-q"><b>（' + (i + 1) + "）</b>" + U.esc(s.q) +
          '<span class="q-score">' + (s.score || 0) + " 分</span></div>" +
          '<button class="btn small" data-a="show">对照评分要点</button>' +
          '<div class="sub-pts" hidden>' + (s.points || []).map(function (p) {
            return '<label class="pt"><input type="checkbox" data-s="' + each + '"><span>' + U.esc(p) + "</span></label>";
          }).join("") + '<div class="sub-score">自评 0 分</div></div></div>';
      }).join("") +
      (e.template ? '<div class="muted small">适用模板：' + U.esc(e.template) + "</div>" : "") + "</div>";
  }

  function bindEssays(root) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest('[data-a="show"]') : null;
      if (!b) return;
      var pts = b.parentNode.querySelector(".sub-pts");
      pts.hidden = !pts.hidden;
      b.textContent = pts.hidden ? "对照评分要点" : "收起评分要点";
    });
    root.addEventListener("change", function (e) {
      var cb = e.target;
      if (!cb.classList || !cb.classList.contains("pt") && cb.type !== "checkbox") return;
      if (cb.type !== "checkbox" || !cb.hasAttribute("data-s")) return;
      var sub = cb.closest(".sub"), sum = 0;
      U.$$('input[data-s]', sub).forEach(function (x) { if (x.checked) sum += parseFloat(x.getAttribute("data-s")); });
      sub.querySelector(".sub-score").textContent = "自评 " + (Math.round(sum * 10) / 10) + " 分";
    });
  }

  function tplHtml(t) {
    return '<div class="card tight"><h4>' + U.esc(t.name) + "</h4>" +
      '<div class="chips" style="margin:8px 0">' + (t.trigger || []).map(function (w) { return '<span class="chip">' + U.esc(w) + "</span>"; }).join("") + "</div>" +
      '<ol class="kp">' + (t.steps || []).map(function (s) { return "<li>" + U.esc(s) + "</li>"; }).join("") + "</ol>" +
      (t.example ? '<div class="note exam" style="margin:8px 0"><b>举例：</b>' + U.esc(t.example) + "</div>" : "") +
      (t.humor ? '<div class="note humor">' + U.esc(t.humor) + "</div>" : "") + "</div>";
  }

  Views.tplHtml = tplHtml;

  Views.practice = function (el, key) {
    var d = D.subject(key), meta = d.meta;
    if (!d.questions.length && !d.essays.length) {
      el.innerHTML = '<div class="empty">这一科的题目还在准备中。</div>';
      return null;
    }
    var dur = meta.duration || 75;
    var st = { left: dur * 60, timer: null, res: {} };

    el.innerHTML =
      '<div class="card tight"><div class="row" style="flex-wrap:wrap;gap:8px">' +
        "<b>限时训练</b><span class=\"badge\">" + dur + " 分钟</span>" +
        '<span class="clock" id="pr-clock">' + U.fmtClock(st.left) + "</span>" +
        '<button class="btn small primary" id="pr-go">开始计时</button>' +
        '<button class="btn small" id="pr-submit">全部提交</button>' +
        '<button class="btn ghost small" id="pr-redo">重做</button>' +
        '<span class="muted small" id="pr-info"></span></div></div>' +
      (d.questions.length ? '<div class="card"><div class="card-head"><h3>选择题（' + d.questions.length + " 题）</h3>" +
        '<span class="badge">做完点“对答案”，或者全部做完点“全部提交”</span></div><div id="pr-qs"></div></div>' : "") +
      (d.essays.length ? '<div class="card"><div class="card-head"><h3>主观题（' + d.essays.length + " 题）</h3>" +
        '<span class="badge">先自己写，再对照评分要点自评</span></div><div id="pr-es"></div></div>' : "") +
      (d.templates.length ? '<div class="card"><div class="card-head"><h3>答题模板</h3><span class="badge">照着这个写，分点给分</span></div>' +
        '<div class="grid grid-2">' + d.templates.map(tplHtml).join("") + "</div></div>" : "");

    var total = d.questions.reduce(function (a, q) { return a + D.qScore(key, q); }, 0);

    function info() {
      var done = Object.keys(st.res).length, score = 0;
      Object.keys(st.res).forEach(function (k) { score += st.res[k].score; });
      U.$("#pr-info", el).textContent = "已判 " + done + " / " + d.questions.length + " 题，得分 " + score + " / " + total;
    }

    var handles = Q.list(U.$("#pr-qs", el), d.questions, {
      subject: key,
      onResult: function (r, box) {
        st.res[box.getAttribute("data-id")] = r;
        info();
      }
    });

    var es = U.$("#pr-es", el);
    if (es) { es.innerHTML = d.essays.map(essayHtml).join(""); bindEssays(es); }

    function tick() {
      st.left--;
      U.$("#pr-clock", el).textContent = U.fmtClock(st.left);
      if (st.left <= 0) {
        clearInterval(st.timer); st.timer = null;
        U.$("#pr-go", el).textContent = "开始计时";
        U.toast("时间到，按高考节奏，这组题该收卷了", "warn");
      }
    }
    U.$("#pr-go", el).addEventListener("click", function () {
      if (st.timer) {
        clearInterval(st.timer); st.timer = null;
        this.textContent = "继续计时";
      } else {
        st.timer = setInterval(tick, 1000);
        this.textContent = "暂停";
      }
    });
    U.$("#pr-submit", el).addEventListener("click", function () {
      var score = 0, n = 0;
      handles.forEach(function (h) {
        var r = h.check();
        if (r) { score += r.score; n++; }
      });
      var q = Store.quizSave(key, score, total, n);
      info();
      U.toast("判分完成：" + score + " / " + total + " 分，错题已进错题本。历史最佳 " + q.best + " 分", score >= total * 0.6 ? "ok" : "");
    });
    U.$("#pr-redo", el).addEventListener("click", function () {
      if (st.timer) clearInterval(st.timer);
      Views.practice(el, key);
    });

    info();
    return function () { if (st.timer) clearInterval(st.timer); };
  };
})();
