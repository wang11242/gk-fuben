(function () {
  var Views = window.Views = window.Views || {};

  function lvClass(l) { return l === "重点" ? "key" : (l === "难点" ? "hard" : "trap"); }

  Views.search = function (el, query) {
    var q = (query.q || "").trim();
    var low = q.toLowerCase();
    function hit(t) { return t != null && String(t).toLowerCase().indexOf(low) >= 0; }
    function any(arr) { return (arr || []).some(hit); }

    el.innerHTML =
      '<div class="page-head"><h2>搜索</h2>' +
      '<form class="search" id="s-form"><input class="field" value="' + U.esc(q) + '" placeholder="搜考点、题目、公式、答题模板、易错点…">' +
      '<button class="btn primary" type="submit">搜索</button></form></div><div id="s-res"></div>';

    U.$("#s-form", el).addEventListener("submit", function (e) {
      e.preventDefault();
      var v = U.$("#s-form input", el).value.trim();
      if (v) location.hash = "#/search?q=" + encodeURIComponent(v);
    });

    var res = U.$("#s-res", el);
    if (!q) {
      res.innerHTML = '<div class="empty">输入关键词试试，比如“导数”“病句”“时态”“分封制”“气候”。</div>';
      return null;
    }

    var groups = [];
    var anims = (window.Anims ? Anims.list() : []).filter(function (a) { return hit(a.title) || hit(a.brief); });
    if (anims.length) {
      groups.push({
        name: "微课",
        html: anims.map(function (a) {
          return '<a class="weak-item" href="#/anim/' + a.id + '"><span class="tag-sub" style="--c:' + U.subjectColor(a.subject) + '">' +
            U.subjectName(a.subject) + "</span>" + U.esc(a.title) + "</a>";
        }).join("")
      });
    }

    D.KEYS.forEach(function (k) {
      var d = D.subject(k);
      var tag = '<span class="tag-sub" style="--c:' + U.subjectColor(k) + '">' + U.subjectName(k) + "</span>";
      var nodes = d.nodes.filter(function (n) {
        return hit(n.title) || hit(n.brief) || hit(n.era) || any(n.keypoints) || any(n.keywords);
      });
      if (nodes.length) {
        groups.push({
          name: U.subjectName(k) + "考点",
          html: nodes.slice(0, 8).map(function (n) {
            return '<a class="weak-item" href="#/s/' + k + "?node=" + n.id + '">' + tag + U.esc(n.title) +
              '<span class="muted small">' + U.esc(n.era || "") + "</span></a>";
          }).join("")
        });
      }
      var focus = d.focus.filter(function (f) { return hit(f.title) || hit(f.why) || hit(f.trap) || hit(f.fix); });
      if (focus.length) {
        groups.push({
          name: U.subjectName(k) + "重点难点易错",
          html: focus.slice(0, 8).map(function (f) {
            return '<a class="weak-item" href="#/s/' + k + "?node=" + f.node + '">' + tag +
              '<span class="lv lv-' + lvClass(f.level) + '">' + f.level + "</span>" + U.esc(f.title) + "</a>";
          }).join("")
        });
      }
      var qs = d.questions.filter(function (x) { return hit(x.stem) || hit(x.explain); });
      if (qs.length) {
        groups.push({
          name: U.subjectName(k) + "题目",
          html: qs.slice(0, 6).map(function (x) {
            return '<a class="weak-item" href="#/s/' + k + '?tab=practice">' + tag + U.esc(x.stem.slice(0, 70)) + "…</a>";
          }).join("")
        });
      }
      var cards = d.cards.filter(function (c) { return hit(c.q) || hit(c.a) || hit(c.tip); });
      if (cards.length) {
        groups.push({
          name: U.subjectName(k) + "记忆卡",
          html: cards.slice(0, 6).map(function (c) {
            return '<a class="weak-item" href="#/cards/' + k + '">' + tag + U.esc(c.q.slice(0, 70)) + "</a>";
          }).join("")
        });
      }
      var tpls = d.templates.filter(function (t) { return hit(t.name) || any(t.steps) || any(t.trigger); });
      if (tpls.length) {
        groups.push({
          name: U.subjectName(k) + "答题模板",
          html: tpls.slice(0, 6).map(function (t) {
            return '<a class="weak-item" href="#/s/' + k + '?tab=practice">' + tag + U.esc(t.name) + "</a>";
          }).join("")
        });
      }
    });

    // 概念字典
    var dict = window.GK_DATA.dict || {};
    var dictHits = [];
    D.KEYS.forEach(function (k) {
      (dict[k] || []).forEach(function (w) {
        if (hit(w.word) || hit(w.def) || hit(w.tip)) dictHits.push({ k: k, w: w });
      });
    });
    if (dictHits.length) {
      groups.unshift({
        name: "概念字典",
        html: dictHits.slice(0, 8).map(function (x) {
          return '<a class="weak-item" href="#/dict?q=' + encodeURIComponent(x.w.word) + '">' +
            '<span class="tag-sub" style="--c:' + U.subjectColor(x.k) + '">' + U.subjectName(x.k) + "</span>" +
            "<b>" + U.esc(x.w.word) + "</b><span class=\"muted small\">" + U.esc(x.w.def) + "</span></a>";
        }).join("")
      });
    }

    res.innerHTML = groups.length
      ? groups.map(function (g) {
        return '<div class="card" style="margin-bottom:12px"><div class="card-head"><h3>' + g.name + '</h3></div><div class="weak">' + g.html + "</div></div>";
      }).join("")
      : '<div class="empty">没找到“' + U.esc(q) + '”。换个词试试。</div>';
    return null;
  };
})();
