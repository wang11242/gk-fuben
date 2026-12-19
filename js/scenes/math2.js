/* 数学动画（二）：圆锥曲线、导数与切线、立体几何、三角函数图像、正态分布 */
(function () {
  var Anims = window.Anims;

  var FONT = '"Microsoft YaHei","PingFang SC",sans-serif';
  var MAIN = "#4ea8de", WARM = "#ffd166", TEAL = "#2ec4b6", RED = "#e76f51";
  var TEXT = "#e8eefc", MUTE = "#7f8fb0", AXIS = "#8fa3c8", GRID = "rgba(120,140,180,0.16)";

  function r2(v) { return Math.round(v * 100) / 100; }
  function s2(v) { return String(r2(v)); }
  function n2(v) { return (v < -0.005 ? "−" : "") + String(r2(Math.abs(v))); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ---------- 文字：自动避开画布边缘和已占位置 ----------
  function Lab(st) { this.st = st; this.rects = []; }
  Lab.prototype.reset = function () { this.rects = []; };
  Lab.prototype.reserve = function (x, y, w, h) { this.rects.push({ x: x, y: y, w: w, h: h }); };
  Lab.prototype.measure = function (s, size, weight) {
    var c = this.st.ctx;
    c.save();
    c.font = (weight || "600") + " " + size + "px " + FONT;
    var w = c.measureText(s).width;
    c.restore();
    return w;
  };
  Lab.prototype.hit = function (x, y, w, h) {
    for (var i = 0; i < this.rects.length; i++) {
      var r = this.rects[i];
      if (x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y) return true;
    }
    return false;
  };
  function placeAt(x, y, dir, tw, th, gap) {
    if (dir === "r") return { x: x + gap, y: y - th / 2 };
    if (dir === "l") return { x: x - gap - tw, y: y - th / 2 };
    if (dir === "t") return { x: x - tw / 2, y: y - gap - th };
    if (dir === "b") return { x: x - tw / 2, y: y + gap };
    if (dir === "tr") return { x: x + gap * 0.7, y: y - gap * 0.7 - th };
    if (dir === "tl") return { x: x - gap * 0.7 - tw, y: y - gap * 0.7 - th };
    if (dir === "br") return { x: x + gap * 0.7, y: y + gap * 0.7 };
    return { x: x - gap * 0.7 - tw, y: y + gap * 0.7 };
  }
  Lab.prototype.text = function (s, x, y, o) {
    o = o || {};
    var st = this.st, size = o.size || 13, pad = o.pad == null ? 6 : o.pad;
    var tw = this.measure(s, size, o.weight), th = size * 1.35, gap = o.gap == null ? 9 : o.gap;
    var anchors = [[x, y]].concat(o.anchors || []);
    var dirs = o.dirs || ["r", "l", "t", "b"];
    var best = null, fallback = null, i, j, p, inside;
    for (i = 0; i < anchors.length && !best; i++) {
      for (j = 0; j < dirs.length; j++) {
        p = placeAt(anchors[i][0], anchors[i][1], dirs[j], tw, th, gap);
        inside = p.x >= pad && p.x + tw <= st.w - pad && p.y >= pad && p.y + th <= st.h - pad;
        if (!inside) continue;
        if (!fallback) fallback = p;
        if (!this.hit(p.x, p.y, tw, th)) { best = p; break; }
      }
    }
    if (!best) best = fallback || placeAt(x, y, dirs[0], tw, th, gap);
    best.x = clamp(best.x, pad, Math.max(pad, st.w - pad - tw));
    best.y = clamp(best.y, pad, Math.max(pad, st.h - pad - th));
    this.rects.push({ x: best.x - 2, y: best.y - 2, w: tw + 4, h: th + 4 });
    if (o.bg) st.box(best.x - 5, best.y - 1, tw + 10, th + 2, 6, "rgba(10,16,29,0.74)", null);
    st.text(s, best.x, best.y + th / 2, { size: size, color: o.color || TEXT, weight: o.weight, align: "left" });
    return best;
  };

  // ---------- 信息面板 ----------
  function panel(st, x, y, lines, o) {
    o = o || {};
    var c = st.ctx, lh = o.lh || 20, padX = 10, padY = 8, w = 0, i;
    for (i = 0; i < lines.length; i++) {
      c.save();
      c.font = (lines[i].weight || "600") + " " + (lines[i].size || 13) + "px " + FONT;
      w = Math.max(w, c.measureText(lines[i].text).width);
      c.restore();
    }
    var bw = w + padX * 2, bh = lines.length * lh + padY * 2 - (lh - 15);
    var bx = o.align === "right" ? x - bw : x;
    var by = o.valign === "bottom" ? y - bh : y;
    bx = clamp(bx, 6, Math.max(6, st.w - bw - 6));
    by = clamp(by, 6, Math.max(6, st.h - bh - 6));
    if (o.avoid && o.avoid.length) {
      for (i = 0; i < o.avoid.length; i++) {
        var r = o.avoid[i];
        if (bx < r.x + r.w && bx + bw > r.x && by < r.y + r.h && by + bh > r.y) by = Math.min(st.h - bh - 6, r.y + r.h + 8);
      }
    }
    st.box(bx, by, bw, bh, 10, o.fill || "rgba(10,16,29,0.84)", o.stroke || "rgba(120,140,180,0.3)");
    for (i = 0; i < lines.length; i++) {
      st.text(lines[i].text, bx + padX, by + padY + lh * (i + 0.5) - 1,
        { size: lines[i].size || 13, color: lines[i].color || TEXT, weight: lines[i].weight });
    }
    return { x: bx, y: by, w: bw, h: bh };
  }

  // ---------- 坐标轴与网格 ----------
  function axes(st, o) {
    o = o || {};
    var w = st.w, h = st.h, c = st.ctx, i, v, px, py;
    var X = o.X || st.X, Y = o.Y || st.Y, lab = o.lab;
    var xmin = o.xmin == null ? st.xmin() : o.xmin, xmax = o.xmax == null ? st.xmax() : o.xmax;
    var ymin = o.ymin == null ? st.ymin() : o.ymin, ymax = o.ymax == null ? st.ymax() : o.ymax;
    var sx = o.stepX || 1, sy = o.stepY || 1;
    var xa = Math.ceil(xmin / sx - 1e-6) * sx, ya = Math.ceil(ymin / sy - 1e-6) * sy;

    for (i = 0; i < 400; i++) {
      v = xa + i * sx;
      if (v > xmax + 1e-6) break;
      px = X(v);
      st.line(px, 0, px, h, { color: Math.abs(v) < 1e-6 ? AXIS : GRID, width: Math.abs(v) < 1e-6 ? 1.6 : 1 });
    }
    for (i = 0; i < 400; i++) {
      v = ya + i * sy;
      if (v > ymax + 1e-6) break;
      py = Y(v);
      st.line(0, py, w, py, { color: Math.abs(v) < 1e-6 ? AXIS : GRID, width: Math.abs(v) < 1e-6 ? 1.6 : 1 });
    }

    var x0 = X(0), y0 = Y(0);
    var ly = (y0 > 8 && y0 < h - 24) ? y0 + 13 : h - 12;
    if (o.labels !== false) {
      for (i = 0; i < 400; i++) {
        v = xa + i * sx;
        if (v > xmax + 1e-6) break;
        if (Math.abs(v) < 1e-6) continue;
        px = X(v);
        if (px < 22 || px > w - 22) continue;
        var tx = o.fmtX ? o.fmtX(v) : n2(v);
        if (!tx) continue;
        st.text(tx, px, ly, { size: 11, color: MUTE, align: "center" });
        if (lab) lab.reserve(px - tx.length * 3.4 - 2, ly - 8, tx.length * 6.8 + 4, 16);
      }
      for (i = 0; i < 400; i++) {
        v = ya + i * sy;
        if (v > ymax + 1e-6) break;
        if (Math.abs(v) < 1e-6) continue;
        py = Y(v);
        if (py < 18 || py > h - 18) continue;
        var ty = o.fmtY ? o.fmtY(v) : n2(v);
        if (!ty) continue;
        if (x0 > 34 && x0 < w - 12) {
          st.text(ty, x0 - 8, py, { size: 11, color: MUTE, align: "right" });
          if (lab) lab.reserve(x0 - 10 - ty.length * 6.4, py - 8, ty.length * 6.4 + 4, 16);
        } else {
          st.text(ty, 6, py, { size: 11, color: MUTE, align: "left" });
        }
      }
    }

    c.save();
    c.fillStyle = AXIS;
    if (y0 > 10 && y0 < h - 10) {
      c.beginPath();
      c.moveTo(w - 4, y0); c.lineTo(w - 14, y0 - 5); c.lineTo(w - 14, y0 + 5);
      c.closePath(); c.fill();
      if (!lab || !lab.hit(w - 22, y0 - 22, 18, 16)) st.text("x", w - 8, y0 - 14, { size: 12, color: AXIS, align: "right" });
    }
    if (x0 > 10 && x0 < w - 10) {
      c.beginPath();
      c.moveTo(x0, 4); c.lineTo(x0 - 5, 14); c.lineTo(x0 + 5, 14);
      c.closePath(); c.fill();
      if (!lab || !lab.hit(x0 + 6, 6, 16, 16)) st.text("y", x0 + 10, 14, { size: 12, color: AXIS });
    }
    c.restore();
  }

  // ---------- 函数曲线 ----------
  function curve(st, fn, o) {
    o = o || {};
    var c = st.ctx, w = st.w, h = st.h;
    var X = o.X || st.X, Y = o.Y || st.Y;
    var xa = o.from == null ? st.xmin() : o.from, xb = o.to == null ? st.xmax() : o.to;
    var n = o.n || Math.max(160, Math.round(w / 2));
    c.save();
    c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.beginPath();
    var first = true, prev = 0;
    for (var i = 0; i <= n; i++) {
      var x = xa + (xb - xa) * i / n, y = fn(x);
      if (!isFinite(y)) { first = true; continue; }
      var px = X(x), py = Y(y);
      if (first) { c.moveTo(px, py); first = false; }
      else if (Math.abs(py - prev) > h * 3) c.moveTo(px, py);
      else c.lineTo(px, py);
      prev = py;
    }
    c.strokeStyle = o.color || MAIN;
    c.lineWidth = o.width || 3;
    c.lineJoin = "round"; c.lineCap = "round";
    if (o.dash) c.setLineDash(o.dash);
    if (o.glow !== false) { c.shadowColor = o.glow || o.color || MAIN; c.shadowBlur = o.blur || 12; }
    c.stroke();
    c.restore();
  }

  function fillBetween(st, fn, xa, xb, base, color, o) {
    o = o || {};
    var c = st.ctx, X = o.X || st.X, Y = o.Y || st.Y, n = o.n || 80;
    c.save();
    c.beginPath();
    c.moveTo(X(xa), Y(base));
    for (var i = 0; i <= n; i++) {
      var x = xa + (xb - xa) * i / n;
      c.lineTo(X(x), Y(fn(x)));
    }
    c.lineTo(X(xb), Y(base));
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.restore();
  }

  // =====================================================================
  // 1. 圆锥曲线
  // =====================================================================
  Anims.register({
    id: "conic",
    subject: "math",
    kind: "2d",
    title: "圆锥曲线：焦点、准线与离心率",
    brief: "椭圆、抛物线、双曲线其实是同一条曲线：到焦点的距离与到准线的距离之比恒等于离心率 e。",
    params: {
      e: { label: "离心率 e", min: 0, max: 1.6, step: 0.01, def: 0.6 },
      p: { label: "通径半长 p（决定曲线大小）", min: 0.6, max: 3, step: 0.1, def: 1.5 },
      show: { label: "标注（0 无 · 1 动点与距离比 · 2 焦点三角形）", min: 0, max: 2, step: 1, def: 0 }
    },
    steps: [
      { cap: "椭圆有两个焦点和两条准线。e = 0.6 时，曲线上任一点到焦点的距离都是到准线距离的 0.6 倍。", to: { e: 0.6, p: 1.5, show: 0 }, dur: 2.2 },
      { cap: "让 e 趋近 0：两个焦点向中心靠拢，准线越跑越远，椭圆越来越圆，圆是椭圆的特例。", to: { e: 0.05, p: 1.5, show: 0 }, dur: 3 },
      { cap: "e 增大到 1：椭圆被拉长到无穷远，变成抛物线，只剩一个焦点和一条准线。", to: { e: 1, p: 1.5, show: 0 }, dur: 3 },
      { cap: "e 超过 1：曲线断开成两支，成为双曲线，并且出现两条渐近线。", to: { e: 1.4, p: 1.5, show: 0 }, dur: 3 },
      { cap: "动点 M 在曲线上滑动：|MF₁| ÷ |MH| 始终等于 e，这就是圆锥曲线的统一定义。", to: { e: 0.6, p: 1.5, show: 1 }, dur: 2.6 },
      { cap: "高考常考：求标准方程、焦点三角形的面积、离心率范围。抓住 a、b、c 和 e = c ÷ a。", to: { e: 0.8, p: 1.5, show: 2 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var c = st.ctx;
      var lab = new Lab(st);
      var tm = 0;

      function strokeBranch(e, l, mx) {
        var th0 = 0, th1 = Math.PI * 2, n = 420;
        if (e >= 1) { var a0 = Math.acos(1 / e); th0 = a0 + 0.015; th1 = Math.PI * 2 - a0 - 0.015; }
        c.save();
        c.beginPath(); c.rect(0, 0, st.w, st.h); c.clip();
        c.beginPath();
        var first = true;
        for (var i = 0; i <= n; i++) {
          var th = th0 + (th1 - th0) * i / n;
          var den = 1 - e * Math.cos(th);
          if (den < 0.002) { first = true; continue; }
          var r = l / den;
          if (r > 400) { first = true; continue; }
          var px = st.X(mx - r * Math.cos(th)), py = st.Y(r * Math.sin(th));
          if (first) { c.moveTo(px, py); first = false; } else c.lineTo(px, py);
        }
        c.strokeStyle = MAIN; c.lineWidth = 3; c.lineJoin = "round";
        c.shadowColor = "rgba(78,168,222,0.85)"; c.shadowBlur = 12;
        c.stroke();
        c.restore();
      }

      function draw(s, dt) {
        var w = st.w, h = st.h;
        st.view.x0 = 0.5; st.view.y0 = 0;
        st.view.scale = Math.min(w / 18.5, h / 13);
        st.clear();
        lab.reset();
        tm += dt || 0;

        var e = s.e, l = s.p;
        var isPar = Math.abs(e - 1) < 0.004;
        var ee = isPar ? 1 : e;
        var d = 1 - ee * ee;
        var a = isPar ? 0 : l / Math.abs(d);
        var b = isPar ? 0 : l / Math.sqrt(Math.abs(d));
        var cc = a * ee;
        var x0 = isPar ? 0 : (ee < 1 ? cc : -cc);
        var show = s.show > 1.5 ? 2 : (s.show > 0.5 ? 1 : 0);
        var onScreen = function (xv) { return xv > st.xmin() + 0.15 && xv < st.xmax() - 0.15; };

        // 面板
        var kind, line2, line3;
        if (isPar) {
          kind = "抛物线　e = 1";
          line2 = "焦点 (0, 0)　准线 x = −" + s2(l);
          line3 = "标准方程：y² = 2p(x + p/2)，p = " + s2(l);
        } else if (ee < 0.02) {
          kind = "圆　e 趋近 0";
          line2 = "半径 a = " + s2(a);
          line3 = "标准方程：x² + y² = a²";
        } else {
          kind = (ee < 1 ? "椭圆　e = " : "双曲线　e = ") + s2(ee);
          line2 = "a = " + s2(a) + "　b = " + s2(b) + "　c = " + s2(cc);
          line3 = "标准方程：x²/a² " + (ee < 1 ? "+" : "−") + " y²/b² = 1（中心 (" + n2(x0) + ", 0)）";
        }
        var p1 = panel(st, 12, 12, [
          { text: kind, color: WARM, size: 15 },
          { text: line2, color: TEXT },
          { text: line3, color: TEXT }
        ]);
        lab.reserve(p1.x, p1.y, p1.w, p1.h);
        var p2 = panel(st, w - 12, 12, [
          { text: "离心率 e = |MF| ÷ |MH|", color: TEXT },
          { text: "e = " + s2(ee) + (isPar || ee < 0.02 ? "" : "　（= c ÷ a）"), color: WARM, size: 14 }
        ], { align: "right", avoid: [p1] });
        lab.reserve(p2.x, p2.y, p2.w, p2.h);

        axes(st, { lab: lab });

        // 渐近线
        if (ee > 1.02) {
          var kk = b / a;
          [-1, 1].forEach(function (sg) {
            st.line(st.X(x0 - 30), st.Y(sg * kk * -30), st.X(x0 + 30), st.Y(sg * kk * 30),
              { color: "rgba(231,111,81,0.45)", width: 1.2, dash: [10, 8] });
          });
          lab.text("渐近线 y = ±(b/a)(x − x₀)", st.X(x0 + 3), st.Y(kk * 3),
            { color: RED, size: 12, bg: true, dirs: ["r", "b", "l", "t"] });
        }

        // 准线
        if (ee >= 0.02) {
          [-l / ee, 2 * x0 + l / ee].forEach(function (xv, i) {
            if (!onScreen(xv)) return;
            var px = st.X(xv);
            st.line(px, 0, px, h, { color: "rgba(46,196,182,0.8)", width: 1.6, dash: [8, 6] });
            lab.text("准线" + (isPar ? "" : (i ? "₂" : "₁")) + " x = " + n2(xv), px, 0,
              { color: TEAL, size: 12, bg: true, dirs: ["r", "l"], anchors: [[px, 64], [px, h - 46], [px, h * 0.5]] });
          });
        }

        // 曲线
        strokeBranch(ee, l, 0);
        if (ee > 1) strokeBranch(ee, l, 2 * x0);

        // 焦点与中心
        if (!isPar && ee >= 0.02 && onScreen(x0)) {
          st.dot(st.X(x0), st.Y(0), 4, TEXT, null);
          lab.text("中心 O(" + n2(x0) + ", 0)", st.X(x0), st.Y(0),
            { color: TEXT, size: 12, bg: true, dirs: ["t", "b", "r", "l"], gap: 12 });
        }
        if (!isPar && ee >= 0.02 && onScreen(2 * x0)) {
          st.dot(st.X(2 * x0), st.Y(0), 6, WARM, "rgba(255,209,102,0.9)");
          lab.text("F₂(" + n2(2 * x0) + ", 0)", st.X(2 * x0), st.Y(0),
            { color: WARM, size: 12, bg: true, dirs: ["t", "b", "r", "l"], gap: 12 });
        }
        st.dot(st.X(0), st.Y(0), 6, WARM, "rgba(255,209,102,0.9)");
        lab.text("F₁(0, 0)", st.X(0), st.Y(0),
          { color: WARM, size: 12, bg: true, dirs: ["b", "t", "r", "l"], gap: 12 });

        // 动点 M
        if (show >= 1) {
          var thA = Math.PI - 1.0;
          if (ee >= 0.999) {
            var kmax = (1 - l / 5.2) / ee;
            if (kmax < 1) thA = Math.max(0.4, Math.PI - Math.acos(kmax) - 0.12);
          }
          var thM = Math.PI + thA * Math.sin(tm * 0.85);
          var rM = l / (1 - ee * Math.cos(thM));
          var Mx = rM * Math.cos(thM), My = rM * Math.sin(thM);
          var hasDir = ee >= 0.02;
          var dxl = hasDir ? -l / ee : 0;

          if (show === 2 && !isPar) {
            c.save();
            c.beginPath();
            c.moveTo(st.X(0), st.Y(0)); c.lineTo(st.X(Mx), st.Y(My)); c.lineTo(st.X(2 * x0), st.Y(0));
            c.closePath();
            c.fillStyle = "rgba(255,209,102,0.12)";
            c.fill();
            c.restore();
            st.line(st.X(2 * x0), st.Y(0), st.X(Mx), st.Y(My), { color: WARM, width: 2.2, glow: "rgba(255,209,102,0.7)" });
          }
          if (hasDir) {
            st.line(st.X(Mx), st.Y(My), st.X(dxl), st.Y(My), { color: TEAL, width: 2.2, glow: "rgba(46,196,182,0.7)" });
            st.dot(st.X(dxl), st.Y(My), 5, TEAL, "rgba(46,196,182,0.9)");
            lab.text("H", st.X(dxl), st.Y(My), { color: TEAL, size: 12, bg: true, dirs: ["l", "t", "b"], gap: 10 });
            lab.text("|MH| = " + s2(Math.abs(Mx - dxl)), st.X((Mx + dxl) / 2), st.Y(My),
              { color: TEAL, size: 12, bg: true, dirs: ["t", "b"], gap: 8 });
          }
          st.line(st.X(0), st.Y(0), st.X(Mx), st.Y(My), { color: RED, width: 2.4, glow: "rgba(231,111,81,0.7)" });
          st.dot(st.X(Mx), st.Y(My), 6.5, RED, "rgba(231,111,81,0.95)");
          lab.text("M", st.X(Mx), st.Y(My), { color: RED, size: 13, bg: true, dirs: ["r", "t", "b", "l"], gap: 11 });
          lab.text("|MF₁| = " + s2(rM), st.X(Mx / 2), st.Y(My / 2),
            { color: RED, size: 12, bg: true, dirs: ["r", "l", "t", "b"], gap: 8 });

          var rl = [];
          if (!hasDir) {
            rl.push({ text: "e = 0 时准线在无穷远，距离之比失去意义", color: MUTE });
          } else {
            rl.push({ text: "|MF₁| = " + s2(rM) + "　|MH| = " + s2(Math.abs(Mx - dxl)), color: TEXT });
            rl.push({ text: "|MF₁| ÷ |MH| = " + s2(rM / Math.abs(Mx - dxl)) + " = e", color: WARM });
          }
          if (show === 2) {
            if (isPar) {
              rl.push({ text: "抛物线只有一个焦点，没有焦点三角形", color: MUTE });
            } else {
              var mf2 = Math.sqrt((Mx - 2 * x0) * (Mx - 2 * x0) + My * My);
              rl.push({
                text: ee < 1 ? "|MF₁| + |MF₂| = " + s2(rM + mf2) + " = 2a"
                  : "||MF₁| − |MF₂|| = " + s2(Math.abs(rM - mf2)) + " = 2a", color: TEAL
              });
              rl.push({ text: "焦点三角形面积 S = c·|y_M| = " + s2(cc * Math.abs(My)), color: TEAL });
            }
          }
          var p3 = panel(st, 12, h - 12, rl, { valign: "bottom", avoid: [p1, p2] });
          lab.reserve(p3.x, p3.y, p3.w, p3.h);
        }
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // =====================================================================
  // 2. 导数与切线
  // =====================================================================
  Anims.register({
    id: "derivative",
    subject: "math",
    kind: "2d",
    title: "导数与切线：割线怎么变成切线",
    brief: "两点无限靠近时割线变成切线，切线斜率就是导数；导数的正负决定原函数的增减。",
    params: {
      x0: { label: "切点横坐标 x₀", min: -2.2, max: 2.2, step: 0.05, def: -1 },
      k: { label: "割线另一点横坐标 k", min: -2.4, max: 2.4, step: 0.05, def: 1.5 },
      cut: { label: "显示割线与切线", min: 0, max: 1, step: 1, def: 0 },
      show: { label: "导函数与单调性（0 无 · 1 导函数 · 2 单调区间）", min: 0, max: 2, step: 1, def: 0 }
    },
    steps: [
      { cap: "先看原函数 y = x³ − 3x：它过原点，在 x = −1 和 x = 1 处各有一个极值点。", to: { x0: -1, k: 1.5, cut: 0, show: 0 }, dur: 2.2 },
      { cap: "取 A(x₀, f(x₀)) 和 B(k, f(k)) 连成割线。割线斜率等于 Δy ÷ Δx。", to: { x0: -1, k: 1.5, cut: 1, show: 0 }, dur: 2.4 },
      { cap: "让 B 沿曲线滑向 A：k 越来越接近 x₀，割线斜率稳定到一个定值。", to: { x0: -1, k: -0.75, cut: 1, show: 0 }, dur: 3 },
      { cap: "当 k 与 x₀ 重合，割线就变成切线。切线的斜率就是导数 f′(x₀)。", to: { x0: -1, k: -1, cut: 1, show: 0 }, dur: 2.6 },
      { cap: "把每个点处的切线斜率描出来，得到导函数 y′ = 3x² − 3。", to: { x0: -1, k: -1, cut: 1, show: 1 }, dur: 2.6 },
      { cap: "f′(x) > 0 时 f 递增，f′(x) < 0 时 f 递减，f′(x) = 0 处是极值点。", to: { x0: -1, k: -1, cut: 1, show: 2 }, dur: 2.6 },
      { cap: "高考常考：求切线方程、求极值、证明不等式恒成立。套路是先求导再定号。", to: { x0: 1.6, k: 1.6, cut: 1, show: 2 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var lab = new Lab(st);

      function f(x) { return x * x * x - 3 * x; }
      function fp(x) { return 3 * x * x - 3; }

      function draw(s) {
        var w = st.w, h = st.h;
        st.view.x0 = 0; st.view.y0 = 0;
        st.view.scale = Math.min(w / 7.2, h / 8.8);
        st.clear();
        lab.reset();

        var x0 = s.x0, k = s.k;
        var cut = s.cut > 0.5;
        var show = s.show > 1.5 ? 2 : (s.show > 0.5 ? 1 : 0);
        var y0 = f(x0), yk = f(k), slopeT = fp(x0);
        var dk = k - x0, same = Math.abs(dk) < 0.02;
        var slopeS = same ? slopeT : (yk - y0) / dk;
        var xmin = st.xmin(), xmax = st.xmax();

        var pl = [{ text: "y = x³ − 3x", color: MAIN, size: 15 }];
        if (show >= 1) pl.push({ text: "y′ = 3x² − 3", color: TEAL, size: 15 });
        var p1 = panel(st, 12, 12, pl);
        lab.reserve(p1.x, p1.y, p1.w, p1.h);

        var pr = [];
        if (cut) {
          pr.push({ text: "A(" + n2(x0) + ", " + n2(y0) + ")" + (same ? "" : "　B(" + n2(k) + ", " + n2(yk) + ")"), color: TEXT });
          if (!same) pr.push({ text: "割线斜率 Δy/Δx = " + n2(slopeS), color: RED });
          pr.push({ text: "切线斜率 f′(x₀) = 3x₀² − 3 = " + n2(slopeT), color: WARM });
          pr.push({ text: "切线：y = " + n2(slopeT) + "(x − " + n2(x0) + ") + " + n2(y0), color: WARM });
        } else {
          pr.push({ text: "A(" + n2(x0) + ", " + n2(y0) + ")", color: TEXT });
          pr.push({ text: "拖动滑块改变 x₀，观察曲线在各处的走势", color: MUTE });
        }
        var p2 = panel(st, w - 12, 12, pr, { align: "right", avoid: [p1] });
        lab.reserve(p2.x, p2.y, p2.w, p2.h);

        axes(st, { lab: lab });

        // 单调区间着色
        if (show >= 2) {
          fillBetween(st, fp, xmin, -1, 0, "rgba(46,196,182,0.16)", { n: 60 });
          fillBetween(st, fp, -1, 1, 0, "rgba(231,111,81,0.16)", { n: 60 });
          fillBetween(st, fp, 1, xmax, 0, "rgba(46,196,182,0.16)", { n: 60 });
        }

        if (show >= 1) curve(st, fp, { color: TEAL, glow: "rgba(46,196,182,0.8)" });
        curve(st, f, { color: MAIN, glow: "rgba(78,168,222,0.85)" });

        if (show >= 2) {
          [-1, 1].forEach(function (xe) {
            st.line(st.X(xe), st.Y(0), st.X(xe), st.Y(f(xe)), { color: "rgba(255,209,102,0.5)", dash: [5, 5], width: 1.2 });
            st.dot(st.X(xe), st.Y(0), 4.5, TEAL, "rgba(46,196,182,0.9)");
            st.dot(st.X(xe), st.Y(f(xe)), 6, WARM, "rgba(255,209,102,0.9)");
          });
          lab.text("极大值 f(−1) = 2", st.X(-1), st.Y(2), { color: WARM, size: 12, bg: true, dirs: ["t", "l", "r"], gap: 11 });
          lab.text("极小值 f(1) = −2", st.X(1), st.Y(-2), { color: WARM, size: 12, bg: true, dirs: ["b", "r", "l"], gap: 11 });
        }

        if (cut) {
          // 切线
          st.line(st.X(xmin), st.Y(y0 + slopeT * (xmin - x0)), st.X(xmax), st.Y(y0 + slopeT * (xmax - x0)),
            { color: same ? WARM : "rgba(255,209,102,0.55)", width: same ? 2.6 : 1.8, dash: same ? null : [8, 6], glow: same ? "rgba(255,209,102,0.7)" : null });
          if (!same) {
            // 割线与直角三角形
            st.line(st.X(xmin), st.Y(y0 + slopeS * (xmin - x0)), st.X(xmax), st.Y(y0 + slopeS * (xmax - x0)),
              { color: RED, width: 2.2, glow: "rgba(231,111,81,0.6)" });
            if (Math.abs(dk) > 0.14) {
              st.line(st.X(x0), st.Y(y0), st.X(k), st.Y(y0), { color: "rgba(232,238,252,0.5)", dash: [4, 4], width: 1.2 });
              st.line(st.X(k), st.Y(y0), st.X(k), st.Y(yk), { color: "rgba(232,238,252,0.5)", dash: [4, 4], width: 1.2 });
              lab.text("Δx", st.X((x0 + k) / 2), st.Y(y0), { color: TEXT, size: 12, bg: true, dirs: ["b", "t"], gap: 7 });
              lab.text("Δy", st.X(k), st.Y((y0 + yk) / 2), { color: TEXT, size: 12, bg: true, dirs: ["r", "l"], gap: 7 });
            }
            st.dot(st.X(k), st.Y(yk), 6, RED, "rgba(231,111,81,0.9)");
            lab.text("B", st.X(k), st.Y(yk), { color: RED, size: 13, bg: true, dirs: ["r", "t", "b", "l"], gap: 11 });
          }
          if (show >= 1) {
            st.line(st.X(x0), st.Y(y0), st.X(x0), st.Y(slopeT), { color: "rgba(46,196,182,0.55)", dash: [5, 5], width: 1.3 });
            st.dot(st.X(x0), st.Y(slopeT), 5.5, TEAL, "rgba(46,196,182,0.9)");
            lab.text("f′(x₀) = " + n2(slopeT), st.X(x0), st.Y(slopeT), { color: TEAL, size: 12, bg: true, dirs: ["r", "l", "b", "t"], gap: 11 });
          }
          st.dot(st.X(x0), st.Y(y0), 6.5, WARM, "rgba(255,209,102,0.95)");
          lab.text("A", st.X(x0), st.Y(y0), { color: WARM, size: 13, bg: true, dirs: ["l", "t", "b", "r"], gap: 11 });
        } else {
          st.dot(st.X(x0), st.Y(y0), 6.5, WARM, "rgba(255,209,102,0.95)");
          lab.text("A(" + n2(x0) + ", " + n2(y0) + ")", st.X(x0), st.Y(y0), { color: WARM, size: 12, bg: true, dirs: ["l", "t", "b", "r"], gap: 11 });
        }

        if (show >= 2) {
          var p3 = panel(st, w / 2, h - 10, [
            { text: "■ f′ > 0 → f 递增：x < −1 或 x > 1　　■ f′ < 0 → f 递减：−1 < x < 1", color: TEXT }
          ], { align: "center", valign: "bottom", avoid: [p1, p2] });
          lab.reserve(p3.x, p3.y, p3.w, p3.h);
        }
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // =====================================================================
  // 3. 立体几何（3D）
  // =====================================================================
  Anims.register({
    id: "solid",
    subject: "math",
    kind: "3d",
    title: "立体几何：正方体、四棱锥与空间角",
    brief: "正方体的体对角线、三视图和外接球，再看四棱锥的高、体积与线面角。",
    params: {
      a: { label: "棱长 a", min: 1, max: 3, step: 0.1, def: 2 },
      h: { label: "高 h（四棱锥）", min: 0.5, max: 3, step: 0.1, def: 2 },
      mode: { label: "场景（0 正方体 · 1 三视图 · 2 四棱锥 · 3 线面角）", min: 0, max: 3, step: 1, def: 0 },
      show: { label: "显示外接球", min: 0, max: 1, step: 1, def: 0 }
    },
    steps: [
      { cap: "正方体的体对角线连接两个相对的顶点，长度是 √3a，它同时是外接球的直径。", to: { a: 2, h: 2, mode: 0, show: 0 }, dur: 2.4 },
      { cap: "三视图是正视图、侧视图、俯视图。正方体的三个视图都是边长为 a 的正方形。", to: { a: 2, mode: 1, show: 0 }, dur: 2.6 },
      { cap: "正方体的外接球球心在体对角线中点，半径 R = √3a ÷ 2。", to: { a: 2, mode: 0, show: 1 }, dur: 2.6 },
      { cap: "把正方体削成四棱锥：高 h 垂直于底面，体积 V = 底面积 × 高 ÷ 3。", to: { a: 2, h: 2, mode: 2, show: 0 }, dur: 2.6 },
      { cap: "求线面角：先找斜线在平面内的射影，再用法向量，sin θ = |n·v| ÷ (|n||v|)。", to: { a: 2, h: 2, mode: 3, show: 0 }, dur: 2.6 },
      { cap: "高考常考：体积、表面积、外接球半径和空间角。抓住高、斜线、射影三条线。", to: { a: 2, h: 2.4, mode: 2, show: 1 }, dur: 2.6 }
    ],
    init: function (stage) {
      var api3 = Scene3D.create(stage, {
        fov: 40, theta: 0.7, phi: 1.12, radius: 10, minRadius: 4, maxRadius: 24,
        target: [0, 0.9, 0], autoRotate: true, autoSpeed: 0.07
      });
      var THREE = api3.THREE;
      Anims.lights3d(api3, { size: 6, x: 5, y: 9, z: 6, sun: 1.05, hemi: 0.65 });

      var UP = new THREE.Vector3(0, 1, 0);
      var va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();

      function glowMat(color, o) {
        o = o || {};
        return new THREE.MeshStandardMaterial({
          color: color, roughness: 0.35, metalness: 0.15,
          emissive: color, emissiveIntensity: o.emi == null ? 0.3 : o.emi,
          transparent: true, opacity: 1
        });
      }
      function tube(color, r) {
        var m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 14, 1), glowMat(color));
        m.userData.r = r;
        api3.add(m);
        return m;
      }
      function setTube(m, p, q, r) {
        va.subVectors(q, p);
        var len = va.length();
        if (len < 1e-5) { m.visible = false; return; }
        m.position.copy(p).addScaledVector(va, 0.5);
        m.quaternion.setFromUnitVectors(UP, va.normalize());
        var rr = r == null ? m.userData.r : r;
        m.scale.set(rr, len, rr);
      }
      function ball(color, r) {
        var m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), glowMat(color, { emi: 0.4 }));
        m.userData.r = r;
        api3.add(m);
        return m;
      }
      function setBall(m, p, r) { m.position.copy(p); m.scale.setScalar(r == null ? m.userData.r : r); }
      function cone(color, r, len) {
        var m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 18), glowMat(color, { emi: 0.4 }));
        m.userData.r = r; m.userData.len = len;
        api3.add(m);
        return m;
      }
      function setCone(m, tip, dir) {
        var len = m.userData.len;
        m.position.copy(tip).addScaledVector(dir, -len / 2);
        m.quaternion.setFromUnitVectors(UP, dir);
        m.scale.set(m.userData.r, len, m.userData.r);
      }
      function arcLine(color, n) {
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((n + 1) * 3), 3));
        var ln = new THREE.Line(g, new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 1 }));
        ln.frustumCulled = false;
        api3.add(ln);
        return ln;
      }
      function setArc(ln, p0, u, v, r) {
        var pos = ln.geometry.attributes.position, n = pos.count - 1;
        var ang = Math.acos(clamp(u.dot(v), -1, 1));
        vc.copy(v).addScaledVector(u, -v.dot(u)).normalize();
        for (var i = 0; i <= n; i++) {
          var t = ang * i / n;
          pos.setXYZ(i,
            p0.x + r * (Math.cos(t) * u.x + Math.sin(t) * vc.x),
            p0.y + r * (Math.cos(t) * u.y + Math.sin(t) * vc.y),
            p0.z + r * (Math.cos(t) * u.z + Math.sin(t) * vc.z));
        }
        pos.needsUpdate = true;
      }
      function mkLabel(text, o) {
        o = o || {};
        var sp = api3.label(text, {
          size: o.size || 0.3, fontSize: 26,
          bg: o.bg || "rgba(12,17,30,0.84)",
          border: o.border || "rgba(120,140,180,0.45)",
          color: o.color || "#ffffff",
          anchor: o.anchor || "bottom",
          depthTest: false
        });
        api3.add(sp);
        return sp;
      }
      function setText(sp, t) {
        if (sp.userData.txt === t) return;
        sp.userData.txt = t;
        sp.setText(t);
      }
      function show(sp, v) {
        sp.visible = v > 0.03;
        if (sp.material) sp.material.opacity = clamp(v, 0, 1);
      }

      // 地面：只接阴影
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.38 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.02;
      floor.receiveShadow = true;
      api3.add(floor);
      var grid = new THREE.GridHelper(18, 18, 0x33456b, 0x1e2943);
      grid.position.y = -0.015;
      api3.add(grid);

      // 正方体
      var cubeGroup = new THREE.Group();
      api3.add(cubeGroup);
      var boxGeo = new THREE.BoxGeometry(1, 1, 1);
      boxGeo.translate(0, 0.5, 0);
      var cubeMat = new THREE.MeshStandardMaterial({
        color: 0x4ea8de, transparent: true, opacity: 0.3, roughness: 0.25, metalness: 0.15, depthWrite: false
      });
      var cube = new THREE.Mesh(boxGeo, cubeMat);
      cube.castShadow = true;
      cubeGroup.add(cube);
      var cubeEdgeMat = new THREE.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.95 });
      cubeGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), cubeEdgeMat));

      // 体对角线
      var diag = tube(0xffd166, 0.035);
      var diagDotA = ball(0xffd166, 0.07), diagDotB = ball(0xffd166, 0.07);

      // 三视图投影面（单位空间，随 a 缩放）
      var viewGroup = new THREE.Group();
      api3.add(viewGroup);
      var planeMat = new THREE.MeshBasicMaterial({
        color: 0x4ea8de, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false
      });
      var edgeMat2 = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
      var dashMat = new THREE.LineDashedMaterial({ color: 0xffd166, dashSize: 0.07, gapSize: 0.06, transparent: true, opacity: 0.7 });
      var OFF = 0.75;
      function mkPlane(px, py, pz, rx, ry) {
        var g = new THREE.Group();
        g.position.set(px, py, pz);
        g.rotation.set(rx, ry, 0);
        g.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), planeMat));
        var h = 0.5, pts = [new THREE.Vector3(-h, -h, 0), new THREE.Vector3(h, -h, 0), new THREE.Vector3(h, h, 0), new THREE.Vector3(-h, h, 0)];
        g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), edgeMat2));
        viewGroup.add(g);
      }
      mkPlane(0, 0.5, 0.5 + OFF, 0, 0);
      mkPlane(0.5 + OFF, 0.5, 0, 0, Math.PI / 2);
      mkPlane(0, 1 + OFF, 0, -Math.PI / 2, 0);
      (function () {
        var arr = [], z = 0.5 + OFF, x = 0.5 + OFF, y = 1 + OFF;
        [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]].forEach(function (p) {
          arr.push(p[0], p[1], 0.5, p[0], p[1], z);
          arr.push(0.5, p[1], p[0], x, p[1], p[0]);
          arr.push(p[0], 1, p[1], p[0], y, p[1]);
        });
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
        var ls = new THREE.LineSegments(g, dashMat);
        ls.computeLineDistances();
        viewGroup.add(ls);
      })();
      var lbFront = mkLabel("正视图", { border: "rgba(78,168,222,0.8)" });
      var lbSide = mkLabel("侧视图", { border: "rgba(78,168,222,0.8)" });
      var lbTop = mkLabel("俯视图", { border: "rgba(78,168,222,0.8)" });

      // 四棱锥（单位：底边 1、高 1）
      var pyrGroup = new THREE.Group();
      api3.add(pyrGroup);
      var PV = [[0, 1, 0], [-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5]];
      var pyrGeo = new THREE.BufferGeometry();
      (function () {
        var tri = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 1, 4, 3, 1, 3, 2], pos = [];
        tri.forEach(function (i) { pos.push(PV[i][0], PV[i][1], PV[i][2]); });
        pyrGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        pyrGeo.computeVertexNormals();
      })();
      var pyrMat = new THREE.MeshStandardMaterial({
        color: 0x2ec4b6, transparent: true, opacity: 0.42, roughness: 0.35, metalness: 0.1,
        side: THREE.DoubleSide, depthWrite: false
      });
      var pyr = new THREE.Mesh(pyrGeo, pyrMat);
      pyr.castShadow = true;
      pyrGroup.add(pyr);
      var pyrEdgeMat = new THREE.LineBasicMaterial({ color: 0xd8fff8, transparent: true, opacity: 0.95 });
      (function () {
        var arr = [];
        [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]].forEach(function (e) {
          arr.push(PV[e[0]][0], PV[e[0]][1], PV[e[0]][2], PV[e[1]][0], PV[e[1]][1], PV[e[1]][2]);
        });
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
        pyrGroup.add(new THREE.LineSegments(g, pyrEdgeMat));
      })();

      // 高、直角标记、顶点
      var heightTube = tube(0xffd166, 0.03);
      var rightAngle = arcLine(0xffd166, 2);
      var dotO = ball(0xe8eefc, 0.055);
      var dotS = ball(0xe8eefc, 0.055);
      var dotA = ball(0xe76f51, 0.07);

      // 线面角
      var edgeSA = tube(0xe76f51, 0.04);
      var projAO = tube(0x2ec4b6, 0.03);
      var normalTube = tube(0xffd166, 0.035);
      var normalCone = cone(0xffd166, 0.1, 0.28);
      var arcTheta = arcLine(0xffd166, 24);
      var arcN = arcLine(0x8fa3c8, 24);

      // 外接球
      var sphereMat = new THREE.MeshStandardMaterial({
        color: 0xffd166, transparent: true, opacity: 0, roughness: 0.15, metalness: 0.1, depthWrite: false
      });
      var sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), sphereMat);
      api3.add(sphere);
      var sphereCenter = ball(0xffd166, 0.06);
      var radiusTube = tube(0xffd166, 0.025);

      // 标签
      var lbDiag = mkLabel("体对角线 √3a", { border: "rgba(255,209,102,0.75)", color: "#ffe9a8" });
      var lbR = mkLabel("R = √3a/2", { border: "rgba(255,209,102,0.75)", color: "#ffe9a8" });
      var lbH = mkLabel("高 h", { border: "rgba(255,209,102,0.75)", color: "#ffe9a8" });
      var lbV = mkLabel("V = (1/3)a²h", { border: "rgba(46,196,182,0.8)" });
      var lbN = mkLabel("法向量 n", { border: "rgba(255,209,102,0.75)", color: "#ffe9a8" });
      var lbTheta = mkLabel("θ", { border: "rgba(255,209,102,0.75)", color: "#ffe9a8" });
      var lbSin = mkLabel("sin θ", { border: "rgba(46,196,182,0.8)", anchor: "top" });
      var lbS = mkLabel("S", { size: 0.24, bg: "rgba(78,168,222,0.9)" });
      var lbO = mkLabel("O", { size: 0.24, bg: "rgba(78,168,222,0.9)" });
      var lbA = mkLabel("A", { size: 0.24, bg: "rgba(231,111,81,0.92)" });

      var vis = { cube: 1, planes: 0, pyr: 0, ang: 0, ball: 0 };
      var lastMode = -1;

      function fly(md) {
        if (md === 1) api3.flyTo({ theta: 0.85, phi: 1.0, radius: 14, target: [0.3, 1.3, 0.3] });
        else if (md === 2) api3.flyTo({ theta: 0.65, phi: 1.15, radius: 10.5, target: [0, 1, 0] });
        else if (md === 3) api3.flyTo({ theta: 0.5, phi: 1.18, radius: 9.5, target: [0.3, 0.9, 0.3] });
        else api3.flyTo({ theta: 0.7, phi: 1.12, radius: 10, target: [0, 0.9, 0] });
      }

      function draw(s, dt) {
        dt = dt || 0.016;
        var a = s.a, h = s.h;
        var md = Math.round(s.mode), sh = s.show > 0.5;
        var kf = 1 - Math.exp(-dt * 7);
        function ease(name, target) { vis[name] += (target - vis[name]) * kf; }
        ease("cube", md <= 1 ? 1 : 0);
        ease("planes", md === 1 ? 1 : 0);
        ease("pyr", md >= 2 ? 1 : 0);
        ease("ang", md === 3 ? 1 : 0);
        ease("ball", sh && md !== 1 ? 1 : 0);
        if (md !== lastMode) { lastMode = md; fly(md); }

        var P1 = new THREE.Vector3(), P2 = new THREE.Vector3();
        var A = new THREE.Vector3(a / 2, 0, a / 2), S = new THREE.Vector3(0, h, 0), O = new THREE.Vector3(0, 0, 0);

        // 正方体
        cubeGroup.visible = vis.cube > 0.02;
        cubeGroup.scale.setScalar(a);
        cubeMat.opacity = 0.3 * vis.cube;
        cubeEdgeMat.opacity = 0.95 * vis.cube;

        var dOn = md === 0 ? vis.cube : 0;
        P1.set(-a / 2, 0, -a / 2); P2.set(a / 2, a, a / 2);
        setTube(diag, P1, P2);
        diag.material.opacity = dOn; diag.visible = dOn > 0.03;
        setBall(diagDotA, P1); setBall(diagDotB, P2);
        diagDotA.material.opacity = dOn; diagDotB.material.opacity = dOn;
        diagDotA.visible = diagDotB.visible = dOn > 0.03;
        setText(lbDiag, "体对角线 √3a = " + s2(Math.sqrt(3) * a));
        lbDiag.position.set(0, a / 2, 0);
        show(lbDiag, dOn);

        // 三视图
        viewGroup.visible = vis.planes > 0.02;
        viewGroup.scale.setScalar(a);
        planeMat.opacity = 0.2 * vis.planes;
        edgeMat2.opacity = 0.95 * vis.planes;
        dashMat.opacity = 0.7 * vis.planes;
        lbFront.position.set(0, a * 1.12, a * (0.5 + OFF));
        lbSide.position.set(a * (0.5 + OFF), a * 1.12, 0);
        lbTop.position.set(0, a * (1 + OFF) + 0.12, 0);
        show(lbFront, vis.planes); show(lbSide, vis.planes); show(lbTop, vis.planes);

        // 四棱锥
        pyrGroup.visible = vis.pyr > 0.02;
        pyrGroup.scale.set(a, h, a);
        pyrMat.opacity = 0.42 * vis.pyr;
        pyrEdgeMat.opacity = 0.95 * vis.pyr;

        setTube(heightTube, O, S);
        heightTube.material.opacity = vis.pyr; heightTube.visible = vis.pyr > 0.03;
        var ra = rightAngle.geometry.attributes.position, rs = Math.min(0.22, a * 0.12);
        ra.setXYZ(0, rs, 0.002, 0); ra.setXYZ(1, rs, 0.002, rs); ra.setXYZ(2, 0, 0.002, rs);
        ra.needsUpdate = true;
        rightAngle.material.opacity = vis.pyr; rightAngle.visible = vis.pyr > 0.03;
        setBall(dotO, O); setBall(dotS, S); setBall(dotA, A);
        [dotO, dotS].forEach(function (d) { d.material.opacity = vis.pyr; d.visible = vis.pyr > 0.03; });
        dotA.material.opacity = vis.ang; dotA.visible = vis.ang > 0.03;
        setText(lbH, "高 h = " + s2(h));
        lbH.position.set(0, h * 0.5, 0);
        show(lbH, vis.pyr * (1 - vis.ang));
        setText(lbV, "V = (1/3)a²h = " + s2(a * a * h / 3));
        lbV.position.set(0, h + 0.1, 0);
        show(lbV, vis.pyr * (1 - vis.ang));
        lbS.position.set(0, h + 0.08, 0);
        lbO.position.set(0, 0.06, 0);
        lbA.position.set(a / 2, 0.08, a / 2);
        show(lbS, vis.pyr * (1 - vis.ang)); show(lbO, vis.pyr); show(lbA, vis.ang);

        // 线面角
        setTube(edgeSA, A, S);
        setTube(projAO, O, A);
        P1.set(a / 2, 1.5, a / 2);
        setTube(normalTube, A, P1);
        setCone(normalCone, P1, UP);
        [edgeSA, projAO, normalTube, normalCone].forEach(function (m) {
          m.material.opacity = vis.ang; m.visible = vis.ang > 0.03;
        });
        var u1 = new THREE.Vector3().subVectors(S, A).normalize();
        var u2 = new THREE.Vector3().subVectors(O, A).normalize();
        setArc(arcTheta, A, u2, u1, Math.min(0.6, a * 0.3));
        setArc(arcN, A, UP, u1, Math.min(0.6, a * 0.3));
        arcTheta.material.opacity = vis.ang; arcTheta.visible = vis.ang > 0.03;
        arcN.material.opacity = vis.ang * 0.8; arcN.visible = vis.ang > 0.03;

        var theta = Math.atan(Math.sqrt(2) * h / a);
        var sinv = h / Math.sqrt(h * h + a * a / 2);
        var mid = new THREE.Vector3().copy(u2).add(u1).normalize();
        lbTheta.position.copy(A).addScaledVector(mid, Math.min(0.95, a * 0.48));
        setText(lbTheta, "θ = " + s2(theta * 180 / Math.PI) + "°");
        show(lbTheta, vis.ang);
        lbN.position.set(a / 2, 1.62, a / 2);
        show(lbN, vis.ang);
        setText(lbSin, "sin θ = |n·v| ÷ (|n||v|) = " + s2(sinv) + "，θ = " + s2(theta * 180 / Math.PI) + "°");
        lbSin.position.set(0, -0.35, 0);
        show(lbSin, vis.ang);

        // 外接球
        var R, cy;
        if (md <= 1) { R = Math.sqrt(3) * a / 2; cy = a / 2; }
        else { R = (h * h + a * a / 2) / (2 * h); cy = h - R; }
        sphere.visible = vis.ball > 0.02;
        sphere.scale.setScalar(R);
        sphere.position.set(0, cy, 0);
        sphereMat.opacity = 0.2 * vis.ball;
        P1.set(0, cy, 0);
        if (md <= 1) P2.set(a / 2, a, a / 2); else P2.set(a / 2, 0, a / 2);
        setTube(radiusTube, P1, P2);
        radiusTube.material.opacity = vis.ball; radiusTube.visible = vis.ball > 0.03;
        setBall(sphereCenter, P1);
        sphereCenter.material.opacity = vis.ball; sphereCenter.visible = vis.ball > 0.03;
        setText(lbR, md <= 1 ? "R = √3a/2 = " + s2(R) : "R = (h² + a²/2) ÷ 2h = " + s2(R));
        lbR.position.set((P1.x + P2.x) / 2, (P1.y + P2.y) / 2, (P1.z + P2.z) / 2);
        show(lbR, vis.ball);
      }

      return { draw: draw, dispose: function () { api3.dispose(); } };
    }
  });

  // =====================================================================
  // 4. 三角函数图像
  // =====================================================================
  Anims.register({
    id: "trig",
    subject: "math",
    kind: "2d",
    title: "三角函数图像：y = A·sin(ωx + φ)",
    brief: "A 管振幅，ω 管周期，φ 管左右平移；五点法是作图和反求解析式的基本功。",
    params: {
      A: { label: "振幅 A", min: 0.5, max: 3, step: 0.1, def: 1 },
      w: { label: "角频率 ω", min: 0.5, max: 3, step: 0.1, def: 1 },
      phi: { label: "初相 φ", min: -3.1, max: 3.1, step: 0.1, def: 0 },
      show: { label: "标注（0 无 · 1 五点法 · 2 五点法与反求）", min: 0, max: 2, step: 1, def: 0 }
    },
    steps: [
      { cap: "先看最基本的 y = sin x：过原点，最大值 1，最小值 −1，周期是 2π。", to: { A: 1, w: 1, phi: 0, show: 0 }, dur: 2.2 },
      { cap: "乘上 A：图像上下拉伸，A 是振幅，最大值变成 A，最小值变成 −A。", to: { A: 2, w: 1, phi: 0, show: 0 }, dur: 2.4 },
      { cap: "再乘上 ω：图像横向压缩，周期变成 T = 2π ÷ ω，ω 越大图像越密。", to: { A: 2, w: 2, phi: 0, show: 0 }, dur: 2.6 },
      { cap: "加上 φ：图像整体左右平移，平移量是 −φ ÷ ω，形状和周期都不变。", to: { A: 2, w: 2, phi: 1, show: 0 }, dur: 2.6 },
      { cap: "五点法：在一个周期内取相位 0、π/2、π、3π/2、2π 五个关键点，再连成光滑曲线。", to: { A: 2, w: 2, phi: 1, show: 1 }, dur: 2.6 },
      { cap: "高考常考由图像反求解析式：先读振幅 A，再由周期求 ω，最后由特殊点求 φ。", to: { A: 2.5, w: 1.5, phi: 0.8, show: 2 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var lab = new Lab(st);
      var PI = Math.PI;

      function fmtPi(v) {
        var n = Math.round(v / (PI / 2));
        if (n === 0 || Math.abs(v - n * PI / 2) > 1e-3) return "";
        var neg = n < 0;
        n = Math.abs(n);
        var num = n, den = 2;
        if (n % 2 === 0) { num = n / 2; den = 1; }
        return (neg ? "−" : "") + (num === 1 ? "π" : num + "π") + (den === 1 ? "" : "/" + den);
      }

      function draw(s) {
        var w = st.w, h = st.h;
        st.view.x0 = 0; st.view.y0 = 0;
        st.view.scale = Math.min(w / 13.5, h / 9.2);
        st.clear();
        lab.reset();

        var A = s.A, om = s.w, ph = s.phi;
        var show = s.show > 1.5 ? 2 : (s.show > 0.5 ? 1 : 0);
        var T = 2 * PI / om, xs = -ph / om;
        function g(x) { return A * Math.sin(om * x + ph); }

        var p1 = panel(st, 12, 12, [
          { text: "y = " + s2(A) + "·sin(" + s2(om) + "x " + (ph < 0 ? "− " : "+ ") + s2(Math.abs(ph)) + ")", color: MAIN, size: 15 },
          { text: "振幅 A = " + s2(A) + "　周期 T = 2π/ω = " + s2(T), color: TEXT },
          { text: "初相 φ = " + n2(ph) + "　平移 −φ/ω = " + n2(xs), color: TEXT }
        ]);
        lab.reserve(p1.x, p1.y, p1.w, p1.h);
        if (show === 2) {
          var p2 = panel(st, w - 12, 12, [
            { text: "由图像反求解析式", color: WARM, size: 14 },
            { text: "① 振幅 A = 最大值 = " + s2(A), color: TEXT },
            { text: "② 周期 T = " + s2(T) + " → ω = 2π/T = " + s2(om), color: TEXT },
            { text: "③ 上升沿与 x 轴交点 x₀ = " + n2(xs) + " → φ = −ωx₀", color: TEXT }
          ], { align: "right", avoid: [p1] });
          lab.reserve(p2.x, p2.y, p2.w, p2.h);
        }

        axes(st, { lab: lab, stepX: PI / 2, fmtX: fmtPi });

        // 参考曲线 y = sin x
        if (Math.abs(A - 1) > 0.01 || Math.abs(om - 1) > 0.01 || Math.abs(ph) > 0.01) {
          curve(st, function (x) { return Math.sin(x); }, { color: "rgba(143,163,200,0.55)", width: 1.6, dash: [6, 5], glow: false });
        }

        // 振幅线
        [1, -1].forEach(function (sg) {
          st.line(0, st.Y(sg * A), w, st.Y(sg * A), { color: "rgba(255,209,102,0.42)", dash: [7, 6], width: 1.3 });
          lab.text((sg > 0 ? "y = A = " : "y = −A = ") + s2(A), w - 14, st.Y(sg * A),
            { color: WARM, size: 12, bg: true, dirs: ["t", "b"], gap: 6 });
        });

        // 周期标记
        var yb = Math.max(-4.3, -A - 0.6);
        st.line(st.X(xs), st.Y(yb), st.X(xs + T), st.Y(yb), { color: TEAL, width: 2, glow: "rgba(46,196,182,0.6)" });
        st.line(st.X(xs), st.Y(yb) - 6, st.X(xs), st.Y(yb) + 6, { color: TEAL, width: 2 });
        st.line(st.X(xs + T), st.Y(yb) - 6, st.X(xs + T), st.Y(yb) + 6, { color: TEAL, width: 2 });
        lab.text("T = 2π/ω = " + s2(T), st.X(xs + T / 2), st.Y(yb), { color: TEAL, size: 12, bg: true, dirs: ["b", "t"], gap: 7 });

        // 相位起点
        st.line(st.X(xs), st.Y(yb), st.X(xs), st.Y(A + 0.6), { color: "rgba(231,111,81,0.6)", dash: [5, 5], width: 1.3 });
        lab.text("起点 x = −φ/ω = " + n2(xs), st.X(xs), st.Y(A + 0.6), { color: RED, size: 12, bg: true, dirs: ["t", "r", "l"], gap: 6 });

        curve(st, g, { color: MAIN, glow: "rgba(78,168,222,0.85)" });

        // 五点法
        if (show >= 1) {
          for (var i = 0; i <= 4; i++) {
            var pph = i * PI / 2;
            var px = (pph - ph) / om, py = A * Math.sin(pph);
            st.line(st.X(px), st.Y(0), st.X(px), st.Y(py), { color: "rgba(255,209,102,0.45)", dash: [4, 4], width: 1.2 });
            st.dot(st.X(px), st.Y(py), 5.5, WARM, "rgba(255,209,102,0.9)");
            lab.text("(" + n2(px) + ", " + n2(py) + ")", st.X(px), st.Y(py), {
              color: WARM, size: 12, bg: true, gap: 10,
              dirs: i === 1 ? ["t", "r", "l"] : (i === 3 ? ["b", "r", "l"] : ["t", "b", "r", "l"])
            });
          }
        }
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // =====================================================================
  // 5. 概率与正态分布
  // =====================================================================
  Anims.register({
    id: "prob",
    subject: "math",
    kind: "2d",
    title: "正态分布：μ、σ 与 3σ 原则",
    brief: "μ 决定曲线位置，σ 决定胖瘦；落在 μ±σ、μ±2σ、μ±3σ 内的概率约为 68.3%、95.4%、99.7%。",
    params: {
      mu: { label: "均值 μ", min: -3, max: 3, step: 0.1, def: 0 },
      sigma: { label: "标准差 σ", min: 0.4, max: 2.5, step: 0.1, def: 1 },
      show: { label: "标注（0 无 · 1 3σ 区间 · 2 3σ 区间与高考提示）", min: 0, max: 2, step: 1, def: 0 }
    },
    steps: [
      { cap: "正态曲线是一条钟形曲线：中间高、两边低，关于直线 x = μ 左右对称。", to: { mu: 0, sigma: 1, show: 0 }, dur: 2.2 },
      { cap: "σ 越小，曲线越瘦越高；σ 越大，曲线越胖越矮。曲线下的面积始终等于 1。", to: { mu: 0, sigma: 0.6, show: 0 }, dur: 2.6 },
      { cap: "μ 只管左右平移：μ 变大，曲线整体右移，形状和高度都不变。", to: { mu: 1.5, sigma: 0.6, show: 0 }, dur: 2.6 },
      { cap: "3σ 原则：落在 μ±σ 内约占 68.3%，μ±2σ 内约占 95.4%，μ±3σ 内约占 99.7%。", to: { mu: 0, sigma: 1, show: 1 }, dur: 2.6 },
      { cap: "高考常考：求概率、估计人数、由对称性反求 μ 或 σ。先把 X 标准化成 Z = (X − μ) ÷ σ。", to: { mu: 1, sigma: 1.5, show: 2 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var c = st.ctx;
      var lab = new Lab(st);

      function draw(s) {
        var w = st.w, h = st.h;
        var top = 78, bot = 44;
        st.view.x0 = 0; st.view.y0 = 0;
        st.view.scale = w / 17;
        var sy = (h - top - bot) / 1.08;
        function Y(y) { return h - bot - y * sy; }
        st.clear();
        lab.reset();

        var mu = s.mu, sg = s.sigma;
        var show = s.show > 1.5 ? 2 : (s.show > 0.5 ? 1 : 0);
        var peak = 1 / (sg * Math.sqrt(2 * Math.PI));
        function phi(x) { var z = (x - mu) / sg; return Math.exp(-0.5 * z * z) * peak; }
        function std(x) { return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI); }
        var xmin = st.xmin(), xmax = st.xmax();

        var p1 = panel(st, 12, 12, [
          { text: "X ~ N(" + n2(mu) + ", " + s2(sg * sg) + ")", color: MAIN, size: 15 },
          { text: "峰值 1/(σ√(2π)) = " + s2(peak), color: TEXT }
        ]);
        lab.reserve(p1.x, p1.y, p1.w, p1.h);
        if (show === 2) {
          var p2 = panel(st, w - 12, 12, [
            { text: "高考怎么考", color: WARM, size: 14 },
            { text: "① 求概率：P(X ≤ a) = Φ((a − μ) ÷ σ)", color: TEXT },
            { text: "② 估计人数：人数 = 总数 × P", color: TEXT },
            { text: "③ 反求参数：P(X ≥ μ+a) = P(X ≤ μ−a)", color: TEXT }
          ], { align: "right", avoid: [p1] });
          lab.reserve(p2.x, p2.y, p2.w, p2.h);
        }

        axes(st, { lab: lab, Y: Y, ymin: -0.05, ymax: 1.08, stepY: 0.2, fmtY: function (v) { return s2(v); } });

        // 曲线下面积
        var grd = c.createLinearGradient(0, Y(peak), 0, Y(0));
        grd.addColorStop(0, "rgba(78,168,222,0.40)");
        grd.addColorStop(1, "rgba(78,168,222,0.06)");
        fillBetween(st, phi, xmin, xmax, 0, grd, { Y: Y, n: 220 });

        // 3σ 区间
        if (show >= 1) {
          [[3, "rgba(231,111,81,0.20)"], [2, "rgba(255,209,102,0.20)"], [1, "rgba(46,196,182,0.28)"]].forEach(function (b) {
            fillBetween(st, phi, mu - b[0] * sg, mu + b[0] * sg, 0, b[1], { Y: Y, n: 80 });
          });
        }

        // 标准正态参考
        if (Math.abs(mu) > 0.01 || Math.abs(sg - 1) > 0.01) {
          curve(st, std, { color: "rgba(143,163,200,0.6)", width: 1.6, dash: [6, 5], glow: false, Y: Y });
          lab.text("标准正态 N(0, 1)", st.X(-1), Y(std(-1)), { color: MUTE, size: 12, bg: true, dirs: ["l", "t", "b"], gap: 8 });
        }

        curve(st, phi, { color: MAIN, glow: "rgba(78,168,222,0.85)", Y: Y, n: 320 });

        // σ 分界
        var marks = show >= 1 ? [1, 2, 3] : [1];
        marks.forEach(function (n) {
          [-1, 1].forEach(function (sg2) {
            var xv = mu + sg2 * n * sg;
            if (xv < xmin || xv > xmax) return;
            st.line(st.X(xv), Y(0), st.X(xv), Y(phi(xv)), { color: "rgba(232,238,252,0.4)", dash: [4, 4], width: 1.1 });
            if (n === 1) st.dot(st.X(xv), Y(phi(xv)), 5, TEAL, "rgba(46,196,182,0.9)");
            lab.text((sg2 < 0 ? "μ−" : "μ+") + (n === 1 ? "σ" : n + "σ"), st.X(xv), Y(phi(xv)),
              { color: n === 1 ? TEAL : TEXT, size: 12, bg: true, dirs: ["t", sg2 < 0 ? "l" : "r", "b"], gap: 7 });
          });
        });

        // 均值与峰值
        st.line(st.X(mu), Y(0), st.X(mu), Y(peak), { color: WARM, width: 2, dash: [6, 5] });
        st.dot(st.X(mu), Y(peak), 6, WARM, "rgba(255,209,102,0.95)");
        lab.text("μ = " + n2(mu), st.X(mu), Y(peak), { color: WARM, size: 13, bg: true, dirs: ["t", "r", "l"], gap: 9 });

        // 概率标注
        if (show >= 1) {
          lab.text("68.3%", st.X(mu), Y(peak * 0.45), { color: TEAL, size: 13, bg: true, dirs: ["r", "l", "t", "b"], gap: 6 });
          lab.text("95.4%", st.X(mu + 1.5 * sg), Y(phi(mu + 1.5 * sg)), { color: WARM, size: 12, bg: true, dirs: ["t", "r", "l", "b"], gap: 7 });
          lab.text("99.7%", st.X(mu + 2.5 * sg), Y(phi(mu + 2.5 * sg)), { color: RED, size: 12, bg: true, dirs: ["t", "r", "l", "b"], gap: 7 });
        }
      }

      return { draw: draw, dispose: st.dispose };
    }
  });
})();
