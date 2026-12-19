(function () {
  var KEYS = ["chinese", "math", "english", "history", "politics", "geo"];
  var D = { KEYS: KEYS };

  D.subject = function (key) {
    var d = (window.GK_DATA || {})[key];
    if (!d) return { meta: {}, nodes: [], cards: [], questions: [], essays: [], templates: [], focus: [] };
    d.nodes = d.nodes || [];
    d.cards = d.cards || [];
    d.questions = d.questions || [];
    d.essays = d.essays || [];
    d.templates = d.templates || [];
    d.focus = d.focus || [];
    d.meta = d.meta || {};
    return d;
  };

  D.has = function (key) { return !!(window.GK_DATA || {})[key]; };

  D.node = function (key, id) {
    var ns = D.subject(key).nodes;
    for (var i = 0; i < ns.length; i++) if (ns[i].id === id) return ns[i];
    return null;
  };

  D.focusOf = function (key, nodeId) {
    return D.subject(key).focus.filter(function (f) { return f.node === nodeId; });
  };

  D.levels = function (key, nodeId) {
    var seen = {}, out = [];
    D.focusOf(key, nodeId).forEach(function (f) {
      if (!seen[f.level]) { seen[f.level] = 1; out.push(f.level); }
    });
    return out;
  };

  // 题目关联考点：新数据有 node 字段；老数据按“题干+解析”里出现的考点关键词自动归类
  var qcache = {};
  D.qNode = function (key, q) {
    if (q.node) return D.node(key, q.node);
    var ck = key + ":" + q.id;
    if (qcache[ck] !== undefined) return qcache[ck];
    var ns = D.subject(key).nodes;
    var text = ((q.tag || "") + " " + (q.stem || "") + " " + (q.explain || "")).toLowerCase();
    var best = null, bestScore = 0;
    ns.forEach(function (n) {
      var score = 0;
      if (n.title && text.indexOf(n.title.toLowerCase()) >= 0) score += 3;
      (n.keywords || []).forEach(function (k) {
        if (k && k.length >= 2 && text.indexOf(k.toLowerCase()) >= 0) score += 2;
      });
      if (score > bestScore) { bestScore = score; best = n; }
    });
    var hit = bestScore >= 2 ? best : null;
    qcache[ck] = hit;
    return hit;
  };

  D.qsOf = function (key, nodeId) {
    return D.subject(key).questions.filter(function (q) {
      var n = D.qNode(key, q);
      return n && n.id === nodeId;
    });
  };

  D.anim = function (n) { return n ? (n.lab || n.anim || "") : ""; };

  D.animTitle = function (id) {
    var d = window.Anims && Anims.defs[id];
    return d ? d.title : id;
  };

  D.qScore = function (key, q) {
    if (key === "math") return q.type === "multi" ? 6 : 5;
    return 3;
  };

  window.D = D;
})();
