(function () {
  var Views = window.Views = window.Views || {};
  var C = window.GK_COMMON;

  function subjCard(k) {
    var p = Store.subjectProgress(k);
    var anims = window.Anims ? Anims.list(k).length : 0;
    var d = D.subject(k);
    return '<div class="subj" style="--c:' + U.subjectColor(k) + '">' +
      '<a class="subj-top" href="#/s/' + k + '"><span class="subj-name">' + U.subjectName(k) + "</span>" +
      '<span class="subj-pct">' + p.pct + "%</span></a>" +
      '<div class="progress"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="subj-meta">考点 ' + p.nodes + "/" + p.nodesTotal + " · 卡片 " + p.cards + "/" + p.cardsTotal +
      " · 题 " + d.questions.length + " · 微课 " + anims + " 节</div>" +
      '<div class="subj-links"><a href="#/s/' + k + '">考点</a><a href="#/s/' + k + '?tab=micro">微课</a>' +
      '<a href="#/s/' + k + '?tab=practice">刷题</a><a href="#/mistakes?subject=' + k + '">错题</a></div></div>';
  }

  function weakList() {
    var out = [];
    D.KEYS.forEach(function (k) {
      var d = D.subject(k);
      var w = Store.weakNodes(k, d.questions);
      Object.keys(w).sort(function (a, b) { return w[b] - w[a]; }).slice(0, 2).forEach(function (id) {
        var n = D.node(k, id);
        if (n) out.push('<a class="weak-item" href="#/s/' + k + "?node=" + id + '"><span class="tag-sub" style="--c:' + U.subjectColor(k) + '">' +
          U.subjectName(k) + "</span>" + U.esc(n.title) + '<span class="muted small">错 ' + w[id] + " 次</span></a>");
      });
    });
    return out;
  }

  Views.home = function (el) {
    var today = U.todayKey();
    var plan = Store.plan(today);
    var mode = C.plan.modes[plan.mode];
    var quote = C.quotes[U.dayOfYear(new Date()) % C.quotes.length];
    var ms = window.App ? App.msToExam() : 0;
    var days = Math.max(0, Math.floor(ms / 86400000));
    var weak = weakList();
    var g = Store.stats(), doneNodes = 0, mastered = 0, cardTotal = 0;
    D.KEYS.forEach(function (k) {
      var d = D.subject(k);
      doneNodes += Store.nodeCount(k);
      mastered += Store.srsMastered(k, d.cards || []);
      cardTotal += (d.cards || []).length;
    });

    var tasks = plan.tasks.map(function (t) {
      return '<div class="task' + (t.done ? " done" : "") + '" data-id="' + t.id + '">' +
        '<button class="check" data-a="toggle" aria-label="完成"></button>' +
        '<span class="tag-sub" style="--c:' + U.subjectColor(t.subject) + '">' + U.subjectName(t.subject) + "</span>" +
        '<span class="task-text">' + U.esc(t.text) + "</span>" +
        '<span class="muted small">' + t.minutes + " 分钟</span>" +
        '<button class="x" data-a="del" aria-label="删除">×</button></div>';
    }).join("");

    el.innerHTML =
      '<div class="hero">' +
        '<div class="hero-main">' +
          "<h1>今天想学点什么？</h1>" +
          '<form class="search" id="home-search"><input class="field" placeholder="搜考点、题目、公式、答题模板、易错点…"><button class="btn primary" type="submit">搜索</button></form>' +
          '<div class="hero-tags"><a class="btn small primary" href="#/daily">今日一练（六科各一题）</a>' +
          '<a href="#/s/math?tab=micro">数学微课</a><a href="#/s/english?tab=micro">英语时态</a>' +
          '<a href="#/s/chinese?tab=micro">作文审题</a><a href="#/s/history">历史时间隧道</a><a href="#/s/geo?tab=micro">地球运动</a></div>' +
        "</div>" +
        '<div class="hero-count"><div class="count-num">' + days + '</div><div class="count-label">天后高考</div>' +
          '<div class="count-sub">' + U.esc(C.exam.targetNote) + "</div></div>" +
      "</div>" +

      '<div class="grid grid-side" style="margin-bottom:16px">' +
        '<div class="card"><div class="card-head"><h3>今日任务</h3>' +
          '<div class="chips"><span class="chip' + (plan.mode === "rest" ? " on" : "") + '" data-mode="rest">休养模式</span>' +
          '<span class="chip' + (plan.mode === "sprint" ? " on" : "") + '" data-mode="sprint">冲刺模式</span></div></div>' +
          '<p class="muted small">' + U.esc(mode.desc) + "</p>" +
          '<div id="tasks">' + tasks + "</div>" +
          '<div class="add-row"><select id="t-sub" class="field small">' +
            D.KEYS.map(function (k) { return '<option value="' + k + '">' + U.subjectName(k) + "</option>"; }).join("") +
            '<option value="review">复盘</option></select>' +
            '<input id="t-text" class="field" placeholder="自己加一条任务"><input id="t-min" class="field small" type="number" value="25" min="5" max="180">' +
            '<button class="btn small" id="t-add">添加</button></div>' +
        "</div>" +
        '<div class="col">' +
          '<div class="card"><div class="card-head"><h3>我的成长</h3><span class="badge accent">Lv.' + g.level + " · " + g.title + "</span></div>" +
            '<div class="growth-bar"><i style="width:' + g.pct + '%"></i></div>' +
            '<div class="growth-meta">经验 ' + g.xp + (g.nextNeed ? ' · 距「' + g.nextTitle + '」还差 ' + g.nextNeed : "") + "</div>" +
            '<div class="growth-meta">连续学习 ' + g.streak + " 天 · 掌握考点 " + doneNodes + " · 熟记卡片 " + mastered + "/" + cardTotal + "</div></div>" +
          '<div class="card pomo"><div class="card-head"><h3>番茄钟</h3><span class="badge" id="pomo-phase">专注</span></div>' +
            '<div class="pomo-clock" id="pomo-clock">25:00</div>' +
            '<div class="row"><button class="btn primary small" id="pomo-go">开始</button><button class="btn small" id="pomo-reset">重置</button>' +
            '<button class="btn ghost small" id="pomo-rest">休息一下</button></div>' +
            '<div class="muted small" style="margin-top:8px">今天已完成 <b id="pomo-count">' + Store.pomoGet(today) + "</b> 个番茄</div></div>" +
          '<div class="card"><div class="card-head"><h3>今日一句</h3></div><p class="quote">' + U.esc(quote) + "</p></div>" +
        "</div>" +
      "</div>" +

      (weak.length ? '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>先补这些</h3><span class="badge bad">错题集中的考点</span></div><div class="weak">' + weak.join("") + "</div></div>" : "") +

      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>六科</h3><span class="badge">点进去就是这一科的全部内容</span></div>' +
        '<div class="grid grid-3">' + D.KEYS.map(subjCard).join("") + "</div></div>" +

      '<div class="card"><div class="card-head"><h3>报名与学籍</h3><span class="badge bad">要紧</span></div>' +
        "<p>" + U.esc(C.exam.registrationTip) + "</p></div>";

    // 搜索
    U.$("#home-search", el).addEventListener("submit", function (e) {
      e.preventDefault();
      var q = U.$("#home-search input", el).value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });

    // 模式切换
    U.$$(".chip[data-mode]", el).forEach(function (c) {
      c.addEventListener("click", function () {
        Store.setPlanMode(today, c.getAttribute("data-mode"));
        Views.home(el);
      });
    });

    // 任务
    U.$("#tasks", el).addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-a]") : null;
      if (!b) return;
      var row = b.closest(".task"), id = row.getAttribute("data-id");
      if (b.getAttribute("data-a") === "toggle") Store.toggleTask(today, id);
      else Store.removeTask(today, id);
      Views.home(el);
    });
    U.$("#t-add", el).addEventListener("click", function () {
      var text = U.$("#t-text", el).value.trim();
      if (!text) { U.toast("先写点任务内容", "warn"); return; }
      Store.addTask(today, U.$("#t-sub", el).value, text, parseInt(U.$("#t-min", el).value, 10) || 25);
      Views.home(el);
    });

    // 番茄钟
    if (window.Pomo) {
      Pomo.paint();
      U.$("#pomo-go", el).addEventListener("click", function () { Pomo.toggle(); });
      U.$("#pomo-reset", el).addEventListener("click", function () { Pomo.reset(); });
      U.$("#pomo-rest", el).addEventListener("click", function () { Pomo.rest(); });
    }

    return null;
  };
})();
