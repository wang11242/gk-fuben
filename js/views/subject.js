(function () {
  var Views = window.Views = window.Views || {};

  function lvClass(l) { return l === "重点" ? "key" : (l === "难点" ? "hard" : "trap"); }

  function renderPoints(body, key, sel) {
    var d = D.subject(key);
    if (!d.nodes.length) {
      body.innerHTML = '<div class="empty">这一科的内容还在准备中。</div>';
      return null;
    }
    var filter = "all", scene = null, mapOn = true, visible = [];

    body.innerHTML =
      '<div class="card tight" id="map-wrap"><div class="card-head"><h3>3D 知识地图</h3>' +
        '<span class="badge">' + (key === "history" ? "历史时间隧道" : "知识星图") + "</span>" +
        '<button class="btn ghost small" id="map-toggle">收起</button></div>' +
        '<div class="stage" id="map-stage"></div>' +
        '<div class="stage-hint">单指旋转 · 双指缩放 · 点发光的球看考点</div></div>' +
      '<div class="chips" id="filters">' +
        ["all", "重点", "难点", "易错", "todo"].map(function (f) {
          var name = f === "all" ? "全部" : (f === "todo" ? "未掌握" : f);
          return '<span class="chip' + (f === "all" ? " on" : "") + '" data-f="' + f + '">' + name + "</span>";
        }).join("") +
        '<span class="muted small" id="filter-count"></span></div>' +
      '<div class="grid grid-side-wide">' +
        '<div class="card tight"><div id="node-list"></div></div>' +
        '<div class="card" id="node-detail"></div>' +
      "</div>";

    function mountMap() {
      var stage = U.$("#map-stage", body);
      stage.innerHTML = "";
      var ui = document.createElement("div");
      ui.style.display = "none";
      var opts = { nodes: d.nodes, onSelect: function (n) { select(n.id, true); } };
      scene = key === "history" ? Labs.timeline.mount(stage, ui, opts) : Labs.galaxy.mount(stage, ui, opts);
    }

    function renderList() {
      var html = "", lastEra = null, count = 0;
      var pos = {}, eraTotal = {}, eraDone = {};
      d.nodes.forEach(function (n, i) {
        pos[n.id] = i + 1;
        var e = n.era || "其他";
        eraTotal[e] = (eraTotal[e] || 0) + 1;
        if (Store.nodeDone(key, n.id)) eraDone[e] = (eraDone[e] || 0) + 1;
      });
      visible = [];
      d.nodes.forEach(function (n) {
        var levels = D.levels(key, n.id), done = Store.nodeDone(key, n.id);
        if (filter === "todo" && done) return;
        if (["重点", "难点", "易错"].indexOf(filter) >= 0 && levels.indexOf(filter) < 0) return;
        count++; visible.push(n.id);
        var e = n.era || "其他";
        if (e !== lastEra) {
          var ec = n.color || U.subjectColor(key);
          html += '<div class="era" style="--c:' + ec + '"><span class="era-name">' + U.esc(e) + "</span>" +
            '<span class="era-prog">' + (eraDone[e] || 0) + "/" + eraTotal[e] + " 掌握</span></div>";
          lastEra = e;
        }
        var anim = D.anim(n);
        html += '<div class="node-item' + (n.id === sel ? " on" : "") + (done ? " done" : "") + '" data-id="' + U.esc(n.id) + '">' +
          '<span class="node-no">' + pos[n.id] + "</span>" +
          '<span class="dot" style="background:' + (n.color || U.subjectColor(key)) + '"></span>' +
          '<span class="node-title">' + U.esc(n.title) + "</span>" +
          levels.map(function (l) { return '<span class="lv lv-' + lvClass(l) + '">' + l + "</span>"; }).join("") +
          (anim ? '<span class="lv lv-anim">微课</span>' : "") + "</div>";
      });
      U.$("#node-list", body).innerHTML = html || '<div class="empty">没有符合条件的考点，换个筛选看看。</div>';
      U.$("#filter-count", body).textContent = "共 " + count + " 个考点";
    }

    function renderDetail() {
      var n = D.node(key, sel), box = U.$("#node-detail", body);
      if (!n) { box.innerHTML = '<div class="empty">在左边点一个考点。</div>'; return; }
      var focus = D.focusOf(key, n.id), anim = D.anim(n), qs = D.qsOf(key, n.id);
      var done = Store.nodeDone(key, n.id);
      var h = '<div class="detail-head"><h3>' + U.esc(n.title) + "</h3>" +
        '<span class="badge">' + U.esc(n.era || "") + "</span>" +
        (n.span ? '<span class="muted small">' + U.esc(n.span) + "</span>" : "") + "</div>";
      if (n.brief) h += '<p class="brief">' + U.esc(n.brief) + "</p>";
      if (n.humor) h += '<div class="note humor">' + U.esc(n.humor) + "</div>";
      if (focus.length) {
        h += '<div class="focus">' + focus.map(function (f) {
          return '<div class="focus-card"><div class="focus-top"><span class="lv lv-' + lvClass(f.level) + '">' + f.level + "</span><b>" + U.esc(f.title) + "</b></div>" +
            "<p><b>怎么考：</b>" + U.esc(f.why) + "</p>" +
            "<p><b>易错坑：</b>" + U.esc(f.trap) + "</p>" +
            "<p><b>怎么破：</b>" + U.esc(f.fix) + "</p></div>";
        }).join("") + "</div>";
      }
      h += "<h4>核心考点</h4><ul class=\"kp\">" + (n.keypoints || []).map(function (k) { return "<li>" + U.esc(k) + "</li>"; }).join("") + "</ul>";
      if (n.examTip) h += '<div class="note exam"><b>高考怎么考：</b>' + U.esc(n.examTip.replace(/^高考怎么考[：:]\s*/, "")) + "</div>";
      if (n.keywords && n.keywords.length) {
        h += '<div class="chips">' + n.keywords.map(function (k) { return '<span class="chip">' + U.esc(k) + "</span>"; }).join("") + "</div>";
      }
      h += '<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">' +
        '<button class="btn small" id="d-prev">‹ 上一个</button>' +
        '<button class="btn small" id="d-next">下一个 ›</button>' +
        '<button class="btn small" id="d-speak">朗读</button>' +
        (anim ? '<a class="btn small primary" href="#/anim/' + anim + '">看微课：' + U.esc(D.animTitle(anim)) + "</a>" : "") +
        '<button class="btn small' + (done ? " ghost" : "") + '" id="d-done">' + (done ? "已掌握（点此取消）" : "标记已掌握") + "</button></div>";
      h += '<div id="d-qs"></div>';
      box.innerHTML = h;

      if (qs.length) {
        var qb = U.$("#d-qs", box);
        qb.innerHTML = "<h4>配套练习（" + qs.length + " 题）</h4>";
        Q.list(qb, qs, { subject: key });
      }
      U.$("#d-speak", box).addEventListener("click", function () {
        U.speak(n.title + "。" + (n.brief || "") + "。" + (n.keypoints || []).join("。"));
      });
      U.$("#d-done", box).addEventListener("click", function () {
        Store.toggleNode(key, n.id);
        renderList(); renderDetail();
      });
      U.$("#d-prev", box).addEventListener("click", function () { step(-1); });
      U.$("#d-next", box).addEventListener("click", function () { step(1); });
      if (window.Term) { try { Term.highlight(box); } catch (e) {} }
    }

    function select(id, fromMap) {
      if (!id || id === sel) return;
      sel = id;
      renderList();
      renderDetail();
      if (!fromMap && scene && scene.select) scene.select(id);
      if (window.innerWidth <= 980) {
        var det = U.$("#node-detail", body);
        if (det) { try { det.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} }
      }
    }

    function step(d) {
      var ids = visible.length ? visible : d.nodes.map(function (n) { return n.id; });
      var i = ids.indexOf(sel);
      if (i < 0) i = 0;
      var nx = ids[(i + d + ids.length) % ids.length];
      select(nx, false);
    }

    U.$("#node-list", body).addEventListener("click", function (e) {
      var it = e.target.closest ? e.target.closest(".node-item") : null;
      if (it) select(it.getAttribute("data-id"), false);
    });
    U.$("#filters", body).addEventListener("click", function (e) {
      var c = e.target.closest ? e.target.closest(".chip[data-f]") : null;
      if (!c) return;
      filter = c.getAttribute("data-f");
      U.$$(".chip[data-f]", body).forEach(function (x) { x.classList.toggle("on", x === c); });
      renderList();
    });
    U.$("#map-toggle", body).addEventListener("click", function () {
      mapOn = !mapOn;
      this.textContent = mapOn ? "收起" : "展开";
      U.$("#map-stage", body).style.display = mapOn ? "" : "none";
      if (mapOn && !scene) mountMap();
      if (scene && scene.api && scene.api.resize) scene.api.resize();
    });

    mountMap();
    renderList();
    renderDetail();
    if (scene && scene.select) scene.select(sel);

    return function () {
      if (scene && scene.dispose) { try { scene.dispose(); } catch (e) {} }
    };
  }

  function renderMicro(body, key) {
    var list = window.Anims ? Anims.list(key) : [];
    if (!list.length) {
      body.innerHTML = '<div class="empty">这一科的微课还在做，先去考点里转转。</div>';
      return;
    }
    body.innerHTML = '<div class="grid grid-2">' + list.map(function (a) {
      return '<a class="anim-card" href="#/anim/' + a.id + '">' +
        '<div class="anim-top"><span class="badge' + (a.kind === "lab" ? " accent" : "") + '">' + (a.kind === "lab" ? "3D 实验室" : "动画微课") + "</span>" +
        (Store.animSeen(a.id) ? '<span class="badge">看过</span>' : "") + "</div>" +
        "<h3>" + U.esc(a.title) + "</h3><p>" + U.esc(a.brief || "") + "</p>" +
        '<div class="anim-foot">' + ((a.steps || []).length ? a.steps.length + " 步讲解" : "自由探索") +
        (a.params ? " · " + Object.keys(a.params).length + " 个滑块" : "") + "</div></a>";
    }).join("") + "</div>";
  }

  Views.subject = function (el, key, query) {
    var d = D.subject(key), tab = query.tab || "points";
    var sel = query.node || (d.nodes[0] && d.nodes[0].id);
    var m = d.meta;

    el.innerHTML =
      '<div class="page-head"><h2>' + U.subjectName(key) + "</h2>" +
      "<p>" + U.esc(m.structure || "") + (m.duration ? " · " + m.duration + " 分钟" : "") + (m.paper ? " · " + U.esc(m.paper) : "") + "</p>" +
      '<div class="tabs">' +
        '<a class="tab' + (tab === "points" ? " on" : "") + '" href="#/s/' + key + '">考点</a>' +
        '<a class="tab' + (tab === "micro" ? " on" : "") + '" href="#/s/' + key + '?tab=micro">微课</a>' +
        '<a class="tab' + (tab === "practice" ? " on" : "") + '" href="#/s/' + key + '?tab=practice">练习</a>' +
      "</div>" +
      '<div class="chips subj-switch" style="margin:10px 0 0">' +
        D.KEYS.map(function (k) {
          return '<a class="chip' + (k === key ? " on" : "") + '" href="#/s/' + k + '" style="--c:' + U.subjectColor(k) + '">' + U.subjectName(k) + "</a>";
        }).join("") +
      "</div></div>" +
      '<div id="sub-body"></div>';

    var body = U.$("#sub-body", el);
    if (tab === "micro") { renderMicro(body, key); return null; }
    if (tab === "practice") return Views.practice(body, key);
    return renderPoints(body, key, sel);
  };

  Views.anim = function (el, id) {
    var def = window.Anims && Anims.defs[id];
    if (!def) { el.innerHTML = '<div class="empty">没有这个微课。</div>'; return null; }
    var key = def.subject;
    var rel = D.subject(key).nodes.filter(function (n) { return D.anim(n) === id; });
    el.innerHTML =
      '<div class="page-head"><a class="back" href="#/s/' + key + '?tab=micro">← 返回' + U.subjectName(key) + "微课</a></div>" +
      '<div class="card tight"><div id="player"></div></div>' +
      (rel.length ? '<div class="card" style="margin-top:16px"><div class="card-head"><h3>这节课对应的考点</h3></div><div class="weak">' +
        rel.map(function (n) {
          return '<a class="weak-item" href="#/s/' + key + "?node=" + n.id + '"><span class="tag-sub" style="--c:' + U.subjectColor(key) + '">' +
            U.subjectName(key) + "</span>" + U.esc(n.title) + "</a>";
        }).join("") + "</div></div>" : "");

    var h = Anims.mount(U.$("#player", el), id);
    Store.animDone(id);
    return function () { if (h && h.dispose) h.dispose(); };
  };
})();
