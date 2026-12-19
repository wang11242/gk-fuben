(function () {
  var Views = window.Views = window.Views || {};

  Views.mistakes = function (el, query) {
    var subj = query.subject || "all";
    var all = Store.mistakes();
    var counts = { all: all.length };
    D.KEYS.forEach(function (k) {
      counts[k] = all.filter(function (m) { return m.subject === k; }).length;
    });
    var list = subj === "all" ? all : all.filter(function (m) { return m.subject === subj; });

    el.innerHTML =
      '<div class="page-head"><h2>错题本</h2><p>错题不是耻辱柱，是提款机。隔几天重做一次，只做不看答案。</p></div>' +
      '<div class="chips" id="mk-chips">' +
      ["all"].concat(D.KEYS).map(function (k) {
        return '<span class="chip' + (k === subj ? " on" : "") + '" data-k="' + k + '">' +
          (k === "all" ? "全部" : U.subjectName(k)) + "（" + counts[k] + "）</span>";
      }).join("") + "</div>" +
      '<div id="mk-list"></div>';

    var box = U.$("#mk-list", el);
    if (!list.length) {
      box.innerHTML = '<div class="empty">这里还没有错题。去练习里做几道题吧。</div>';
    } else {
      list.forEach(function (m) {
        var q = {
          id: m.qid, type: m.type, tag: m.tag, stem: m.stem, options: m.options,
          ans: m.ans, explain: m.explain, humor: m.humor, trap: m.trap
        };
        var full = D.qScore(m.subject, q);
        var wrap = document.createElement("div");
        wrap.className = "card tight";
        wrap.innerHTML = Q.html(q, { full: full, mine: m.mine, extra: '<button class="btn small ghost" data-a="rm">移出错题本</button>' });
        box.appendChild(wrap);
        Q.bind(wrap.querySelector(".q"), q, {
          subject: m.subject, full: full, mine: m.mine, noMistake: true, more: false,
          onResult: function (r) {
            if (r.state === "right") U.toast("做对了，可以把它移出错题本", "ok");
          }
        });
        wrap.querySelector('[data-a="rm"]').addEventListener("click", function () {
          Store.removeMistake(m.qid);
          Views.mistakes(el, query);
        });
      });
    }

    U.$("#mk-chips", el).addEventListener("click", function (e) {
      var c = e.target.closest ? e.target.closest(".chip[data-k]") : null;
      if (!c) return;
      var k = c.getAttribute("data-k");
      location.hash = "#/mistakes" + (k === "all" ? "" : "?subject=" + k);
    });
    return null;
  };

  Views.cards = function (el, key) {
    var d = D.subject(key);
    if (!d.cards.length) {
      el.innerHTML = '<div class="empty">这一科的记忆卡还在准备中。</div>';
      return null;
    }
    var order = d.cards.slice(), idx = 0, dueOnly = false, flipped = false;

    function list() { return dueOnly ? order.filter(function (c) { return Store.srsDue(c.id); }) : order; }
    function cur() {
      var l = list();
      if (!l.length) return null;
      if (idx >= l.length) idx = 0;
      if (idx < 0) idx = l.length - 1;
      return l[idx];
    }

    function render() {
      var l = list(), c = cur();
      var mastered = Store.srsMastered(key, d.cards);
      el.innerHTML =
        '<div class="page-head"><a class="back" href="#/s/' + key + '">← 返回' + U.subjectName(key) + "</a>" +
        "<h2>" + U.subjectName(key) + "记忆卡</h2>" +
        "<p>共 " + d.cards.length + " 张 · 到期 " + order.filter(function (x) { return Store.srsDue(x.id); }).length +
        " 张 · 已掌握 " + mastered + " 张</p></div>" +
        (c ? '<div class="flip-wrap' + (flipped ? " flipped" : "") + '" id="card">' +
          '<div class="flip-card"><div class="flip-face front"><span class="badge">' + U.esc(c.tag || "") + "</span>" +
          '<div class="flip-q">' + U.esc(c.q).replace(/\n/g, "<br>") + '</div><div class="flip-tip">点卡片翻面</div></div>' +
          '<div class="flip-face back"><span class="badge accent">答案</span><div class="flip-a">' + U.esc(c.a).replace(/\n/g, "<br>") + "</div>" +
          (c.tip ? '<div class="note humor">' + U.esc(c.tip) + "</div>" : "") + "</div></div></div>" : '<div class="empty">到期的卡片都翻完了，休息一下，或者关掉“只看到期”。</div>') +
        '<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px;margin-top:14px">' +
          '<button class="btn small" data-a="prev">上一张</button>' +
          '<button class="btn small primary" data-a="flip">翻面</button>' +
          '<button class="btn small" data-a="next">下一张</button>' +
          '<button class="btn small ghost" data-a="bad">再看看</button>' +
          '<button class="btn small" data-a="good">记住了</button>' +
        "</div>" +
        '<div class="row" style="justify-content:center;gap:8px;margin-top:10px">' +
          '<span class="chip' + (dueOnly ? " on" : "") + '" data-a="due">只看到期</span>' +
          '<span class="chip" data-a="shuffle">洗牌</span>' +
          '<span class="muted small">空格翻面，← → 换卡</span></div>';

      var card = U.$("#card", el);
      if (card) card.addEventListener("click", function () { flipped = !flipped; render(); });

      el.onclick = function (e) {
        var b = e.target.closest ? e.target.closest("[data-a]") : null;
        if (!b) return;
        var a = b.getAttribute("data-a");
        if (a === "flip") flipped = !flipped;
        else if (a === "prev") { idx--; flipped = false; }
        else if (a === "next") { idx++; flipped = false; }
        else if (a === "bad") { if (c) Store.srsGrade(c.id, false); idx++; flipped = false; }
        else if (a === "good") { if (c) Store.srsGrade(c.id, true); idx++; flipped = false; }
        else if (a === "due") dueOnly = !dueOnly;
        else if (a === "shuffle") { order = U.shuffle(order); idx = 0; flipped = false; }
        render();
      };
    }

    function onKey(e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === " ") { e.preventDefault(); flipped = !flipped; render(); }
      else if (e.key === "ArrowLeft") { idx--; flipped = false; render(); }
      else if (e.key === "ArrowRight") { idx++; flipped = false; render(); }
    }
    document.addEventListener("keydown", onKey);
    render();
    return function () { document.removeEventListener("keydown", onKey); el.onclick = null; };
  };
})();
