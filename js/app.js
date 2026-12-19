(function () {
  var C = window.GK_COMMON;
  var NAV = [{ href: "#/home", name: "学习台" }]
    .concat(D.KEYS.map(function (k) { return { href: "#/s/" + k, name: U.subjectName(k), key: k }; }))
    .concat([{ href: "#/zhenti/history", name: "真题" }, { href: "#/dict", name: "字典" }, { href: "#/mistakes", name: "错题本" }, { href: "#/gaokao", name: "高考" }, { href: "#/feedback", name: "意见箱" }]);

  var cleanup = null, viewEl = null, firstRender = true;

  var App = window.App = {};
  App.msToExam = function () { return new Date(C.exam.targetDate).getTime() - Date.now(); };

  var Pomo = window.Pomo = {
    work: 25, rest: 5, left: 25 * 60, phase: "work", running: false, timer: null,
    toggle: function () { if (this.running) this.pause(); else this.start(); },
    start: function () {
      if (this.timer) return;
      this.running = true;
      var self = this;
      this.timer = setInterval(function () { self.tick(); }, 1000);
      this.paint();
    },
    pause: function () { clearInterval(this.timer); this.timer = null; this.running = false; this.paint(); },
    reset: function () { this.pause(); this.phase = "work"; this.left = this.work * 60; this.paint(); },
    rest: function () {
      this.pause(); this.phase = "rest"; this.left = this.rest * 60; this.paint();
      U.toast("休息 " + this.rest + " 分钟，起来走走", "ok");
    },
    tick: function () {
      this.left--;
      if (this.left <= 0) {
        if (this.phase === "work") {
          Store.pomoAdd(U.todayKey());
          if (window.GKTrack) { try { GKTrack("学习", "完成番茄", "专注 " + this.work + " 分钟", 1); } catch (e) {} }
          U.toast("一个番茄完成，休息一下", "ok");
          this.phase = "rest"; this.left = this.rest * 60;
        } else {
          U.toast("休息结束，继续", "ok");
          this.phase = "work"; this.left = this.work * 60;
        }
      }
      this.paint();
    },
    paint: function () {
      var t = U.fmtClock(this.left);
      U.$$(".pomo-clock").forEach(function (e) { e.textContent = t; });
      var pill = U.$("#pill-pomo");
      if (pill) pill.textContent = (this.phase === "work" ? "番茄 " : "休息 ") + t;
      var go = U.$("#pomo-go");
      if (go) go.textContent = this.running ? "暂停" : "开始";
      var ph = U.$("#pomo-phase");
      if (ph) ph.textContent = this.phase === "work" ? "专注" : "休息";
      var cnt = U.$("#pomo-count");
      if (cnt) cnt.textContent = Store.pomoGet(U.todayKey());
    }
  };

  var SAYS = [
    "背完这个考点，就奖励自己休息一下，你值得。",
    "甘肃卷爱考本地素材：麦积山、甘味、临洮，都眼熟了吗？",
    "做题卡住别硬刚，先画个图，答案自己会说话。",
    "错题是提款机，不是耻辱柱。",
    "今天多会一个考点，明天就少慌一分。",
    "历史小论文：先把观点摆正，再谈文采。",
    "政治题最阴的是「对但材料没体现」，小心别踩。",
    "地理题先看图名、图例、坐标轴，读完图就赢一半。",
    "番茄钟响了就起来走走，脑子也要喘口气。",
    "休学不丢人，你只是换条跑道热身。",
    "语文默写是白送的分，别让错别字偷走它。",
    "数学大题写不出结果，步骤写全也能捡分。",
    "英语阅读的答案都在原文里，只是换了说法。",
    "累了就翻翻记忆卡，眼熟也是一种进步。",
    "别跟别人比进度，跟昨天的自己比就行。",
    "状态差的日子，做点机械的活也算数。"
  ];
  var Mascot = window.Mascot = {
    _t: null,
    say: function (text) {
      var b = U.$("#mascot-bubble");
      if (!b) return;
      b.textContent = text || SAYS[Math.floor(Math.random() * SAYS.length)];
      b.classList.add("show");
      clearTimeout(this._t);
      this._t = setTimeout(function () { b.classList.remove("show"); }, 4600);
    },
    init: function () {
      var m = U.$("#mascot");
      if (!m) return;
      var self = this;
      m.addEventListener("click", function () { self.say(); });
      setTimeout(function () { self.say("你好呀，我是阿陇，陪你一起学。点我一下，我给你加油。"); }, 1300);
      setInterval(function () { if (!document.hidden) self.say(); }, 55000);
    }
  };

  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "") || "home";
    var qi = h.indexOf("?"), path = qi >= 0 ? h.slice(0, qi) : h, qs = qi >= 0 ? h.slice(qi + 1) : "";
    var query = {};
    qs.split("&").forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf("=");
      var k = i < 0 ? kv : kv.slice(0, i);
      query[decodeURIComponent(k)] = i < 0 ? "" : decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " "));
    });
    return { parts: path.split("/"), query: query };
  }

  function render() {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    U.stopSpeak();
    var r = parseHash(), p = r.parts, q = r.query, res = null;
    viewEl.innerHTML = "";
    if (p[0] === "s" && D.KEYS.indexOf(p[1]) >= 0) res = Views.subject(viewEl, p[1], q);
    else if (p[0] === "anim") res = Views.anim(viewEl, p[1]);
    else if (p[0] === "cards" && D.KEYS.indexOf(p[1]) >= 0) res = Views.cards(viewEl, p[1]);
    else if (p[0] === "practice" && D.KEYS.indexOf(p[1]) >= 0) res = Views.practice(viewEl, p[1]);
    else if (p[0] === "mistakes") res = Views.mistakes(viewEl, q);
    else if (p[0] === "gaokao") res = Views.gaokao(viewEl);
    else if (p[0] === "search") res = Views.search(viewEl, q);
    else if (p[0] === "daily") res = Views.daily(viewEl);
    else if (p[0] === "zhenti") res = Views.zhenti(viewEl, p[1] || "history");
    else if (p[0] === "dict") res = Views.dict(viewEl, q);
    else if (p[0] === "feedback") res = Views.feedback(viewEl, q);
    else if (p[0] === "admin") res = Views.admin(viewEl);
    else res = Views.home(viewEl);
    cleanup = typeof res === "function" ? res : null;

    var cur = location.hash || "#/home";
    U.$$("#nav a").forEach(function (a) {
      var href = a.getAttribute("href");
      a.classList.toggle("on", cur === href || (href !== "#/home" && cur.indexOf(href) === 0));
    });
    U.$$("#dock a").forEach(function (a) {
      var href = a.getAttribute("data-href");
      a.classList.toggle("on", cur === href || (href !== "#/home" && cur.indexOf(href) === 0));
    });
    Store.touch();
    paintLevel();
    paintUser();
    if (window.Term) { try { Term.hide(); Term.highlight(viewEl); } catch (e) {} }
    window.scrollTo(0, 0);
    // 单页应用路由切换时补记一次页面浏览（首次由统计脚本自动记录）
    if (!firstRender && window.GKPageview) { try { GKPageview(location.hash || "#/home"); } catch (e) {} }
    firstRender = false;
  }

  function paintCountdown() {
    var ms = App.msToExam();
    var d = Math.max(0, Math.floor(ms / 86400000));
    var el = U.$("#pill-countdown");
    if (el) el.textContent = "距高考 " + d + " 天";
  }

  function paintLevel() {
    var el = U.$("#pill-level");
    if (!el) return;
    var s = Store.stats();
    el.textContent = "Lv." + s.level + " " + s.title;
    el.title = "经验值 " + s.xp + " · 连续学习 " + s.streak + " 天" +
      (s.nextTitle ? " · 距「" + s.nextTitle + "」还差 " + s.nextNeed : "");
  }

  function paintUser() {
    var el = U.$("#pill-user");
    if (!el) return;
    var nm = (Store.profile && Store.profile().name) || "";
    el.textContent = nm ? "👤 " + nm : "👤 登录";
    el.title = nm ? "点击可以改昵称" : "点此填个昵称，开启学习档案";
  }

  function showLogin() {
    var old = U.$("#login-mask");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var nm = (Store.profile && Store.profile().name) || "";
    var mask = document.createElement("div");
    mask.id = "login-mask";
    mask.className = "login-mask";
    mask.innerHTML =
      '<div class="login-modal">' +
        '<div class="login-ico">🎓</div>' +
        "<h2>欢迎来到启明学习平台</h2>" +
        '<p class="muted">填个昵称，就有自己的学习档案啦（保存在本机浏览器）。</p>' +
        '<input id="login-name" class="field" maxlength="20" placeholder="你的昵称，例如：高二小王" value="' + U.esc(nm) + '">' +
        '<div class="row" style="margin-top:12px;justify-content:center;flex-wrap:wrap">' +
          '<button class="btn primary" id="login-ok">开始学习</button>' +
          '<button class="btn ghost" id="login-skip">先逛逛</button>' +
        "</div>" +
        '<p class="muted small" style="margin-top:10px">QQ/微信授权登录需要企业资质与备案，暂用昵称代替。</p>' +
      "</div>";
    document.body.appendChild(mask);
    var inp = U.$("#login-name", mask);
    if (inp) { setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60); }
    U.$("#login-ok", mask).addEventListener("click", function () {
      var n = (U.$("#login-name", mask).value || "").trim();
      if (!n) { U.toast("先填个昵称吧", "warn"); return; }
      Store.setProfile(n);
      if (mask.parentNode) mask.parentNode.removeChild(mask);
      paintUser();
      if (window.GKTrack) { try { GKTrack("用户", "登录", n, 1); } catch (e) {} }
      U.toast("欢迎，" + n + "！", "ok");
      render();
    });
    U.$("#login-skip", mask).addEventListener("click", function () {
      Store.markLoginSeen();
      if (mask.parentNode) mask.parentNode.removeChild(mask);
    });
    mask.addEventListener("click", function (e) {
      if (e.target === mask) { Store.markLoginSeen(); if (mask.parentNode) mask.parentNode.removeChild(mask); }
    });
    if (inp) inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { U.$("#login-ok", mask).click(); } });
  }

  function buildDock() {
    var dock = document.createElement("nav");
    dock.className = "dock";
    var items = [{ href: "#/home", char: "台", label: "学习台", color: "#90a4c4" }]
      .concat(D.KEYS.map(function (k) {
        return { href: "#/s/" + k, char: U.subjectName(k)[0], label: U.subjectName(k), color: U.subjectColor(k) };
      }))
      .concat([
        { href: "#/mistakes", char: "错", label: "错题本", color: "#e5484d" },
        { href: "#/dict", char: "典", label: "字典", color: "#8b5cf6" },
        { href: "#/feedback", char: "意", label: "意见箱", color: "#7c5cff" }
      ]);
    dock.innerHTML = items.map(function (it) {
      return '<a href="' + it.href + '" data-href="' + it.href + '" title="' + it.label + '" style="--c:' + it.color + '">' +
        '<span class="dock-char">' + it.char + '</span><span class="dock-name">' + it.label + "</span></a>";
    }).join("") + '<button class="dock-top" id="dock-top" title="回到顶部" aria-label="回到顶部">↑</button>';
    document.body.appendChild(dock);
    U.$("#dock-top", dock).addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  function init() {
    viewEl = U.$("#view");
    U.$("#nav").innerHTML = NAV.map(function (n) {
      return '<a href="' + n.href + '"' + (n.key ? ' style="--c:' + U.subjectColor(n.key) + '"' : "") + ">" + n.name + "</a>";
    }).join("");

    U.$("#pill-countdown").addEventListener("click", function () { location.hash = "#/gaokao"; });
    U.$("#pill-pomo").addEventListener("click", function () { Pomo.toggle(); });
    U.$("#btn-theme").addEventListener("click", function () {
      var next = U.getTheme() === "dark" ? "light" : "dark";
      U.setTheme(next);
      U.toast(next === "dark" ? "夜间模式" : "白天模式", "ok");
    });
    U.$("#btn-search").addEventListener("click", function () { location.hash = "#/search"; });
    U.$("#pill-user").addEventListener("click", function () { showLogin(); });

    U.setTheme(U.getTheme());
    paintCountdown();
    setInterval(paintCountdown, 60000);
    Pomo.paint();
    Mascot.init();
    buildDock();
    paintLevel();
    // 学习时长：页面可见时每 15 秒累加一次
    setInterval(function () {
      if (!document.hidden) { try { Store.addStudySec(15); } catch (e) {} }
    }, 15000);
    window.addEventListener("hashchange", render);
    render();
    if (!Store.profile().seen) setTimeout(showLogin, 700);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
