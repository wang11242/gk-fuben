/* 语文·英语动画微课：作文审题、病句诊断、英语时态、从句结构、阅读定位 */
(function () {
  var Anims = window.Anims;

  var FONT = '"Microsoft YaHei","PingFang SC",sans-serif';
  var MAIN = "#4ea8de", WARM = "#ffd166", TEAL = "#2ec4b6", RED = "#e76f51";
  var TEXT = "#e8eefc", MUTE = "#7f8fb0", LINE = "rgba(120,140,180,0.35)";
  var CARD = "rgba(14,20,38,0.88)";
  var VIOLET = "#9b8cff";

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function seg(k, a, b) { return clamp((k - a) / (b - a), 0, 1); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // ---------- 逻辑画布 1240×460，等比缩放并居中，保证不越界 ----------
  function fit(st) {
    var u = Math.min(st.w / 1240, st.h / 460);
    u = Math.max(u, 0.12);
    return {
      u: u,
      X: function (dx) { return (st.w - 1240 * u) / 2 + dx * u; },
      Y: function (dy) { return (st.h - 460 * u) / 2 + dy * u; },
      S: function (sz) { return sz * u; },
      L: function (len) { return len * u; }
    };
  }

  function measure(st, s, size, weight) {
    var c = st.ctx;
    c.save();
    c.font = (weight || "600") + " " + size + "px " + FONT;
    var w = c.measureText(s).width;
    c.restore();
    return w;
  }

  // 自动换行：优先在空格处断行
  function wrap(st, s, size, maxW, weight) {
    var out = [], cur = "", i, ch, test, at;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      test = cur + ch;
      if (measure(st, test, size, weight) > maxW && cur) {
        at = cur.lastIndexOf(" ");
        if (at > 0) { out.push(cur.slice(0, at)); cur = cur.slice(at + 1) + ch; }
        else { out.push(cur); cur = ch; }
      } else cur = test;
    }
    if (cur) out.push(cur);
    return out.length ? out : [""];
  }

  // 富文本换行：把分段列表按宽度拆成多行
  function richWrap(st, segs, size, maxW, weight) {
    var lines = [], cur = [], curW = 0, i, j, sg, ch, w, last;
    for (i = 0; i < segs.length; i++) {
      sg = segs[i];
      for (j = 0; j < sg.t.length; j++) {
        ch = sg.t.charAt(j);
        w = measure(st, ch, size, weight);
        if (curW + w > maxW && cur.length) { lines.push(cur); cur = []; curW = 0; }
        last = cur.length ? cur[cur.length - 1] : null;
        if (last && last.color === sg.color && last.hl === sg.hl && last.hlColor === sg.hlColor) last.t += ch;
        else cur.push({ t: ch, color: sg.color, hl: sg.hl, hlColor: sg.hlColor });
        curW += w;
      }
    }
    if (cur.length) lines.push(cur);
    return lines;
  }

  function alpha(st, a, fn) {
    var c = st.ctx;
    c.save();
    c.globalAlpha = clamp(a, 0, 1);
    fn();
    c.restore();
  }

  // 卡片：自动换行 + 行高计算，返回位置尺寸
  function cardU(st, fx, dx, dy, lines, o) {
    o = o || {};
    var u = fx.u, i, j, L, ls, lh2, parts, tw, bw, bh, bx, by, ty;
    var padX = o.padX == null ? 16 : o.padX;
    var padY = o.padY == null ? 13 : o.padY;
    var lh = o.lh == null ? 24 : o.lh;
    var size = o.size == null ? 14 : o.size;
    var maxW = o.maxW == null ? 0 : o.maxW;
    var rows = [];
    for (i = 0; i < lines.length; i++) {
      L = lines[i];
      ls = L.size == null ? size : L.size;
      lh2 = L.lh == null ? lh : L.lh;
      parts = wrap(st, L.text, ls * u, (maxW ? maxW * u : 999999), L.weight || "600");
      for (j = 0; j < parts.length; j++) {
        rows.push({ t: parts[j], size: ls, color: L.color || TEXT, weight: L.weight || "600", lh: lh2 });
      }
    }
    tw = 0;
    for (i = 0; i < rows.length; i++) tw = Math.max(tw, measure(st, rows[i].t, rows[i].size * u, rows[i].weight));
    bw = tw + padX * 2 * u;
    bh = padY * 2 * u;
    for (i = 0; i < rows.length; i++) bh += rows[i].lh * u;
    bx = o.align === "center" ? fx.X(dx) - bw / 2 : (o.align === "right" ? fx.X(dx) - bw : fx.X(dx));
    by = fx.Y(dy);
    var x0 = (st.w - 1240 * u) / 2, y0 = (st.h - 460 * u) / 2;
    bx = clamp(bx, x0 + 6, Math.max(x0 + 6, x0 + 1240 * u - bw - 6));
    by = clamp(by, y0 + 6, Math.max(y0 + 6, y0 + 460 * u - bh - 6));
    st.box(bx, by, bw, bh, (o.r == null ? 12 : o.r) * u, o.fill || CARD, o.stroke || LINE);
    ty = by + padY * u;
    for (i = 0; i < rows.length; i++) {
      st.text(rows[i].t, bx + padX * u, ty + rows[i].lh * u / 2 - 1, { size: rows[i].size * u, color: rows[i].color, weight: rows[i].weight, align: "left" });
      ty += rows[i].lh * u;
    }
    return { x: bx, y: by, w: bw, h: bh };
  }

  // 富文本一行：分段着色 + 关键词高亮框
  function richU(st, fx, dx, dy, segs, size, weight, align, hlA) {
    var u = fx.u, i, total = 0, x, cx, sg, tw, y = fx.Y(dy);
    for (i = 0; i < segs.length; i++) total += measure(st, segs[i].t, size * u, weight);
    x = fx.X(dx);
    if (align === "center") x = fx.X(dx) - total / 2;
    else if (align === "right") x = fx.X(dx) - total;
    cx = x;
    for (i = 0; i < segs.length; i++) {
      sg = segs[i];
      tw = measure(st, sg.t, size * u, weight);
      if (sg.hl) {
        alpha(st, hlA == null ? 1 : hlA, function () {
          st.box(cx - 3 * u, y - size * u * 0.74, tw + 6 * u, size * u * 1.48, 6 * u, sg.hlColor || "rgba(255,209,102,0.18)", sg.hlStroke || null);
        });
      }
      st.text(sg.t, cx, y, { size: size * u, color: sg.color || TEXT, weight: weight || "600", align: "left" });
      cx += tw;
    }
    return total;
  }

  // 富文本多行（自动换行）
  function richLines(st, fx, dx, dy, segs, size, weight, maxW, lh, align, hlA) {
    var lines = richWrap(st, segs, size * fx.u, maxW * fx.u, weight), i;
    for (i = 0; i < lines.length; i++) richU(st, fx, dx, dy + i * lh, lines[i], size, weight, align, hlA);
    return lines.length;
  }

  function dashU(o, u) {
    return o.dash ? o.dash.map(function (d) { return d * u; }) : null;
  }

  function arrowU(st, fx, dx1, dy1, dx2, dy2, o) {
    o = o || {};
    var u = fx.u;
    var x1 = fx.X(dx1), y1 = fx.Y(dy1), x2 = fx.X(dx2), y2 = fx.Y(dy2);
    st.line(x1, y1, x2, y2, { color: o.color || "#5b6b8c", width: (o.width == null ? 2 : o.width) * u, dash: dashU(o, u), glow: o.glow, blur: o.blur });
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var L = (o.alen == null ? 9 : o.alen) * u, a = o.angle == null ? 0.5 : o.angle;
    var c = st.ctx;
    c.save();
    c.fillStyle = o.color || "#5b6b8c";
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - L * Math.cos(ang - a), y2 - L * Math.sin(ang - a));
    c.lineTo(x2 - L * Math.cos(ang + a), y2 - L * Math.sin(ang + a));
    c.closePath();
    c.fill();
    c.restore();
  }

  function lineU(st, fx, dx1, dy1, dx2, dy2, o) {
    o = o || {};
    st.line(fx.X(dx1), fx.Y(dy1), fx.X(dx2), fx.Y(dy2), { color: o.color || LINE, width: (o.width == null ? 1 : o.width) * fx.u, dash: dashU(o, fx.u), glow: o.glow, blur: o.blur });
  }

  function dotU(st, fx, dx, dy, r, color, glow) {
    st.dot(fx.X(dx), fx.Y(dy), r * fx.u, color, glow);
  }

  // =====================================================================
  // 1. 语文 · 作文审题立意
  // =====================================================================
  Anims.register({
    id: "essay",
    subject: "chinese",
    kind: "2d",
    title: "作文审题立意：从材料到提纲",
    brief: "以 2026 全国Ⅱ卷作文题为例，圈关键词、拆角度、定立意、拟标题，再到三段式提纲。",
    params: {
      k: { label: "进度（逐步出现）", min: 0, max: 1, step: 0.01, def: 0 }
    },
    steps: [
      { cap: "先读材料：日月不失其体，故蔽而复明；江汉不失其源，故穷而复通。圈出体、源与复明、复通两组关键词。", to: { k: 0.2 }, dur: 2.6 },
      { cap: "由材料拆出三个立意角度：个人成长、社会发展、文明演进，三支并进，各有侧重。", to: { k: 0.45 }, dur: 2.6 },
      { cap: "给每个角度写出立意句：个人守初心、社会守文化根脉、文明守精神内核。", to: { k: 0.7 }, dur: 2.6 },
      { cap: "选社会发展角度拟标题：把体、源引申为文化根脉，把复明复通引申为民族复兴。", to: { k: 0.85 }, dur: 2.6 },
      { cap: "列三段式提纲：引—析—联—结，先引材料立论，再析理、联系现实，最后回扣升华。", to: { k: 1 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);

      var QUOTE = [
        { t: "日月", color: TEXT },
        { t: "不失其体", color: WARM, hl: true, hlColor: "rgba(255,209,102,0.20)" },
        { t: "，故", color: MUTE },
        { t: "蔽而复明", color: TEAL, hl: true, hlColor: "rgba(46,196,182,0.20)" },
        { t: "；江汉", color: TEXT },
        { t: "不失其源", color: WARM, hl: true, hlColor: "rgba(255,209,102,0.20)" },
        { t: "，故", color: MUTE },
        { t: "穷而复通", color: TEAL, hl: true, hlColor: "rgba(46,196,182,0.20)" },
        { t: "。", color: TEXT }
      ];
      var ANGLES = [
        { name: "个人成长", color: MAIN, yi: "守住初心与本真，低谷后仍能重新站起。" },
        { name: "社会发展", color: TEAL, yi: "守护文化根脉，民族历经风雨而不衰。" },
        { name: "文明演进", color: WARM, yi: "文明守住精神内核，方能生生不息。" }
      ];
      var OUTLINE = [
        { lab: "引", text: "引材料，立论点：守住根本，方能历困而复振。" },
        { lab: "析", text: "日月江汉不失体源，故能复明复通；失其本则难振。" },
        { lab: "联", text: "个人守初心、民族守根脉、文明守内核，是当代回响。" },
        { lab: "结", text: "回扣材料：不失其体、其源，方能行稳致远。" }
      ];

      function draw(s) {
        var fx = fit(st), u = fx.u;
        st.clear();
        var k = s.k;
        var e0 = seg(k, 0.02, 0.2), e1 = seg(k, 0.2, 0.45), e2 = seg(k, 0.45, 0.7);
        var e3 = seg(k, 0.7, 0.85), e4 = seg(k, 0.85, 0.98);
        var mX = 20, mY = 12, mW = 1200, mH = 96;

        // 材料卡（始终可见）
        st.box(fx.X(mX), fx.Y(mY), mW * u, mH * u, 12 * u, CARD, LINE);
        st.text("材料原文 · 2026 全国Ⅱ卷作文题", fx.X(mX + 18), fx.Y(mY + 22), { size: 14 * u, color: MAIN, align: "left" });
        richU(st, fx, 620, mY + 52, QUOTE, 18, "700", "center", e0);
        if (e0 > 0.001) {
          alpha(st, e0, function () {
            st.text("关键词：体、源＝守住根本；复明、复通＝历困而复振", fx.X(620), fx.Y(mY + 82), { size: 12.5 * u, color: MUTE, align: "center" });
          });
        }

        // 三个角度分支
        var colW = 388, gapB = 18, bTop = 128, bH = 118, i, j, bx, cx, slide, parts, ty;
        // 连线（先画，卡片盖在上面）
        if (e1 > 0.001) {
          alpha(st, e1, function () {
            for (i = 0; i < 3; i++) {
              cx = 20 + i * (colW + gapB) + colW / 2;
              arrowU(st, fx, cx, mY + mH, cx, bTop + (1 - e1) * 12, { color: "#5b6b8c", width: 1.6, alen: 8 });
            }
          });
        }
        for (i = 0; i < 3; i++) {
          bx = 20 + i * (colW + gapB);
          slide = (1 - e1) * 12;
          if (e1 > 0.001) {
            alpha(st, e1, function (i) {
              st.box(fx.X(bx), fx.Y(bTop + slide), colW * u, bH * u, 12 * u, CARD, LINE);
              dotU(st, fx, bx + 24, bTop + slide + 24, 4.5, ANGLES[i].color, null);
              st.text(ANGLES[i].name, fx.X(bx + 40), fx.Y(bTop + slide + 24), { size: 15 * u, color: ANGLES[i].color, align: "left" });
            }.bind(null, i));
          }
          if (e2 > 0.001) {
            alpha(st, e2, function (i) {
              st.text("立意：", fx.X(bx + 20), fx.Y(bTop + slide + 58), { size: 12.5 * u, color: MUTE, align: "left" });
              parts = wrap(st, ANGLES[i].yi, 13 * u, (colW - 40) * u, "600");
              ty = bTop + slide + 82;
              for (j = 0; j < parts.length; j++) {
                st.text(parts[j], fx.X(bx + 20), fx.Y(ty), { size: 13 * u, color: TEXT, align: "left" });
                ty += 20;
              }
            }.bind(null, i));
          }
        }

        // 拟标题示例
        if (e3 > 0.001) {
          alpha(st, e3, function () {
            var tX = 20, tY = 258, tW = 1200, tH = 96, sd = (1 - e3) * 10;
            st.box(fx.X(tX), fx.Y(tY + sd), tW * u, tH * u, 12 * u, CARD, "rgba(255,209,102,0.35)");
            st.text("拟标题 · 选“社会发展”角度", fx.X(tX + 18), fx.Y(tY + sd + 24), { size: 13.5 * u, color: MAIN, align: "left" });
            st.text("《守文化之根，续复兴之光》", fx.X(tX + 18), fx.Y(tY + sd + 54), { size: 17 * u, color: WARM, align: "left" });
            st.text("把“体、源”引申为文化根脉，把“复明复通”引申为民族复兴。", fx.X(tX + 18), fx.Y(tY + sd + 82), { size: 12.5 * u, color: MUTE, align: "left" });
          });
        }

        // 三段式提纲
        if (e4 > 0.001) {
          var oY = 366, oH = 76, oColW = 289.5, oGap = 14, kk;
          alpha(st, e4, function () {
            for (kk = 0; kk < 4; kk++) {
              var ox = 20 + kk * (oColW + oGap);
              var sd = (1 - e4) * 8;
              st.box(fx.X(ox), fx.Y(oY + sd), oColW * u, oH * u, 10 * u, CARD, LINE);
              st.text(OUTLINE[kk].lab, fx.X(ox + 16), fx.Y(oY + sd + 20), { size: 14 * u, color: WARM, align: "left" });
              var pp = wrap(st, OUTLINE[kk].text, 11.5 * u, (oColW - 32) * u, "400");
              var tty = oY + sd + 42;
              for (var q = 0; q < pp.length; q++) {
                st.text(pp[q], fx.X(ox + 16), fx.Y(tty), { size: 11.5 * u, color: TEXT, weight: "400", align: "left" });
                tty += 17;
              }
            }
          });
        }
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // =====================================================================
  // 2. 语文 · 病句诊断与句子成分
  // =====================================================================
  Anims.register({
    id: "sentence",
    subject: "chinese",
    kind: "2d",
    title: "病句诊断：先提主干，再看枝叶",
    brief: "先拆主谓宾定状补，再逐类诊断五种病句：搭配、残缺、语序、杂糅、歧义。",
    params: {
      t: { label: "病句类型（0 搭配不当 · 1 成分残缺 · 2 语序不当 · 3 句式杂糅 · 4 表意不明）", min: 0, max: 4, step: 1, def: 0 }
    },
    steps: [
      { cap: "先看正确句子：我在图书馆里读了三遍新买的书，拆出主、谓、宾、定、状、补六大成分。", to: { t: 0 }, dur: 2.6 },
      { cap: "五种病句各配真实例句并标红：搭配不当、成分残缺、语序不当、句式杂糅、表意不明，拖动滑块逐个看。", to: { t: 2 }, dur: 2.6 },
      { cap: "高考改病句先提主干、再看枝叶：主干查残缺与搭配，枝叶查位置与修饰。", to: { t: 4 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);

      var TOKENS = [
        { w: "我", lab: "主语", c: MAIN },
        { w: "在图书馆里", lab: "状语", c: VIOLET },
        { w: "读了", lab: "谓语", c: WARM },
        { w: "三遍", lab: "补语", c: "#f4a261" },
        { w: "新买的", lab: "定语", c: RED },
        { w: "书", lab: "宾语", c: TEAL }
      ];
      var LEGEND = [
        { t: "主语：动作的发出者（谁 / 什么）" },
        { t: "谓语：动作或状态（干什么 / 怎么样）" },
        { t: "宾语：动作的对象（什么）" },
        { t: "定语：修饰名词（谁的 / 怎样的）" },
        { t: "状语：修饰动词（何时何地怎样）" },
        { t: "补语：补充说明谓语（结果 / 程度 / 数量）" }
      ];
      var DISEASE = [
        { name: "搭配不当", color: RED, eg: [{ t: "我们要" }, { t: "提高", hl: true }, { t: "认真读书的习惯。" }], diag: "动宾搭配不当，“提高”应改为“养成”。" },
        { name: "成分残缺", color: WARM, eg: [{ t: "通过", hl: true }, { t: "这次活动，" }, { t: "使", hl: true }, { t: "我们懂得了很多道理。" }], diag: "介词滥用致缺主语，删“通过”或“使”。" },
        { name: "语序不当", color: MAIN, eg: [{ t: "我们要及时" }, { t: "解决并发现", hl: true }, { t: "工作中的问题。" }], diag: "逻辑颠倒，应先“发现”后“解决”。" },
        { name: "句式杂糅", color: TEAL, eg: [{ t: "这本书的作者" }, { t: "是鲁迅写的", hl: true }, { t: "。" }], diag: "“作者是鲁迅”与“是鲁迅写的”杂糅，取其一。" },
        { name: "表意不明", color: VIOLET, eg: [{ t: "校长和" }, { t: "其他学校领导", hl: true }, { t: "参加了会议。" }], diag: "歧义：“其他学校的领导”还是“学校的其他领导”。" }
      ];

      function draw(s) {
        var fx = fit(st), u = fx.u;
        st.clear();
        var t = clamp(Math.round(s.t), 0, 4);
        var focus = t < 0.5 ? 0 : (t < 3.5 ? 1 : 2);
        var i, j;

        // 上带：句子成分拆分
        var tX = 20, tY = 12, tW = 1200, tH = 150;
        var bStroke = focus === 0 ? "rgba(78,168,222,0.75)" : LINE;
        st.box(fx.X(tX), fx.Y(tY), tW * u, tH * u, 12 * u, CARD, bStroke);
        st.text("句子成分 · 主谓宾定状补", fx.X(tX + 18), fx.Y(tY + 20), { size: 14 * u, color: MAIN, align: "left" });

        // 逐词着色 + 下方标注成分名
        var cx = tX + 18, tw, tyBase = tY + 52;
        for (i = 0; i < TOKENS.length; i++) {
          tw = measure(st, TOKENS[i].w, 15 * u, "700");
          st.text(TOKENS[i].w, fx.X(cx), fx.Y(tyBase), { size: 15 * u, color: TOKENS[i].c, weight: "700", align: "left" });
          st.text(TOKENS[i].lab, fx.X(cx + tw / 2), fx.Y(tyBase + 22), { size: 10.5 * u, color: MUTE, align: "center" });
          cx += tw + 14;
        }
        st.text("。", fx.X(cx), fx.Y(tyBase), { size: 15 * u, color: TEXT, align: "left" });

        // 图例六宫格
        var lx = tX + 18, ly = tY + 88, lw = 240, lh = 24, col2 = 0;
        for (i = 0; i < 6; i++) {
          col2 = i % 3, j = Math.floor(i / 3);
          var gx = lx + col2 * (lw + 12), gy = ly + j * (lh + 8);
          st.box(fx.X(gx), fx.Y(gy), lw * u, lh * u, 7 * u, "rgba(20,28,50,0.6)", "rgba(120,140,180,0.25)");
          st.text(LEGEND[i].t, fx.X(gx + 10), fx.Y(gy + lh / 2 - 1), { size: 11 * u, color: MUTE, align: "left" });
        }

        // 中带：五种病句卡
        var dY = 174, dH = 216, dW = 228, dGap = 15;
        for (i = 0; i < 5; i++) {
          var dx = 20 + i * (dW + dGap);
          var on = i === t;
          var selA = on ? 1 : 0.55;
          alpha(st, selA, function (i) {
            var dd = DISEASE[i];
            st.box(fx.X(dx), fx.Y(dY), dW * u, dH * u, 12 * u, CARD, on ? dd.color : "rgba(120,140,180,0.28)");
            dotU(st, fx, dx + 18, dY + 24, 4.5, dd.color, on ? dd.color : null);
            st.text(dd.name, fx.X(dx + 34), fx.Y(dY + 24), { size: 14 * u, color: dd.color, align: "left" });
            // 例句（标红，自动换行）
            richLines(st, fx, dx + 16, dY + 52, dd.eg, 12.5, "600", dW - 32, 20, "left", 1);
            // 病因改法
            var parts = wrap(st, dd.diag, 11.5 * u, (dW - 32) * u, "400");
            var ty = dY + 118;
            for (j = 0; j < parts.length; j++) {
              st.text(parts[j], fx.X(dx + 16), fx.Y(ty), { size: 11.5 * u, color: MUTE, weight: "400", align: "left" });
              ty += 17;
            }
          }.bind(null, i));
        }

        // 下带：高考怎么查（t 较大时高亮）
        var hX = 20, hY = 402, hW = 1200, hH = 44;
        var hStroke = focus === 2 ? "rgba(255,209,102,0.75)" : LINE;
        st.box(fx.X(hX), fx.Y(hY), hW * u, hH * u, 10 * u, CARD, hStroke);
        st.text("高考改病句：先提主干（主 · 谓 · 宾），再看枝叶（定 · 状 · 补）", fx.X(hX + 18), fx.Y(hY + 14), { size: 13.5 * u, color: focus === 2 ? WARM : TEXT, align: "left" });
        st.text("主干查是否残缺、是否搭配；枝叶查位置是否恰当、有无杂糅与歧义", fx.X(hX + 18), fx.Y(hY + 34), { size: 11.5 * u, color: MUTE, align: "left" });
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // =====================================================================
  // 3. 英语 · 时态时间轴
  // =====================================================================
  var TENSES = [
    { en: "Simple Present", zh: "一般现在时", time: 1, aspect: 0, form: "do / does · be(am/is/are)", meaning: "经常性、习惯性动作或客观事实", key: "always, usually, often, every day" },
    { en: "Simple Past", zh: "一般过去时", time: 0, aspect: 0, form: "did · be(was/were)", meaning: "过去某时发生的动作或状态", key: "yesterday, ago, last week, in 2020" },
    { en: "Simple Future", zh: "一般将来时", time: 2, aspect: 0, form: "will/shall do · be going to do", meaning: "将来要发生的动作", key: "tomorrow, next year, in the future" },
    { en: "Present Continuous", zh: "现在进行时", time: 1, aspect: 1, form: "am/is/are + doing", meaning: "此刻正在进行或近期安排", key: "now, at the moment, Look!, Listen!" },
    { en: "Past Continuous", zh: "过去进行时", time: 0, aspect: 1, form: "was/were + doing", meaning: "过去某时正在进行", key: "at 8 o'clock last night, at that time" },
    { en: "Future Continuous", zh: "将来进行时", time: 2, aspect: 1, form: "will be + doing", meaning: "将来某时正在进行", key: "at this time tomorrow" },
    { en: "Present Perfect", zh: "现在完成时", time: 1, aspect: 2, form: "have/has + done", meaning: "过去动作影响现在或持续到现在", key: "already, yet, since, for, so far" },
    { en: "Past Perfect", zh: "过去完成时", time: 0, aspect: 2, form: "had + done", meaning: "过去某时之前已完成（过去的过去）", key: "by the end of last year, before..., had done" },
    { en: "Future Perfect", zh: "将来完成时", time: 2, aspect: 2, form: "will have + done", meaning: "将来某时之前已完成", key: "by + 将来时间, by the time..." },
    { en: "Present Perfect Continuous", zh: "现在完成进行时", time: 1, aspect: 3, form: "have/has been + doing", meaning: "从过去持续到现在并可能继续", key: "for..., since..., all day" },
    { en: "Past Perfect Continuous", zh: "过去完成进行时", time: 0, aspect: 3, form: "had been + doing", meaning: "过去某时之前一直持续", key: "had been doing ... when ..." },
    { en: "Future Perfect Continuous", zh: "将来完成进行时", time: 2, aspect: 3, form: "will have been + doing", meaning: "将来某时之前一直持续", key: "by ... will have been doing" }
  ];
  var ASPECT_COLOR = [MAIN, TEAL, WARM, RED];

  Anims.register({
    id: "tense",
    subject: "english",
    kind: "2d",
    title: "英语时态：一条时间轴串起十二种时态",
    brief: "过去、现在、将来三段，配上一股进行、完成、完成进行，构成 12 种时态。",
    params: {
      t: { label: "时态编号（0—11）", min: 0, max: 11, step: 1, def: 0 },
      show: { label: "标志词（0 关 · 1 开）", min: 0, max: 1, step: 1, def: 0 },
      mode: { label: "讲解（0 时间轴 · 1 十二时态 · 2 虚拟语气 · 3 高考三步）", min: 0, max: 3, step: 1, def: 0 }
    },
    steps: [
      { cap: "时间轴定基调：now 现在、past 过去、future 将来，所有时态都落在这条轴上。", to: { t: 0, show: 0, mode: 0 }, dur: 2.4 },
      { cap: "沿着时间轴逐个看十二种时态：一般、进行、完成、完成进行，四种体乘三种时间。", to: { t: 11, show: 1, mode: 1 }, dur: 3 },
      { cap: "虚拟语气不是真实时态：用过去时表现在虚拟，用过去完成表过去虚拟，if 引导。", to: { t: 7, show: 0, mode: 2 }, dur: 2.6 },
      { cap: "高考判定三步：一看时间标志词，二看主句时态呼应，三看语境与固定结构。", to: { t: 6, show: 1, mode: 3 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);

      function draw(s) {
        var fx = fit(st), u = fx.u;
        st.clear();
        var ti = clamp(Math.round(s.t), 0, 11);
        var show = s.show > 0.5;
        var mode = clamp(Math.round(s.mode), 0, 3);
        var T = TENSES[ti];
        var ac = ASPECT_COLOR[T.aspect];
        var i, r, c;

        // 左卡：时间轴
        var lX = 20, lY = 14, lW = 760, lH = 250;
        st.box(fx.X(lX), fx.Y(lY), lW * u, lH * u, 12 * u, CARD, mode === 0 ? "rgba(78,168,222,0.75)" : LINE);
        st.text("英语时态 · 时间轴", fx.X(lX + 18), fx.Y(lY + 24), { size: 15 * u, color: MAIN, align: "left" });

        // 轴
        var axisY = lY + 120, ax0 = lX + 40, ax1 = lX + 720;
        lineU(st, fx, ax0, axisY, ax1, axisY, { color: "#8fa3c8", width: 2 });
        var marks = [{ x: 170, t: "过去 past", c: MUTE }, { x: 400, t: "现在 now", c: MAIN }, { x: 630, t: "将来 future", c: MUTE }];
        for (i = 0; i < 3; i++) {
          lineU(st, fx, marks[i].x, axisY - 8, marks[i].x, axisY + 8, { color: "#8fa3c8", width: 1.6 });
          st.text(marks[i].t, fx.X(marks[i].x), fx.Y(axisY + 24), { size: 12.5 * u, color: marks[i].c, align: "center" });
        }
        // 选中时态标记
        var tx = [170, 400, 630][T.time];
        dotU(st, fx, tx, axisY, 7, ac, ac);
        st.text(T.zh, fx.X(tx), fx.Y(axisY - 30), { size: 13.5 * u, color: ac, align: "center" });
        st.text(T.en, fx.X(tx), fx.Y(axisY - 48), { size: 11.5 * u, color: MUTE, align: "center" });

        // 详情
        st.text("结构：" + T.form, fx.X(lX + 18), fx.Y(lY + 176), { size: 13.5 * u, color: ac, align: "left" });
        st.text("含义：" + T.meaning, fx.X(lX + 18), fx.Y(lY + 202), { size: 13 * u, color: TEXT, align: "left" });
        if (show) {
          st.text("标志词：" + T.key, fx.X(lX + 18), fx.Y(lY + 228), { size: 12.5 * u, color: WARM, align: "left" });
        }

        // 右卡：12 时态清单
        var rX = 794, rY = 14, rW = 428, rH = 250;
        st.box(fx.X(rX), fx.Y(rY), rW * u, rH * u, 12 * u, CARD, mode === 1 ? "rgba(78,168,222,0.75)" : LINE);
        st.text("12 种时态", fx.X(rX + 16), fx.Y(rY + 24), { size: 14 * u, color: MAIN, align: "left" });
        for (i = 0; i < 12; i++) {
          r = Math.floor(i / 2); c = i % 2;
          var chx = rX + 16 + c * (192 + 8), chy = rY + 48 + r * 32, chw = 192, chh = 26;
          var on = i === ti;
          st.box(fx.X(chx), fx.Y(chy), chw * u, chh * u, 7 * u, on ? "rgba(78,168,222,0.18)" : "rgba(20,28,50,0.6)", on ? MAIN : "rgba(120,140,180,0.25)");
          st.text(TENSES[i].zh, fx.X(chx + chw / 2), fx.Y(chy + chh / 2 - 1), { size: 11.5 * u, color: on ? MAIN : TEXT, align: "center" });
        }

        // 底部讲解面板
        var lines;
        if (mode === 0) {
          lines = [
            { text: "时间轴三区：过去 · 现在 · 将来", color: WARM, size: 15 },
            { text: "过去（now 左侧）：一般过去、过去进行、过去完成、过去完成进行", color: TEXT },
            { text: "现在（围绕 now）：一般现在、现在进行、现在完成、现在完成进行", color: TEXT },
            { text: "将来（now 右侧）：一般将来、将来进行、将来完成、将来完成进行", color: TEXT },
            { text: "拖动“时态”滑块，观察彩色标记在轴上的位置变化。", color: MUTE }
          ];
        } else if (mode === 1) {
          lines = [
            { text: "四种“体” × 三种“时间” = 12 种时态", color: WARM, size: 15 },
            { text: "一般体：状态 / 习惯（do · did · will do）", color: MAIN },
            { text: "进行体：某时正在进行（be doing）", color: TEAL },
            { text: "完成体：完成或持续到某时（have done · had done · will have done）", color: WARM },
            { text: "完成进行体：一直持续（have been doing）", color: RED },
            { text: "高考高频：一般现在/过去/将来、现在完成、过去完成、现在进行、现在完成进行", color: MUTE }
          ];
        } else if (mode === 2) {
          lines = [
            { text: "虚拟语气：表达与事实相反的假设、愿望", color: WARM, size: 15 },
            { text: "与现在相反：if + did / were，主句 would do", color: TEXT },
            { text: "与过去相反：if + had done，主句 would have done", color: TEXT },
            { text: "与将来相反：if + should do / were to do，主句 would do", color: TEXT },
            { text: "例句：If I were you, I would study harder.（if 虚拟中 be 一律用 were）", color: TEAL }
          ];
        } else {
          lines = [
            { text: "高考判定时态：三步", color: WARM, size: 15 },
            { text: "① 时间标志词：yesterday / now / tomorrow / already / since 定大体时间", color: TEXT },
            { text: "② 主句时态呼应：主从句与上下文时态一致，注意宾语从句、状语从句", color: TEXT },
            { text: "③ 语境与固定结构：看动作是否完成 / 进行 / 持续，注意 by the time、it is the first time that...", color: TEXT }
          ];
        }
        cardU(st, fx, 18, 276, lines, { maxW: 1160, size: 13, lh: 22, padX: 18, padY: 14 });
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // =====================================================================
  // 4. 英语 · 从句结构树
  // =====================================================================
  var CLAUSES = [
    {
      name: "定语从句", en: "Attributive Clause", color: MAIN,
      func: "修饰名词或代词（先行词），作定语。",
      lead: "关系代词 who/whom/whose/that/which；关系副词 when/where/why。",
      eg: [{ t: "I like the book " }, { t: "that you gave me", hl: true }, { t: "." }],
      exam: "看先行词是人还是物、从句缺主/宾/定语，选关系词；that/which 作宾语可省略。"
    },
    {
      name: "宾语从句", en: "Object Clause", color: TEAL,
      func: "作及物动词或介词的宾语。",
      lead: "that（可省略）、whether/if、疑问词 what/when/why/how。",
      eg: [{ t: "He said " }, { t: "(that) he would come", hl: true }, { t: "." }],
      exam: "语序用陈述句；主句过去时从句时态呼应，客观真理除外；区分 whether 与 if。"
    },
    {
      name: "主语 / 表语从句", en: "Subject & Predicative", color: WARM,
      func: "主语从句作主语（常用 it 作形式主语），表语从句作表语。",
      lead: "that、whether、疑问词；that 不作成分、无实义。",
      eg: [{ t: "It is true " }, { t: "that he is honest", hl: true }, { t: "." }],
      exam: "引导词选 that（不作成分）还是 what（作成分）；whether 表“是否”不作成分。"
    },
    {
      name: "状语从句", en: "Adverbial Clause", color: RED,
      func: "修饰主句，表时间、原因、条件、让步、目的、结果等。",
      lead: "when/while/because/if/although/so that/so...that/as/as if/where。",
      eg: [{ t: "If it rains tomorrow, " }, { t: "we will stay at home", hl: true }, { t: "." }],
      exam: "连词辨析；时间、条件状语从句“主将从现”；注意 since、until 等结构。"
    }
  ];

  Anims.register({
    id: "clause",
    subject: "english",
    kind: "2d",
    title: "从句结构树：把长难句拆成主干与从句",
    brief: "先找主句谓语、再圈引导词，把从句括起来，四种从句各自对照引导词与功能。",
    params: {
      t: { label: "从句类型（0 定语 · 1 宾语 · 2 主语/表语 · 3 状语）", min: 0, max: 3, step: 1, def: 0 },
      mode: { label: "讲解（0 拆句 · 1 四种从句 · 2 高考怎么考）", min: 0, max: 2, step: 1, def: 0 }
    },
    steps: [
      { cap: "拆长难句先找主句谓语、再找从句引导词，把从句括起来，剩下的就是主干。", to: { t: 0, mode: 0 }, dur: 2.6 },
      { cap: "四种从句逐一对照：定语从句、宾语从句、主语与表语从句、状语从句，各看引导词与功能。", to: { t: 3, mode: 1 }, dur: 2.6 },
      { cap: "高考怎么考：语法填空看引导词，长难句先拆主从句、再还原修饰关系。", to: { t: 3, mode: 2 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);

      function draw(s) {
        var fx = fit(st), u = fx.u;
        st.clear();
        var t = clamp(Math.round(s.t), 0, 3);
        var mode = clamp(Math.round(s.mode), 0, 2);
        var i;

        // 顶带：长难句拆解示例（始终可见）
        var topX = 18, topY = 12, topW = 1204, topH = 96;
        st.box(fx.X(topX), fx.Y(topY), topW * u, topH * u, 12 * u, CARD, mode === 0 ? "rgba(78,168,222,0.75)" : LINE);
        st.text("长难句拆解：先找主句谓语，再圈从句", fx.X(topX + 18), fx.Y(topY + 20), { size: 13 * u, color: MAIN, align: "left" });
        richU(st, fx, 620, topY + 46, [
          { t: "The book ", color: MAIN },
          { t: "that I borrowed from the library", color: WARM, hl: true, hlColor: "rgba(255,209,102,0.18)" },
          { t: " is very interesting.", color: MAIN }
        ], 15, "600", "center", 1);
        st.text("主句：The book is very interesting.　从句（定语）：that I borrowed from the library，修饰 book", fx.X(620), fx.Y(topY + 80), { size: 11.5 * u, color: MUTE, align: "center" });

        if (mode === 0) {
          cardU(st, fx, 18, 120, [
            { text: "拆长难句三步", color: WARM, size: 15 },
            { text: "① 找主句谓语：先确定主句动词 is，主句 = The book is very interesting.", color: TEXT },
            { text: "② 找引导词：that 引出从句，从句 = that I borrowed from the library。", color: TEXT },
            { text: "③ 圈出从句：把从句用括号圈起来，剩下的是主干；翻译先主后从，从句作修饰放回名词前。", color: TEXT },
            { text: "结构：The book（主干）← that I borrowed from the library（定语从句，修饰 book）", color: TEAL }
          ], { maxW: 1160, size: 13.5, lh: 24, padX: 18, padY: 16 });
        } else if (mode === 1) {
          // 四个标签
          var tw2 = 290, gap2 = 14;
          for (i = 0; i < 4; i++) {
            var tx = 18 + i * (tw2 + gap2), on = i === t;
            st.box(fx.X(tx), fx.Y(120), tw2 * u, 40 * u, 10 * u, on ? "rgba(78,168,222,0.16)" : CARD, on ? CLAUSES[i].color : LINE);
            st.text(CLAUSES[i].name, fx.X(tx + tw2 / 2), fx.Y(132), { size: 13.5 * u, color: on ? CLAUSES[i].color : MUTE, align: "center" });
            st.text(CLAUSES[i].en, fx.X(tx + tw2 / 2), fx.Y(150), { size: 10 * u, color: MUTE, align: "center" });
          }
          // 详情卡
          var d = CLAUSES[t];
          st.box(fx.X(18), fx.Y(172), 1204 * u, 274 * u, 12 * u, CARD, "rgba(78,168,222,0.3)");
          st.text(d.name + " · " + d.en, fx.X(36), fx.Y(200), { size: 16 * u, color: d.color, align: "left" });
          st.text("功能：" + d.func, fx.X(36), fx.Y(232), { size: 13.5 * u, color: TEXT, align: "left" });
          st.text("引导词：" + d.lead, fx.X(36), fx.Y(260), { size: 13 * u, color: MUTE, align: "left" });
          richU(st, fx, 36, 290, d.eg, 14, "600", "left", 1);
          var parts = wrap(st, "高考要点：" + d.exam, 12.5 * u, 1160 * u, "400");
          var ty = 320;
          for (i = 0; i < parts.length; i++) {
            st.text(parts[i], fx.X(36), fx.Y(ty), { size: 12.5 * u, color: WARM, weight: "400", align: "left" });
            ty += 20;
          }
          st.text("拖动“从句类型”滑块，逐一查看四种从句。", fx.X(36), fx.Y(ty + 6), { size: 11.5 * u, color: MUTE, align: "left" });
        } else {
          cardU(st, fx, 18, 120, [
            { text: "高考怎么考：语法填空 + 长难句", color: WARM, size: 15 },
            { text: "语法填空：设空处若缺连词 / 关系词，先判断从句类型，再选引导词。", color: TEXT },
            { text: "区分要点：that（不作成分、无实义）与 what（作成分）；定语从句 that/which 作宾语可省略。", color: TEXT },
            { text: "长难句：① 找主句谓语定主句；② 找引导词划从句；③ 括号圈出从句；④ 先译主干、再还原从句修饰。", color: TEXT },
            { text: "名词性从句看是否缺成分与含义；状语从句先辨语义再选连词。", color: TEAL }
          ], { maxW: 1160, size: 13.5, lh: 24, padX: 18, padY: 16 });
        }
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // =====================================================================
  // 5. 英语 · 阅读理解定位法
  // =====================================================================
  Anims.register({
    id: "reading",
    subject: "english",
    kind: "2d",
    title: "阅读理解定位法：从题干到排除干扰",
    brief: "圈关键词、回原文定位、对比选项、排除干扰项，最后把控每篇 6—7 分钟。",
    params: {
      k: { label: "进度（逐步出现）", min: 0, max: 1, step: 0.01, def: 0 }
    },
    steps: [
      { cap: "先圈题干关键词：名词、数字、专有词（人名地名），它们是回原文定位的钥匙。", to: { k: 0.2 }, dur: 2.6 },
      { cap: "带着关键词回原文定位，注意同义替换：近义词、词性变化、句式改写。", to: { k: 0.4 }, dur: 2.6 },
      { cap: "对比选项：把四个选项与定位句逐词对照，只认原文依据，不凭印象作答。", to: { k: 0.6 }, dur: 2.6 },
      { cap: "排除干扰项：无中生有、偷换概念、以偏概全、过度推断，逐一排除。", to: { k: 0.8 }, dur: 2.6 },
      { cap: "时间分配：每篇阅读控制在 6 到 7 分钟，先题后文、边读边定位，做完即走。", to: { k: 1 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);

      var FLOW = [
        { n: "1", c: MAIN, t: "圈关键词", d: "题干划出名词、数字、专有词，作定位钥匙。" },
        { n: "2", c: TEAL, t: "回原文定位", d: "关键词回原文找对应句，认同义替换。" },
        { n: "3", c: WARM, t: "对比选项", d: "选项与定位句逐词对照，只认原文依据。" },
        { n: "4", c: RED, t: "排除干扰项", d: "无中生有、偷换、以偏概全、过度推断。" },
        { n: "5", c: VIOLET, t: "时间分配", d: "每篇 6—7 分钟，先题后文、做完即走。" }
      ];

      function draw(s) {
        var fx = fit(st), u = fx.u;
        st.clear();
        var k = s.k;
        var q = seg(k, 0, 0.14), p = seg(k, 0.2, 0.34), o = seg(k, 0.42, 0.56);
        var xm = seg(k, 0.6, 0.74), tm = seg(k, 0.8, 0.94);
        var i, parts, ty;

        // 左：演示区
        var lx = 18, lw2 = 560;
        // 题干
        if (q > 0.001) {
          alpha(st, q, function () {
            st.box(fx.X(lx), fx.Y(14), lw2 * u, 88 * u, 12 * u, CARD, "rgba(78,168,222,0.5)");
            st.text("题干 · 圈关键词", fx.X(lx + 16), fx.Y(32), { size: 13 * u, color: MAIN, align: "left" });
            richLines(st, fx, lx + 16, 54, [
              { t: "What is the " },
              { t: "main reason", hl: true, color: WARM, hlColor: "rgba(255,209,102,0.22)" },
              { t: " for the " },
              { t: "decline of bee populations", hl: true, color: WARM, hlColor: "rgba(255,209,102,0.22)" },
              { t: " according to the passage?" }
            ], 12.5, "600", lw2 - 32, 18, "left", q);
          });
        }
        // 原文
        if (p > 0.001) {
          alpha(st, p, function () {
            st.box(fx.X(lx), fx.Y(116), lw2 * u, 112 * u, 12 * u, CARD, "rgba(46,196,182,0.4)");
            st.text("回原文定位 · 同义替换", fx.X(lx + 16), fx.Y(134), { size: 13 * u, color: TEAL, align: "left" });
            richLines(st, fx, lx + 16, 158, [
              { t: "The sharp " },
              { t: "decline", hl: true, color: TEAL, hlColor: "rgba(46,196,182,0.22)" },
              { t: " in bee populations is " },
              { t: "mainly caused by", hl: true, color: WARM, hlColor: "rgba(255,209,102,0.22)" },
              { t: " the widespread use of " },
              { t: "pesticides", hl: true, color: WARM, hlColor: "rgba(255,209,102,0.22)" },
              { t: ", rather than climate change alone." }
            ], 12, "600", lw2 - 32, 17, "left", p);
            st.text("题干 main reason ↔ 原文 mainly caused by（同义替换）", fx.X(lx + 16), fx.Y(206), { size: 11 * u, color: MUTE, align: "left" });
          });
        }
        // 选项
        if (o > 0.001) {
          alpha(st, o, function () {
            st.box(fx.X(lx), fx.Y(242), lw2 * u, 150 * u, 12 * u, CARD, "rgba(255,209,102,0.35)");
            st.text("对比选项 · 排除干扰", fx.X(lx + 16), fx.Y(260), { size: 13 * u, color: WARM, align: "left" });
            var opts = [
              { t: "A. Climate change", mark: "干扰：原文提到，但非主要原因", c: RED },
              { t: "B. The widespread use of pesticides", mark: "正确：同义替换 mainly caused by", c: TEAL },
              { t: "C. The loss of flowers", mark: "无中生有", c: RED },
              { t: "D. The rise in bee diseases", mark: "无中生有", c: RED }
            ];
            for (i = 0; i < 4; i++) {
              var oy = 282 + i * 27;
              st.text(opts[i].t, fx.X(lx + 16), fx.Y(oy), { size: 12 * u, color: opts[i].c, align: "left" });
              if (xm > 0.001) {
                alpha(st, xm, function (i) {
                  st.text("— " + opts[i].mark, fx.X(lx + 310), fx.Y(282 + i * 27), { size: 10.5 * u, color: opts[i].c === TEAL ? TEAL : MUTE, align: "left" });
                }.bind(null, i));
              }
            }
          });
        }
        // 时间分配
        if (tm > 0.001) {
          alpha(st, tm, function () {
            st.box(fx.X(lx), fx.Y(404), lw2 * u, 42 * u, 10 * u, CARD, "rgba(255,209,102,0.4)");
            st.text("时间分配：每篇 6—7 分钟，先题后文、边读边定位，做完即走。", fx.X(lx + 16), fx.Y(425), { size: 12 * u, color: WARM, align: "left" });
          });
        }

        // 右：五步流程图
        var rx = 592, rw2 = 630;
        st.box(fx.X(rx), fx.Y(14), rw2 * u, 432 * u, 12 * u, CARD, LINE);
        st.text("定位法五步", fx.X(rx + 18), fx.Y(34), { size: 15 * u, color: MAIN, align: "left" });

        var nodeH = 62, nodeGap = 12, ny0 = 56;
        // 箭头（随下一步出现）
        for (i = 0; i < 4; i++) {
          var fa = seg(k, 0.06 + (i + 1) * 0.18, 0.22 + (i + 1) * 0.18);
          if (fa > 0.001) {
            alpha(st, fa, function (i) {
              arrowU(st, fx, rx + rw2 / 2, ny0 + i * (nodeH + nodeGap) + nodeH, rx + rw2 / 2, ny0 + (i + 1) * (nodeH + nodeGap), { color: "#5b6b8c", width: 1.6, alen: 8 });
            }.bind(null, i));
          }
        }
        for (i = 0; i < 5; i++) {
          var fi = seg(k, 0.06 + i * 0.18, 0.22 + i * 0.18);
          if (fi > 0.001) {
            alpha(st, fi, function (i) {
              var ny = ny0 + i * (nodeH + nodeGap) + (1 - fi) * 8;
              var nn = FLOW[i];
              st.box(fx.X(rx + 16), fx.Y(ny), (rw2 - 32) * u, nodeH * u, 10 * u, "rgba(20,28,50,0.6)", nn.c);
              dotU(st, fx, rx + 40, ny + nodeH / 2, 11, nn.c, null);
              st.text(nn.n, fx.X(rx + 40), fx.Y(ny + nodeH / 2), { size: 13 * u, color: "#0a101d", weight: "700", align: "center" });
              st.text(nn.t, fx.X(rx + 62), fx.Y(ny + 20), { size: 14 * u, color: nn.c, align: "left" });
              st.text(nn.d, fx.X(rx + 62), fx.Y(ny + 42), { size: 11 * u, color: MUTE, align: "left" });
            }.bind(null, i));
          }
        }
      }

      return { draw: draw, dispose: st.dispose };
    }
  });
})();
