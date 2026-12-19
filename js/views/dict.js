(function () {
  var Views = window.Views = window.Views || {};

  Views.dict = function (el, query) {
    var dict = window.GK_DATA.dict || {};
    var subj = query.subject || "all";
    var kw = (query.q || "").trim();

    var all = [];
    D.KEYS.forEach(function (k) {
      (dict[k] || []).forEach(function (w) {
        all.push({ subject: k, word: w.word, def: w.def, tip: w.tip, related: w.related || [] });
      });
    });

    function hits() {
      var low = kw.toLowerCase();
      return all.filter(function (it) {
        if (subj !== "all" && it.subject !== subj) return false;
        if (!low) return true;
        return it.word.toLowerCase().indexOf(low) >= 0 || it.def.toLowerCase().indexOf(low) >= 0;
      });
    }

    el.innerHTML =
      '<div class="page-head"><h2>概念字典</h2><p>碰到不认识的术语，来这里查。一句话人话解释 + 一句口诀，看完就懂。</p>' +
      '<form class="search" id="dict-form"><input class="field" id="dict-q" value="' + U.esc(kw) + '" placeholder="搜概念，比如「极值」「恒成立」「分封制」「冷锋」…">' +
      '<button class="btn primary" type="submit">查</button></form></div>' +
      '<div class="chips" id="dict-chips">' +
        '<span class="chip' + (subj === "all" ? " on" : "") + '" data-k="all">全部</span>' +
        D.KEYS.map(function (k) {
          var n = (dict[k] || []).length;
          return '<span class="chip' + (subj === k ? " on" : "") + '" data-k="' + k + '">' + U.subjectName(k) + "（" + n + "）</span>";
        }).join("") + "</div>" +
      '<div id="dict-list"></div>';

    function render() {
      var list = hits();
      var box = U.$("#dict-list", el);
      if (!list.length) {
        box.innerHTML = '<div class="empty">没查到「' + U.esc(kw) + '」，换个词试试。</div>';
        return;
      }
      box.innerHTML = '<div class="dict-grid">' + list.map(function (it) {
        var rel = (it.related || []).map(function (r) {
          return '<button class="chip small" data-r="' + U.esc(r) + '">' + U.esc(r) + "</button>";
        }).join("");
        return '<div class="card tight dict-card" data-word="' + U.esc(it.word) + '">' +
          '<div class="dict-head"><span class="tag-sub" style="--c:' + U.subjectColor(it.subject) + '">' + U.subjectName(it.subject) + "</span>" +
          "<b class=\"dict-word\">" + U.esc(it.word) + "</b></div>" +
          '<p class="dict-def">' + U.esc(it.def) + "</p>" +
          (it.tip ? '<div class="note humor" style="margin:6px 0">' + U.esc(it.tip) + "</div>" : "") +
          (rel ? '<div class="chips" style="margin:6px 0 0"><span class="muted small">相关：</span>' + rel + "</div>" : "") +
          "</div>";
      }).join("") + "</div>";
    }

    U.$("#dict-form", el).addEventListener("submit", function (e) {
      e.preventDefault();
      kw = U.$("#dict-q", el).value.trim();
      render();
    });
    U.$("#dict-q", el).addEventListener("input", function () {
      kw = this.value.trim();
      render();
    });
    U.$("#dict-chips", el).addEventListener("click", function (e) {
      var c = e.target.closest ? e.target.closest(".chip[data-k]") : null;
      if (!c) return;
      subj = c.getAttribute("data-k");
      U.$$("#dict-chips .chip", el).forEach(function (x) { x.classList.toggle("on", x === c); });
      render();
    });
    U.$("#dict-list", el).addEventListener("click", function (e) {
      var r = e.target.closest ? e.target.closest(".chip[data-r]") : null;
      if (!r) return;
      kw = r.getAttribute("data-r");
      U.$("#dict-q", el).value = kw;
      render();
    });

    render();
    return null;
  };
})();
