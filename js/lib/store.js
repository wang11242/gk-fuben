(function () {
  var KEY = "gk_workbench_v1";

  var defaults = {
    settings: { planMode: "rest", pomodoro: { work: 25, rest: 5 }, autoRotate: true },
    plans: {},        // { '2026-12-19': { mode:'rest', tasks:[{id,subject,text,minutes,done}] } }
    nodes: {},        // { 'history:qin': true }
    srs: {},          // { cardId: { level:0, next: timestamp } }
    quizzes: {},      // { 'history': { best: 42, last: 36, total: 48, done: 16 } }
    mistakes: [],     // [{id, subject, qid, stem, options, ans, mine, explain, humor, at}]
    pomo: {},         // { '2026-12-19': 3 }
    visited: {},
    qstat: {},        // { qid: { right: n, wrong: n, at: ts } }
    anims: {},        // { animId: true }  看过的微课
    answers: {},      // { qid: { text, score, at } }  真题主观题的打字作答
    progress: { xp: 0, streak: 0, lastStudy: "", studySec: 0 },   // 成长系统：经验、连续学习天数、最近学习日、累计学习秒数
    profile: { name: "", uid: "", joinedAt: 0, seen: false },    // 昵称登录：昵称、匿名 uid、加入时间、是否看过欢迎弹窗
    feedback: []      // 意见收集箱：本机提交的意见 [{id, cat, content, name, contact, at}]
  };

  var data = null;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      data = raw ? JSON.parse(raw) : {};
    } catch (e) { data = {}; }
    for (var k in defaults) {
      if (data[k] === undefined) data[k] = JSON.parse(JSON.stringify(defaults[k]));
    }
    if (!data.settings) data.settings = JSON.parse(JSON.stringify(defaults.settings));
    if (!data.settings.pomodoro) data.settings.pomodoro = { work: 25, rest: 5 };
    return data;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  load();

  // ---- 成长系统：经验 / 等级 / 连续学习 ----
  var XP_TITLES = [
    [0, "青铜学徒"], [80, "白银学者"], [200, "黄金考生"], [400, "铂金选手"],
    [700, "钻石选手"], [1100, "冲刺大师"], [1600, "高考王者"]
  ];
  function xpLevel(xp) {
    var lvl = 0;
    for (var i = 0; i < XP_TITLES.length; i++) if (xp >= XP_TITLES[i][0]) lvl = i;
    return lvl;
  }

  // 休养模式每天轮换四科，一周内六科都能轮到
  function tasksFor(mode, dateKey) {
    var all = window.GK_COMMON.plan.modes[mode].tasks;
    if (mode !== "rest" || all.length <= 4) return all;
    var p = dateKey.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var start = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) % all.length;
    var out = [];
    for (var i = 0; i < 4; i++) out.push(all[(start + i) % all.length]);
    return out;
  }

  function makePlan(mode, dateKey) {
    return {
      mode: mode,
      tasks: tasksFor(mode, dateKey).map(function (t, i) {
        return { id: "t" + i + "_" + Date.now(), subject: t.subject, text: t.text, minutes: t.minutes, done: false };
      })
    };
  }

  var S = {
    raw: function () { return data; },
    save: save,

    setting: function (name, val) {
      if (arguments.length === 1) return data.settings[name];
      data.settings[name] = val; save();
    },

    plan: function (dateKey) {
      var p = data.plans[dateKey];
      if (p) return p;
      p = makePlan(data.settings.planMode || "rest", dateKey);
      data.plans[dateKey] = p;
      save();
      return p;
    },

    setPlanMode: function (dateKey, mode) {
      data.plans[dateKey] = makePlan(mode, dateKey);
      data.settings.planMode = mode;
      save();
    },

    toggleTask: function (dateKey, id) {
      var p = S.plan(dateKey);
      p.tasks.forEach(function (t) { if (t.id === id) { t.done = !t.done; if (t.done) S.addXp(5); } });
      save();
    },

    addTask: function (dateKey, subject, text, minutes) {
      var p = S.plan(dateKey);
      p.tasks.push({ id: "c" + Date.now(), subject: subject || "review", text: text, minutes: minutes || 25, done: false });
      save();
    },

    removeTask: function (dateKey, id) {
      var p = S.plan(dateKey);
      p.tasks = p.tasks.filter(function (t) { return t.id !== id; });
      save();
    },

    nodeDone: function (subject, nodeId) { return !!data.nodes[subject + ":" + nodeId]; },
    toggleNode: function (subject, nodeId) {
      var k = subject + ":" + nodeId, nowDone;
      if (data.nodes[k]) { delete data.nodes[k]; nowDone = false; }
      else { data.nodes[k] = true; nowDone = true; S.addXp(10); }
      save();
      return nowDone;
    },
    nodeCount: function (subject) {
      var n = 0;
      for (var k in data.nodes) { if (k.indexOf(subject + ":") === 0) n++; }
      return n;
    },

    srsGet: function (cardId) { return data.srs[cardId] || { level: -1, next: 0 }; },
    srsGrade: function (cardId, good) {
      var cur = data.srs[cardId] || { level: -1, next: 0 };
      var intervals = [0.5, 24, 48, 96, 168, 360]; // 小时
      var level = good ? Math.min(cur.level + 1, intervals.length - 1) : -1;
      var hours = good ? intervals[Math.max(0, level)] : 0.2;
      data.srs[cardId] = { level: level, next: Date.now() + hours * 3600000 };
      if (good) S.addXp(2);
      save();
      return data.srs[cardId];
    },
    srsDue: function (cardId) {
      var c = data.srs[cardId];
      return !c || !c.next || c.next <= Date.now();
    },
    srsMastered: function (subject, cards) {
      var n = 0;
      cards.forEach(function (c) {
        var s = data.srs[c.id];
        if (s && s.level >= 3) n++;
      });
      return n;
    },

    quizSave: function (subject, score, total, count) {
      var q = data.quizzes[subject] || { best: 0, last: 0, total: total, done: 0 };
      q.last = score;
      q.total = total;
      q.done = (q.done || 0) + count;
      if (score > (q.best || 0)) q.best = score;
      data.quizzes[subject] = q;
      save();
      return q;
    },
    quizGet: function (subject) { return data.quizzes[subject]; },

    addMistake: function (item) {
      var exists = data.mistakes.some(function (m) { return m.qid === item.qid; });
      if (exists) {
        data.mistakes.forEach(function (m) {
          if (m.qid === item.qid) { m.mine = item.mine; m.at = Date.now(); m.times = (m.times || 1) + 1; }
        });
      } else {
        item.at = Date.now();
        item.times = 1;
        data.mistakes.unshift(item);
      }
      if (data.mistakes.length > 300) data.mistakes.length = 300;
      save();
    },
    removeMistake: function (qid) {
      data.mistakes = data.mistakes.filter(function (m) { return m.qid !== qid; });
      save();
    },
    mistakes: function (subject) {
      return subject ? data.mistakes.filter(function (m) { return m.subject === subject; }) : data.mistakes.slice();
    },

    qSet: function (qid, ok) {
      var s = data.qstat[qid] || { right: 0, wrong: 0 };
      if (ok) { s.right++; S.addXp(5); } else s.wrong++;
      s.at = Date.now();
      data.qstat[qid] = s;
      save();
      return s;
    },
    qGet: function (qid) { return data.qstat[qid] || null; },

    answerSave: function (qid, text, score) {
      var a = data.answers[qid] || {};
      a.text = text;
      if (score != null) a.score = score;
      a.at = Date.now();
      data.answers[qid] = a;
      save();
      return a;
    },
    answerGet: function (qid) { return data.answers[qid] || { text: "", score: null }; },
    answers: function (prefix) {
      var out = {};
      Object.keys(data.answers).forEach(function (k) {
        if (!prefix || k.indexOf(prefix) === 0) out[k] = data.answers[k];
      });
      return out;
    },

    animDone: function (id) {
      if (data.anims[id]) return true;
      data.anims[id] = true; save();
      return false;
    },
    animSeen: function (id) { return !!data.anims[id]; },

    weakNodes: function (subject, questions) {
      var m = {};
      (questions || []).forEach(function (q) {
        var s = data.qstat[q.id];
        if (s && s.wrong > s.right && q.node) m[q.node] = (m[q.node] || 0) + (s.wrong - s.right);
      });
      return m;
    },

    pomoAdd: function (dateKey) {
      data.pomo[dateKey] = (data.pomo[dateKey] || 0) + 1;
      S.addXp(10);
      save();
    },
    pomoGet: function (dateKey) { return data.pomo[dateKey] || 0; },

    visited: function (key) {
      if (data.visited[key]) return true;
      data.visited[key] = true; save();
      return false;
    },

    // 每天首次活动时推进连续学习天数
    touch: function () {
      var d = U.todayKey(), p = data.progress;
      if (p.lastStudy === d) return S.stats();
      var y = U.todayKey(new Date(Date.now() - 86400000));
      p.streak = (p.lastStudy === y) ? (p.streak || 0) + 1 : 1;
      p.lastStudy = d;
      save();
      return S.stats();
    },

    // 加经验，升级时弹提示
    addXp: function (n, quiet) {
      var p = data.progress, before = xpLevel(p.xp || 0);
      p.xp = (p.xp || 0) + Math.max(0, Math.round(n || 0));
      S.touch();
      var out = S.stats();
      if (xpLevel(p.xp) > before && !quiet) {
        U.toast("升级啦！" + out.title + " · 连续学习 " + out.streak + " 天", "ok");
      }
      return out;
    },

    // 累计学习时长（秒）：页面可见时由 app.js 定时累加
    addStudySec: function (n) {
      var p = data.progress;
      p.studySec = (p.studySec || 0) + Math.max(0, Math.round(n || 0));
      S.touch();
      save();
    },

    // 昵称登录（本地）
    profile: function () { return data.profile; },
    setProfile: function (name) {
      var p = data.profile;
      p.name = String(name || "").trim().slice(0, 20);
      p.seen = true;
      if (p.name) {
        if (!p.uid) p.uid = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        if (!p.joinedAt) p.joinedAt = Date.now();
      }
      save();
      return p;
    },
    markLoginSeen: function () { data.profile.seen = true; save(); },

    stats: function () {
      var p = data.progress, xp = p.xp || 0, lvl = xpLevel(xp);
      var lo = XP_TITLES[lvl][0], hi = (lvl + 1 < XP_TITLES.length) ? XP_TITLES[lvl + 1][0] : null;
      var need = hi ? hi - lo : 0, xpIn = xp - lo;
      return {
        xp: xp, level: lvl + 1, title: XP_TITLES[lvl][1],
        xpIn: xpIn, xpNeed: need,
        pct: hi ? Math.min(100, Math.round(xpIn / need * 100)) : 100,
        streak: p.streak || 0,
        studySec: p.studySec || 0,
        nextTitle: (lvl + 1 < XP_TITLES.length) ? XP_TITLES[lvl + 1][1] : null,
        nextNeed: hi ? hi - xp : 0
      };
    },

    // ---- 意见收集箱 ----
    addFeedback: function (item) {
      item.id = "fb" + Date.now();
      item.at = Date.now();
      data.feedback.unshift(item);
      if (data.feedback.length > 500) data.feedback.length = 500;
      save();
      return item;
    },
    feedback: function () { return data.feedback.slice(); },
    delFeedback: function (id) {
      data.feedback = data.feedback.filter(function (f) { return f.id !== id; });
      save();
    },

    subjectProgress: function (subject) {
      var d = window.GK_DATA && window.GK_DATA[subject];
      if (!d) return { nodes: 0, nodesTotal: 0, cards: 0, cardsTotal: 0, quiz: null, pct: 0 };
      var nodesTotal = (d.nodes || []).length;
      var nodes = 0;
      (d.nodes || []).forEach(function (n) { if (data.nodes[subject + ":" + n.id]) nodes++; });
      var cardsTotal = (d.cards || []).length;
      var cards = S.srsMastered(subject, d.cards || []);
      var quiz = data.quizzes[subject] || null;
      var parts = [];
      if (nodesTotal) parts.push(nodes / nodesTotal);
      if (cardsTotal) parts.push(cards / cardsTotal);
      if (quiz && quiz.total) parts.push(quiz.best / quiz.total);
      var pct = parts.length ? Math.round(parts.reduce(function (a, b) { return a + b; }, 0) / parts.length * 100) : 0;
      return { nodes: nodes, nodesTotal: nodesTotal, cards: cards, cardsTotal: cardsTotal, quiz: quiz, pct: pct };
    }
  };

  window.Store = S;
})();
