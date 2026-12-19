(function () {
  var Q = window.Q = {};

  // 判分时的随机趣味反馈
  var CHEER = {
    right: [
      "漂亮！这题你拿捏得死死的。",
      "对了！出题人想坑你，没坑成。",
      "满分！这感觉比刷短视频还爽吧？",
      "答对了，阿陇给你鼓个掌。",
      "不错不错，今天的手感在线。",
      "这一分，稳了。"
    ],
    part: [
      "多选拿部分分，是懂取舍的聪明人。",
      "少选不亏，比全错强太多了。",
      "稳中求进，这很高考。"
    ],
    wrong: [
      "这坑甘肃卷爱挖，今天掉进去，考场上就绕开了。",
      "错题不是丢分，是提款机，收好了。",
      "别慌，错一次记一次，比蒙对十次都值。",
      "这题有点阴，错了不冤，看解析拿回它。",
      "阿陇说：这题它也不会，但你现在会了。"
    ]
  };
  Q.cheer = function (state) {
    var a = CHEER[state === "right" ? "right" : (state === "part" ? "part" : "wrong")];
    return a[Math.floor(Math.random() * a.length)];
  };

  Q.type = function (q) { return q.type === "multi" ? "multi" : (q.type === "fill" ? "fill" : "single"); };

  function num(s) {
    var m = /^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/.exec(s);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    var v = parseFloat(s);
    return isNaN(v) ? null : v;
  }

  // 判分：{ score, state: right | part | wrong | blank }
  Q.judge = function (q, picked, full) {
    var t = Q.type(q), mine = String(picked == null ? "" : picked).trim().toUpperCase();
    if (!mine) return { score: 0, state: "blank" };
    if (t === "fill") {
      var a = String(q.ans).trim().toUpperCase();
      var ok = mine === a;
      if (!ok) {
        var na = num(a), nm = num(mine);
        ok = na !== null && nm !== null && Math.abs(na - nm) < 1e-6;
      }
      return ok ? { score: full, state: "right" } : { score: 0, state: "wrong" };
    }
    if (t === "multi") {
      var want = q.ans.toUpperCase().split("").sort().join("");
      var set = mine.split("").sort().join("");
      if (set === want) return { score: full, state: "right" };
      var hasWrong = set.split("").some(function (c) { return want.indexOf(c) < 0; });
      if (hasWrong) return { score: 0, state: "wrong" };
      return { score: Math.round(full / 2), state: "part" };
    }
    return mine === String(q.ans).toUpperCase() ? { score: full, state: "right" } : { score: 0, state: "wrong" };
  };

  Q.html = function (q, o) {
    o = o || {};
    var t = Q.type(q), full = o.full || 3;
    var h = '<div class="q" data-id="' + U.esc(q.id) + '">';
    h += '<div class="q-head"><span class="badge">' + U.esc(q.tag || "") + '</span>' +
      '<span class="q-score">' + (t === "multi" ? "多选 · " : (t === "fill" ? "填空 · " : "")) + full + " 分</span></div>";
    h += '<div class="q-stem">' + U.esc(q.stem).replace(/\n/g, "<br>") + "</div>";
    if (t === "fill") {
      h += '<div class="q-fill"><input class="field" placeholder="在这里填答案"' + (o.mine != null ? ' value="' + U.esc(o.mine) + '"' : "") + "></div>";
    } else {
      h += '<div class="opts">' + q.options.map(function (op, i) {
        var v = "ABCD"[i];
        return '<button class="opt" data-v="' + v + '"><b>' + v + "</b><span>" + U.esc(op) + "</span></button>";
      }).join("") + "</div>";
    }
    h += '<div class="q-act"><button class="btn small primary" data-a="check">对答案</button>' + (o.extra || "") + "</div>";
    h += '<div class="q-res"></div></div>';
    return h;
  };

  Q.bind = function (root, q, o) {
    o = o || {};
    var box = root.classList && root.classList.contains("q") ? root : root.querySelector('.q[data-id="' + q.id + '"]');
    if (!box) return null;
    var t = Q.type(q), full = o.full || 3;
    var picked = o.mine != null ? String(o.mine) : "";
    var inp = box.querySelector(".q-fill input");
    if (inp && picked) inp.value = picked;

    function paint() {
      U.$$(".opt", box).forEach(function (b) {
        b.classList.toggle("picked", picked.indexOf(b.getAttribute("data-v")) >= 0);
      });
    }
    paint();

    U.$$(".opt", box).forEach(function (b) {
      b.addEventListener("click", function () {
        if (box.getAttribute("data-done")) return;
        var v = b.getAttribute("data-v");
        if (t === "multi") picked = picked.indexOf(v) >= 0 ? picked.replace(v, "") : (picked + v).split("").sort().join("");
        else picked = v;
        paint();
      });
    });
    if (inp) inp.addEventListener("input", function () { picked = inp.value; });

    var btn = box.querySelector('[data-a="check"]');
    if (btn) btn.addEventListener("click", function () { check(); });

    function check() {
      if (box.getAttribute("data-done")) return null;
      var r = Q.judge(q, picked, full);
      if (r.state === "blank") {
        if (!o.quiet) U.toast("先选一个答案，或者把答案填上", "warn");
        return null;
      }
      box.setAttribute("data-done", "1");
      var ok = r.state === "right";
      if (window.GKTrack) { try { GKTrack("学习", ok ? "答对" : (r.state === "part" ? "部分正确" : "答错"), q.tag || "", 1); } catch (e) {} }
      U.$$(".opt", box).forEach(function (b) {
        var v = b.getAttribute("data-v");
        if (String(q.ans).indexOf(v) >= 0) b.classList.add("correct");
        else if (picked.indexOf(v) >= 0) b.classList.add("wrong");
      });
      if (inp) inp.disabled = true;
      if (btn) btn.style.display = "none";

      var label = r.state === "right" ? "答对了，" + full + " 分" :
        (r.state === "part" ? "部分正确，本站按半数计 " + r.score + " 分（实际按当年评分细则）" : "答错了，0 分");
      var h = '<div class="q-verdict ' + (ok ? "ok" : (r.state === "part" ? "part" : "bad")) + '">' + label + " · 正确答案 " + U.esc(q.ans) + "</div>";
      h += '<div class="note humor">' + U.esc(Q.cheer(r.state)) + "</div>";
      h += '<div class="explain"><b>解析</b>' + U.esc(q.explain || "").replace(/\n/g, "<br>") + "</div>";
      if (q.humor) h += '<div class="note humor">' + U.esc(q.humor) + "</div>";
      if (q.trap) h += '<div class="note exam"><b>易错提醒：</b>' + U.esc(q.trap) + "</div>";
      if (o.subject) {
        var n = D.qNode(o.subject, q);
        if (n) h += '<div class="q-node">考点：<a href="#/s/' + o.subject + "?node=" + n.id + '">' + U.esc(n.title) + "</a></div>";
      }
      var res = box.querySelector(".q-res");
      res.innerHTML = h;

      Store.qSet(q.id, ok);
      if (o.subject && !ok && !o.noMistake) {
        Store.addMistake({
          qid: q.id, subject: o.subject, type: q.type || "single", tag: q.tag,
          stem: q.stem, options: q.options, ans: q.ans, mine: picked,
          explain: q.explain, humor: q.humor, trap: q.trap
        });
      }
      if (o.onResult) o.onResult(r, box);

      // 举一反三：同考点的其他题
      if (o.subject && o.more !== false) {
        var n2 = D.qNode(o.subject, q);
        var sib = n2 ? D.qsOf(o.subject, n2.id).filter(function (x) { return x.id !== q.id; }).slice(0, 3) : [];
        if (sib.length) {
          var mh = '<div class="q-more"><b>举一反三 · 同考点再练</b>';
          sib.forEach(function (s) {
            mh += '<div class="more-item" data-id="' + U.esc(s.id) + '"><span>' + U.esc(s.stem.slice(0, 56)) + (s.stem.length > 56 ? "…" : "") +
              '</span><button class="btn small" data-a="open">做这题</button></div>';
          });
          mh += "</div>";
          var mw = document.createElement("div");
          mw.innerHTML = mh;
          res.appendChild(mw.firstChild);
          U.$$(".more-item", res).forEach(function (it) {
            it.querySelector('[data-a="open"]').addEventListener("click", function () {
              var id = it.getAttribute("data-id");
              var sq = D.subject(o.subject).questions.filter(function (x) { return x.id === id; })[0];
              if (!sq) return;
              var wrap = document.createElement("div");
              wrap.innerHTML = Q.html(sq, { full: D.qScore(o.subject, sq) });
              var card = wrap.firstChild;
              it.parentNode.replaceChild(card, it);
              Q.bind(card, sq, { subject: o.subject, full: D.qScore(o.subject, sq) });
            });
          });
        }
      }
      if (window.Term) { try { Term.highlight(res); } catch (e) {} }
      return r;
    }

    return { check: check, box: box };
  };

  Q.list = function (container, questions, o) {
    o = o || {};
    var handles = [];
    questions.forEach(function (q) {
      var wrap = document.createElement("div");
      wrap.innerHTML = Q.html(q, { full: o.full ? o.full(q) : D.qScore(o.subject, q), mine: o.mine ? o.mine(q) : null, extra: o.extra ? o.extra(q) : "" });
      var card = wrap.firstChild;
      container.appendChild(card);
      var h = Q.bind(card, q, { subject: o.subject, full: o.full ? o.full(q) : D.qScore(o.subject, q), mine: o.mine ? o.mine(q) : null, noMistake: o.noMistake, more: o.more, onResult: o.onResult });
      if (h) handles.push(h);
    });
    return handles;
  };
})();
