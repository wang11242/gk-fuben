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

  function statItem(n, label) {
    return '<div class="stat"><b>' + n + "</b><span>" + label + "</span></div>";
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
    var nickname = (Store.profile && Store.profile().name) || "";
    var totalNodes = 0, totalQs = 0, totalAnims = 0;
    D.KEYS.forEach(function (k) {
      var d = D.subject(k);
      doneNodes += Store.nodeCount(k);
      mastered += Store.srsMastered(k, d.cards || []);
      cardTotal += (d.cards || []).length;
      totalNodes += (d.nodes || []).length;
      totalQs += (d.questions || []).length;
      if (window.Anims) totalAnims += Anims.list(k).length;
    });
    var studyMin = Math.floor((g.studySec || 0) / 60);
    var studyTxt = studyMin >= 60 ? Math.floor(studyMin / 60) + " 小时 " + (studyMin % 60) + " 分" : studyMin + " 分钟";

    var tasks = plan.tasks.map(function (t) {
      return '<div class="task' + (t.done ? " done" : "") + '" data-id="' + t.id + '">' +
        '<button class="check" data-a="toggle" aria-label="完成"></button>' +
        '<span class="tag-sub" style="--c:' + U.subjectColor(t.subject) + '">' + U.subjectName(t.subject) + "</span>" +
        '<span class="task-text">' + U.esc(t.text) + "</span>" +
        '<span class="muted small">' + t.minutes + " 分钟</span>" +
        '<button class="x" data-a="del" aria-label="删除">×</button></div>';
    }).join("");

    var features = [
      { href: "#/s/math", ico: "🗺️", t: "知识星图", d: "按章节分环的 3D 知识地图，点发光的球看考点、易错坑和高考考法。", go: "进数学看看 →" },
      { href: "#/s/math?tab=micro", ico: "🎬", t: "3D 微课", d: "可拖拽、可调参数的动画讲解，把抽象概念看明白。", go: "看微课 →" },
      { href: "#/s/math?tab=practice", ico: "✍️", t: "刷题与错题本", d: "限时训练、对答案、自动收错题，同考点还能举一反三。", go: "去刷题 →" },
      { href: "#/feedback", ico: "💬", t: "意见箱", d: "用着不顺手、发现错题，都可以告诉我们，每条都会认真看。", go: "提意见 →" }
    ];

    el.innerHTML =
      '<div class="hero platform-hero">' +
        '<div class="hero-main">' +
          '<div class="hero-kicker">🎓 免费开放学习平台 · 无需注册 · 六科全科</div>' +
          "<h1>启明学习平台</h1>" +
          '<p class="hero-sub">六科在线学习工作台 · 知识星图 · 3D 微课 · 刷题 · 错题本 · 成长打卡</p>' +
          '<form class="search" id="home-search"><input class="field" placeholder="搜考点、题目、公式、答题模板、易错点…"><button class="btn primary" type="submit">搜索</button></form>' +
          '<div class="hero-tags">' +
            '<a class="btn primary" href="#/s/math">开始学习 →</a>' +
            '<a class="btn" href="#/daily">今日一练</a>' +
            '<a class="btn" href="#/feedback">提意见 / 反馈</a>' +
            '<button class="btn" id="scroll-my-desk">今日任务</button>' +
            '<a href="#/s/history">历史时间隧道</a><a href="#/s/math?tab=micro">数学微课</a>' +
          "</div>" +
        "</div>" +
        '<div class="hero-count"><div class="count-num">' + days + '</div><div class="count-label">天后高考</div>' +
          '<div class="count-sub">' + U.esc(C.exam.targetNote) + "</div></div>" +
      "</div>" +

      '<div class="platform-stats">' +
        statItem("6", "科全科") +
        statItem(totalNodes, "个考点") +
        statItem(totalAnims, "节 3D 微课") +
        statItem(totalQs, "道练习") +
        statItem(cardTotal, "张记忆卡") +
      "</div>" +

      '<div class="features">' + features.map(function (f) {
        return '<a class="feature" href="' + f.href + '"><span class="feature-ico">' + f.ico + "</span>" +
          "<h3>" + f.t + "</h3><p>" + f.d + '</p><span class="feature-go">' + f.go + "</span></a>";
      }).join("") + "</div>" +

      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>六科总览</h3><span class="badge">点进去就是这一科的全部内容</span></div>' +
        '<div class="grid grid-3">' + D.KEYS.map(subjCard).join("") + "</div></div>" +

      '<div class="card start-guide"><div class="card-head"><h3>新同学从这里开始</h3><span class="badge">三步上手</span></div>' +
        '<div class="start-steps">' +
          '<div class="start-step"><span class="n">1</span><div><b>选一科，开地图</b><span>进任意一科，先看 3D 知识星图：一圈就是一个章节。</span></div></div>' +
          '<div class="start-step"><span class="n">2</span><div><b>看微课，弄懂一个点</b><span>拖滑块、点球、看动画，把抽象概念看明白。</span></div></div>' +
          '<div class="start-step"><span class="n">3</span><div><b>做几题，收错题</b><span>限时练习、对答案，错题自动进错题本，再练同考点。</span></div></div>' +
        "</div></div>" +

      '<div class="section-head" id="my-desk"><h2>我的学习台</h2><span class="badge">学习记录保存在本机浏览器，换设备不同步</span></div>' +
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
            '<div class="growth-meta">👤 ' + (nickname ? "同学：" + U.esc(nickname) : "未登录（点右上角「👤 登录」填昵称）") + "</div>" +
            '<div class="growth-meta">经验 ' + g.xp + (g.nextNeed ? ' · 距「' + g.nextTitle + '」还差 ' + g.nextNeed : "") + "</div>" +
            '<div class="growth-meta">学习时长 ' + studyTxt + " · 连续学习 " + g.streak + " 天 · 掌握考点 " + doneNodes + " · 熟记卡片 " + mastered + "/" + cardTotal + "</div></div>" +
          '<div class="card pomo"><div class="card-head"><h3>番茄钟</h3><span class="badge" id="pomo-phase">专注</span></div>' +
            '<div class="pomo-clock" id="pomo-clock">25:00</div>' +
            '<div class="row"><button class="btn primary small" id="pomo-go">开始</button><button class="btn small" id="pomo-reset">重置</button>' +
            '<button class="btn ghost small" id="pomo-rest">休息一下</button></div>' +
            '<div class="muted small" style="margin-top:8px">今天已完成 <b id="pomo-count">' + Store.pomoGet(today) + "</b> 个番茄</div></div>" +
          '<div class="card"><div class="card-head"><h3>今日一句</h3></div><p class="quote">' + U.esc(quote) + "</p></div>" +
        "</div>" +
      "</div>" +

      (weak.length ? '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>先补这些</h3><span class="badge bad">错题集中的考点</span></div><div class="weak">' + weak.join("") + "</div></div>" : "") +

      '<div class="card platform-cta"><div class="cta-text"><h3>觉得哪里不好用？告诉我们</h3>' +
        "<p>用着不顺手、发现错题、想加功能，都可以在意见箱里说——站长会认真看每一条。</p></div>" +
        '<a class="btn primary" href="#/feedback">去意见箱 →</a></div>' +

      '<div class="card"><div class="card-head"><h3>报名与学籍</h3><span class="badge bad">要紧</span></div>' +
        "<p>" + U.esc(C.exam.registrationTip) + "</p></div>";

    // 搜索
    U.$("#home-search", el).addEventListener("submit", function (e) {
      e.preventDefault();
      var q = U.$("#home-search input", el).value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });

    // 今日任务跳转
    var smd = U.$("#scroll-my-desk", el);
    if (smd) smd.addEventListener("click", function () {
      var md = U.$("#my-desk", el);
      if (md) md.scrollIntoView({ behavior: "smooth", block: "start" });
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
