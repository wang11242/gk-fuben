(function () {
  var Term = window.Term = {};
  var words = [], map = {};

  Term.init = function () {
    var dict = window.GK_DATA.dict || {};
    var tmp = {};
    D.KEYS.forEach(function (k) {
      (dict[k] || []).forEach(function (w) {
        if (w.word && w.def) tmp[w.word] = { subject: k, def: w.def, tip: w.tip, related: w.related || [] };
      });
    });
    map = tmp;
    words = Object.keys(tmp).sort(function (a, b) { return b.length - a.length; });
  };

  var SKIP = { A: 1, BUTTON: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, SVG: 1, OPTION: 1, LABEL: 1 };
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  Term.highlight = function (root) {
    if (!words.length) Term.init();
    if (!words.length || !root) return;
    var re = new RegExp(words.map(escRe).join("|"), "g");

    (function walk(node) {
      if (node.nodeType === 1) {
        var tag = node.tagName;
        if (SKIP[tag] || node.classList.contains("term") || node.classList.contains("no-term")) return;
        Array.prototype.slice.call(node.childNodes).forEach(walk);
        return;
      }
      if (node.nodeType === 3) {
        var text = node.nodeValue;
        if (!text) return;
        re.lastIndex = 0;
        if (!re.test(text)) return;
        re.lastIndex = 0;
        var frag = document.createDocumentFragment(), last = 0, m;
        while ((m = re.exec(text))) {
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          var span = document.createElement("span");
          span.className = "term";
          span.setAttribute("data-w", m[0]);
          span.textContent = m[0];
          frag.appendChild(span);
          last = m.index + m[0].length;
        }
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      }
    })(root);
  };

  var pop = null;
  function ensure() {
    if (pop) return pop;
    pop = document.createElement("div");
    pop.className = "term-pop";
    document.body.appendChild(pop);
    return pop;
  }
  Term.tip = function (word, x, y) {
    var it = map[word];
    if (!it) { Term.hide(); return; }
    var p = ensure();
    var rel = (it.related || []).map(function (r) {
      return '<button class="term-rel" data-w="' + U.esc(r) + '">' + U.esc(r) + "</button>";
    }).join("");
    p.innerHTML = '<div class="term-pop-head"><b>' + U.esc(word) + '</b><span class="tag-sub" style="--c:' + U.subjectColor(it.subject) + '">' + U.subjectName(it.subject) + "</span></div>" +
      "<p>" + U.esc(it.def) + "</p>" +
      (it.tip ? '<div class="note humor">' + U.esc(it.tip) + "</div>" : "") +
      (rel ? '<div class="term-pop-rel">' + rel + "</div>" : "");
    p.classList.add("show");
    var pw = p.offsetWidth, ph = p.offsetHeight;
    var left = Math.min(x, window.innerWidth - pw - 10);
    var top = y + 14;
    if (top + ph > window.innerHeight - 10) top = y - ph - 10;
    p.style.left = Math.max(8, left) + "px";
    p.style.top = Math.max(8, top) + "px";
  };
  Term.hide = function () { if (pop) pop.classList.remove("show"); };

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest(".term") : null;
    if (t) { e.stopPropagation(); Term.tip(t.getAttribute("data-w"), e.clientX, e.clientY); return; }
    var r = e.target.closest ? e.target.closest(".term-rel") : null;
    if (r) {
      var w = r.getAttribute("data-w");
      var px = pop ? parseFloat(pop.style.left) || e.clientX : e.clientX;
      var py = pop ? parseFloat(pop.style.top) || e.clientY : e.clientY;
      Term.tip(w, px, py);
      return;
    }
    Term.hide();
  });
})();
