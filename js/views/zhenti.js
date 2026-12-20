(function () {
  var Views = window.Views = window.Views || {};

  function essayHtml(e) {
    var total = (e.subs || []).reduce(function (a, s) { return a + (s.score || 0); }, 0);
    var h = '<div class="essay"><div class="q-head"><span class="badge">' + U.esc(e.tag || "非选择题") + '</span><span class="q-score">共 ' + total + " 分</span></div>" +
      '<div class="material">' + U.esc(e.material || "").replace(/\n/g, "<br>") + "</div>";
    (e.subs || []).forEach(function (s, i) {
      var aid = e.id + "-s" + (i + 1);
      h += '<div class="sub" data-aid="' + aid + '">' +
        '<div class="sub-q"><b>（' + (i + 1) + "）</b>" + U.esc(s.q) + '<span class="q-score">' + (s.score || 0) + " 分</span></div>" +
        '<textarea class="field zt-answer" rows="5" placeholder="在这里打字作答，会自动保存"></textarea>' +
        '<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">' +
          '<span class="muted small zt-saved"></span>' +
          '<button class="btn small" data-a="show">对照答案</button>' +
        "</div>" +
        '<div class="sub-pts" hidden>' + (s.points || []).map(function (p) { return '<div class="pt"><span>·</span><span>' + U.esc(p) + "</span></div>"; }).join("") + "</div>" +
        "</div>";
    });
    h += "</div>";
    if (e.anim && window.Anims && Anims.defs && Anims.defs[e.anim]) {
      h += '<div class="row" style="margin-top:8px;flex-wrap:wrap"><a class="btn small" href="#/anim/' + e.anim + '">🎬 看 3D 演示：' + U.esc(Anims.defs[e.anim].title) + "</a></div>";
    }
    h += (e.template ? '<div class="muted small" style="margin-top:6px">解题思路：' + U.esc(e.template) + "</div>" : "") + "</div>";
    return h;
  }

  Views.zhenti = function (el, subject) {
    var z = (window.GK_DATA.zhenti || {})[subject];
    if (!z) { el.innerHTML = '<div class="empty">这套真题还在录入中。</div>'; return null; }

    var tabs = D.KEYS.map(function (k) {
      var has = !!(window.GK_DATA.zhenti || {})[k];
      return '<a class="tab' + (k === subject ? " on" : "") + '" href="#/zhenti/' + k + '">' + U.subjectName(k) + (has ? "" : "") + "</a>";
    }).join("");

    el.innerHTML =
      '<div class="page-head"><h2>' + U.subjectName(subject) + '真题</h2>' +
      "<p>" + U.esc(z.paper) + " · " + U.esc(z.structure) + "</p>" +
      '<p class="muted small">' + U.esc(z.source || "整理自公开网络版，仅供学习参考；以官方发布为准。") + "</p>" +
      '<div class="tabs" style="margin-bottom:16px">' + tabs + "</div></div>" +
      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>命题特点</h3><span class="badge accent">天星思维·高考帮</span></div>' +
        '<p style="margin:0">' + U.esc(z.analysis || "") + "</p>" +
        (z.highlights && z.highlights.length ? '<div class="chips" style="margin-top:10px">' + z.highlights.map(function (h) { return '<span class="chip">' + U.esc(h) + "</span>"; }).join("") + "</div>" : "") + "</div>" +
      (z.questions && z.questions.length ? '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>选择题（' + z.questions.length + " 题）</h3><span class=\"badge\">做完点「对答案」，错题自动进错题本</span></div><div id=\"zt-qs\"></div></div>" : "") +
      (z.essays && z.essays.length ? '<div class="card"><div class="card-head"><h3>非选择题（' + z.essays.length + " 题）</h3><span class=\"badge\">在这里打字作答，自动保存</span></div><div id=\"zt-es\"></div></div>" : "");

    if (z.questions && z.questions.length) {
      Q.list(U.$("#zt-qs", el), z.questions, {
        subject: subject,
        extra: function (q) {
          if (q.anim && window.Anims && Anims.defs && Anims.defs[q.anim]) {
            return '<a class="btn small" href="#/anim/' + q.anim + '">🎬 3D 演示：' + U.esc(Anims.defs[q.anim].title) + "</a>";
          }
          return "";
        }
      });
    }
    if (z.essays && z.essays.length) {
      var es = U.$("#zt-es", el);
      es.innerHTML = z.essays.map(essayHtml).join("");
      U.$$(".zt-answer", es).forEach(function (ta) {
        var sub = ta.closest(".sub"), aid = sub.getAttribute("data-aid");
        var saved = Store.answerGet(aid);
        ta.value = saved.text || "";
        sub.querySelector(".zt-saved").textContent = saved.text ? "已保存（上次作答）" : "";
        var timer = null;
        ta.addEventListener("input", function () {
          var savedTag = sub.querySelector(".zt-saved");
          savedTag.textContent = "输入中…";
          clearTimeout(timer);
          timer = setTimeout(function () {
            Store.answerSave(aid, ta.value);
            savedTag.textContent = "已保存 " + U.pad(new Date().getHours()) + ":" + U.pad(new Date().getMinutes());
          }, 400);
        });
      });
      es.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest('[data-a="show"]') : null;
        if (!b) return;
        var sub = b.closest(".sub");
        var pts = sub.querySelector(".sub-pts");
        pts.hidden = !pts.hidden;
        b.textContent = pts.hidden ? "对照答案" : "收起答案";
      });
    }
    return null;
  };
})();
