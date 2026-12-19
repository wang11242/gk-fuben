(function () {
  var Anims = window.Anims;

  var FONT = '"Microsoft YaHei","PingFang SC","Hiragino Sans GB","Noto Sans CJK SC",sans-serif';
  var C = {
    blue: "#4ea8de", yellow: "#ffd166", teal: "#2ec4b6", red: "#e76f51",
    ink: "#e8eefc", mut: "#8fa3c8", dim: "#5b6b8c",
    card: "rgba(18,26,46,0.72)", cardLine: "rgba(110,132,176,0.5)"
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sum(a) { var s = 0, i; for (i = 0; i < a.length; i++) s += a[i]; return Math.round(s); }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // 圆角卡片：fill/stroke/glow/dash 均可选
  function card(st, x, y, w, h, o) {
    o = o || {};
    var c = st.ctx;
    c.save();
    roundRect(c, x, y, w, h, o.r == null ? 10 : o.r);
    if (o.fill) { c.fillStyle = o.fill; c.fill(); }
    if (o.stroke) {
      if (o.glow) { c.shadowColor = o.stroke; c.shadowBlur = o.glow; }
      c.strokeStyle = o.stroke;
      c.lineWidth = o.lw == null ? 1.4 : o.lw;
      if (o.dash) c.setLineDash(o.dash);
      c.stroke();
    }
    c.restore();
  }

  // 单行文本，基线 top 便于定位
  function ttext(st, s, x, y, o) {
    o = o || {};
    var c = st.ctx;
    c.save();
    c.font = (o.weight || "600") + " " + (o.size || 13) + "px " + FONT;
    c.fillStyle = o.color || C.ink;
    c.textAlign = o.align || "left";
    c.textBaseline = o.base || "top";
    if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = 8; }
    c.fillText(String(s), x, y);
    c.restore();
  }

  // 自动换行
  function wrap(st, text, maxW, size, weight) {
    var c = st.ctx;
    c.save();
    c.font = (weight || "400") + " " + (size || 12) + "px " + FONT;
    var out = [], cur = "", i;
    for (i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (cur && c.measureText(cur + ch).width > maxW) { out.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) out.push(cur);
    c.restore();
    return out;
  }

  // 多行文本，返回占用高度
  function vlines(st, arr, x, y, o) {
    o = o || {};
    var c = st.ctx;
    c.save();
    c.textAlign = o.align || "left";
    c.textBaseline = "top";
    var yy = y, i, size = o.size || 12;
    for (i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (typeof it === "string") it = { t: it };
      c.font = (it.w || o.weight || "400") + " " + (it.s || size) + "px " + FONT;
      c.fillStyle = it.c || o.color || C.ink;
      c.fillText(it.t, x, yy);
      yy += (it.s || size) * (o.lh || 1.5);
    }
    c.restore();
    return yy - y;
  }

  // 直线箭头
  function arrow(st, x1, y1, x2, y2, o) {
    o = o || {};
    var c = st.ctx;
    c.save();
    c.strokeStyle = o.color || C.dim;
    c.fillStyle = o.color || C.dim;
    c.lineWidth = o.width || 1.6;
    c.lineCap = "round";
    if (o.dash) c.setLineDash(o.dash);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.setLineDash([]);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = o.size == null ? 8 : o.size;
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - s * Math.cos(ang - 0.4), y2 - s * Math.sin(ang - 0.4));
    c.lineTo(x2 - s * Math.cos(ang + 0.4), y2 - s * Math.sin(ang + 0.4));
    c.closePath();
    c.fill();
    c.restore();
  }

  // 曲线箭头（用于回环关系）
  function carrow(st, x1, y1, x2, y2, cx, cy, o) {
    o = o || {};
    var c = st.ctx;
    c.save();
    c.strokeStyle = o.color || C.dim;
    c.fillStyle = o.color || C.dim;
    c.lineWidth = o.width || 1.5;
    c.lineCap = "round";
    if (o.dash) c.setLineDash(o.dash);
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke();
    c.setLineDash([]);
    var tx = x2 - cx, ty = y2 - cy, ang = Math.atan2(ty, tx), s = o.size == null ? 8 : o.size;
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - s * Math.cos(ang - 0.4), y2 - s * Math.sin(ang - 0.4));
    c.lineTo(x2 - s * Math.cos(ang + 0.4), y2 - s * Math.sin(ang + 0.4));
    c.closePath();
    c.fill();
    c.restore();
  }

  // ================= 1. 气候类型判读 =================
  var CLIM = [
    { name: "热带雨林气候", zone: "热带",
      t: [26, 26, 26, 27, 27, 26, 26, 26, 26, 27, 26, 26],
      p: [220, 180, 230, 250, 240, 210, 200, 210, 220, 230, 240, 230],
      region: "赤道附近（亚马孙平原、刚果盆地、马来群岛）", season: "全年高温多雨，降水均匀" },
    { name: "热带季风气候", zone: "热带",
      t: [22, 24, 27, 30, 31, 29, 28, 28, 27, 26, 24, 22],
      p: [5, 8, 15, 40, 180, 300, 320, 280, 200, 80, 20, 8],
      region: "印度半岛、中南半岛", season: "旱雨两季分明，6—9月为雨季" },
    { name: "热带草原气候", zone: "热带",
      t: [21, 23, 26, 29, 30, 28, 26, 26, 27, 27, 24, 22],
      p: [3, 6, 20, 60, 140, 240, 260, 200, 120, 40, 10, 4],
      region: "热带雨林南北两侧（非洲、巴西高原）", season: "干湿两季分明，夏半年为湿季" },
    { name: "热带沙漠气候", zone: "热带",
      t: [16, 18, 22, 27, 30, 32, 32, 31, 29, 25, 20, 16],
      p: [3, 2, 2, 1, 1, 0, 0, 1, 2, 3, 4, 3],
      region: "回归线附近大陆内部和西岸（撒哈拉、阿拉伯半岛）", season: "全年炎热干燥" },
    { name: "亚热带季风气候", zone: "亚热带",
      t: [5, 7, 12, 18, 23, 27, 30, 29, 25, 19, 12, 7],
      p: [50, 60, 90, 110, 150, 200, 180, 160, 120, 80, 60, 45],
      region: "中国秦岭—淮河以南、日本南部、美国东南部", season: "夏雨为主，雨热同期" },
    { name: "地中海气候", zone: "亚热带",
      t: [8, 9, 12, 15, 19, 24, 27, 27, 23, 18, 13, 10],
      p: [80, 70, 60, 45, 30, 15, 5, 10, 30, 70, 90, 95],
      region: "南北纬30°—40°大陆西岸（地中海沿岸、美国加州）", season: "冬季温和多雨，夏季炎热干燥" },
    { name: "温带海洋性气候", zone: "温带",
      t: [4, 4, 7, 10, 14, 17, 19, 19, 16, 12, 8, 5],
      p: [60, 50, 55, 50, 55, 50, 55, 60, 60, 70, 70, 65],
      region: "南北纬40°—60°大陆西岸（西欧、新西兰）", season: "全年温和湿润，降水均匀" },
    { name: "温带季风气候", zone: "温带",
      t: [-4, -1, 6, 14, 20, 25, 27, 26, 20, 13, 4, -2],
      p: [5, 8, 12, 25, 45, 80, 160, 140, 50, 25, 12, 6],
      region: "中国秦岭—淮河以北、朝鲜半岛、日本北部", season: "夏雨集中，雨热同期" },
    { name: "温带大陆性气候", zone: "温带",
      t: [-10, -6, 2, 11, 18, 23, 26, 24, 17, 9, -1, -8],
      p: [8, 10, 15, 20, 30, 40, 45, 40, 25, 18, 12, 9],
      region: "温带大陆内部（中亚、蒙古、北美内陆）", season: "全年少雨，冬寒夏热，年较差大" },
    { name: "亚寒带针叶林气候", zone: "亚寒带",
      t: [-26, -24, -15, -4, 4, 11, 13, 11, 4, -4, -15, -23],
      p: [10, 10, 12, 20, 35, 55, 60, 55, 40, 25, 15, 12],
      region: "北纬50°—70°亚欧大陆和北美北部", season: "冬季漫长严寒，夏季短促温和" },
    { name: "寒带气候（苔原/冰原）", zone: "寒带",
      t: [-30, -28, -24, -16, -5, 3, 7, 6, 0, -10, -20, -27],
      p: [8, 8, 9, 10, 15, 20, 22, 20, 16, 12, 10, 9],
      region: "极地附近（北冰洋沿岸、南极大陆、格陵兰）", season: "终年严寒，降水稀少" }
  ];

  Anims.register({
    id: "climate",
    subject: "geo",
    kind: "2d",
    title: "气候类型判读：以温定带、以水定型",
    brief: "一张气温降水图先定带再定型，走完 11 种气候，再看高考怎么考。",
    params: {
      t: { label: "气候类型（0—10，共 11 种）", min: 0, max: 10, step: 1, def: 0 }
    },
    steps: [
      { cap: "先以温定带：看最冷月均温。高于15℃是热带，0—15℃是亚热带或温带海洋性，0℃以下是温带及寒带。", to: { t: 0 }, dur: 2.4 },
      { cap: "再以水定型：看降水总量与季节分配。地中海气候冬雨夏干、雨热不同期，和亚热带季风的夏雨同期正好相反。", to: { t: 5 }, dur: 2.4 },
      { cap: "热带雨林气候终年高温多雨，最冷月也在15℃以上，降水均匀，分布在赤道附近。", to: { t: 0 }, dur: 2.2 },
      { cap: "热带季风气候旱雨两季分明，夏季风带来丰沛降水，主要分布在印度半岛和中南半岛。", to: { t: 1 }, dur: 2.2 },
      { cap: "热带草原气候干湿两季分明，夏半年是湿季，分布在热带雨林南北两侧，典型如非洲草原。", to: { t: 2 }, dur: 2.2 },
      { cap: "热带沙漠气候终年炎热干燥，年降水极少，分布在回归线附近的大陆内部和西岸。", to: { t: 3 }, dur: 2.2 },
      { cap: "亚热带季风气候夏季高温多雨、冬季温和少雨，雨热同期，分布在中国秦岭淮河以南等地。", to: { t: 4 }, dur: 2.2 },
      { cap: "地中海气候夏季炎热干燥、冬季温和多雨，雨热不同期，分布在南北纬30—40度大陆西岸。", to: { t: 5 }, dur: 2.2 },
      { cap: "温带海洋性气候全年温和湿润、降水均匀，最冷月在0℃以上，分布在中纬大陆西岸。", to: { t: 6 }, dur: 2.2 },
      { cap: "温带季风气候夏季高温多雨、冬季寒冷干燥，雨热同期，分布在中国北方、朝鲜半岛等地。", to: { t: 7 }, dur: 2.2 },
      { cap: "温带大陆性气候冬寒夏热、年较差大、降水少，分布在大陆内部，如中亚、蒙古等地。", to: { t: 8 }, dur: 2.2 },
      { cap: "亚寒带针叶林气候冬季漫长严寒、夏季短促，最热月约10—15℃，分布在亚欧大陆北部。", to: { t: 9 }, dur: 2.2 },
      { cap: "寒带气候终年严寒、降水稀少，分苔原和冰原两类，分布在南极大陆和北冰洋沿岸。", to: { t: 10 }, dur: 2.2 },
      { cap: "高考怎么考：给气温降水图先定带再定型，析成因，再比较两地差异，最后写分布区。", to: { t: 5 }, dur: 2.4 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var clock = 0;

      function draw(state, dt) {
        clock += dt;
        var w = st.w, h = st.h;
        st.clear();

        // 参数插值：在相邻两种气候之间平滑过渡
        var tf = clamp(state.t, 0, 10);
        var i0 = Math.floor(tf), i1 = Math.min(10, i0 + 1), f = tf - i0;
        var temps = [], precs = [], m;
        for (m = 0; m < 12; m++) {
          temps[m] = lerp(CLIM[i0].t[m], CLIM[i1].t[m], f);
          precs[m] = lerp(CLIM[i0].p[m], CLIM[i1].p[m], f);
        }
        var cl = f < 0.5 ? CLIM[i0] : CLIM[i1];
        var coldest = Math.min.apply(null, temps);
        var ann = sum(precs);

        // 顶部口诀
        ttext(st, "口诀：以温定带 → 以水定型 → 定名称 → 析成因 · 比分布", 16, 18, { size: 11, color: C.mut });
        ttext(st, "当前：" + cl.name, w - 16, 18, { size: 12, color: C.yellow, align: "right" });

        // 图表区域
        var PL = 20, PR = Math.max(300, Math.round(w * 0.52)), PT = 48, PB = h - 56;
        var plotH = PB - PT;
        var T0 = -32, T1 = 34, P0 = 0, P1 = 320;
        function yT(v) { return PB - (v - T0) / (T1 - T0) * plotH; }
        function yP(v) { return PB - (v - P0) / (P1 - P0) * plotH; }
        function xM(mm) { return PL + (mm - 0.5) / 12 * (PR - PL); }

        card(st, PL - 10, PT - 8, PR - PL + 20, PB - PT + 16, { r: 12, fill: "rgba(16,24,44,0.45)", stroke: "rgba(110,132,176,0.35)" });

        // 气温参考线
        var gridT = [-20, -10, 10, 20, 30];
        gridT.forEach(function (tv) {
          st.line(PL, yT(tv), PR, yT(tv), { color: "rgba(120,140,180,0.14)", width: 1 });
        });
        st.line(PL, yT(0), PR, yT(0), { color: "rgba(46,196,182,0.6)", dash: [7, 5], width: 1.5, glow: "rgba(46,196,182,0.5)", blur: 6 });
        ttext(st, "0℃线（最冷月）", PL + 6, yT(0) - 15, { size: 10, color: C.teal });
        st.line(PL, yT(15), PR, yT(15), { color: "rgba(255,209,102,0.6)", dash: [7, 5], width: 1.5, glow: "rgba(255,209,102,0.5)", blur: 6 });
        ttext(st, "15℃线（最冷月）", PL + 6, yT(15) + 5, { size: 10, color: C.yellow });

        // 降水柱状
        var barW = (PR - PL) / 12 * 0.42;
        var pmax = Math.max.apply(null, precs);
        for (m = 1; m <= 12; m++) {
          var pv = precs[m - 1];
          var xc = xM(m), ytop = yP(pv);
          st.box(xc - barW / 2, ytop, barW, PB - ytop, 2, pv >= pmax - 0.001 ? "rgba(46,196,182,0.6)" : "rgba(46,196,182,0.32)", null);
        }

        // 气温曲线
        var c = st.ctx;
        c.save();
        c.beginPath();
        for (m = 1; m <= 12; m++) {
          var px = xM(m), py = yT(temps[m - 1]);
          if (m === 1) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.strokeStyle = C.blue;
        c.lineWidth = 2.6;
        c.lineJoin = "round";
        c.shadowColor = "rgba(78,168,222,0.85)";
        c.shadowBlur = 10;
        c.stroke();
        c.restore();
        for (m = 1; m <= 12; m++) st.dot(xM(m), yT(temps[m - 1]), 2.4, C.blue, "rgba(78,168,222,0.8)");

        // 最冷月标注
        var cm = temps.indexOf(coldest) + 1;
        var cx0 = xM(cm), cy0 = yT(coldest);
        st.dot(cx0, cy0, 5, C.red, "rgba(231,111,81,0.9)");
        var labY = cy0 < PT + 46 ? cy0 + 20 : cy0 - 14;
        var lx0 = clamp(cx0, PL + 34, PR - 34);
        ttext(st, "最冷月 " + Math.round(coldest) + "℃", lx0, labY, { size: 11, color: C.red, align: "center" });

        // 月份与轴标签
        for (m = 1; m <= 12; m++) ttext(st, String(m), xM(m), PB + 12, { size: 9.5, color: C.mut, align: "center" });
        ttext(st, "月份", (PL + PR) / 2, PB + 28, { size: 10, color: C.dim, align: "center" });
        ttext(st, "气温(℃)", PL, PT - 12, { size: 10, color: C.blue });
        ttext(st, "降水(mm)", PR, PT - 12, { size: 10, color: C.teal, align: "right" });
        ttext(st, "0", PR + 5, PB, { size: 9, color: C.dim });
        ttext(st, String(P1), PR + 5, PT, { size: 9, color: C.dim });

        // 右侧判读卡片
        var cx = PR + 20, cw = Math.max(170, w - cx - 16), cy = PT, ch = PB - PT;
        card(st, cx - 6, cy - 6, cw + 12, ch + 12, { r: 12, fill: "rgba(18,26,46,0.6)", stroke: C.cardLine });
        ttext(st, cl.name, cx + 8, cy + 12, { size: 16, color: C.ink });
        ttext(st, cl.zone, cx + 8, cy + 38, { size: 10.5, color: C.yellow });
        st.line(cx + 8, cy + 58, cx + cw - 8, cy + 58, { color: "rgba(110,132,176,0.35)", width: 1 });

        var coldColor = coldest >= 15 ? C.teal : (coldest >= 0 ? C.yellow : C.red);
        var coldHint = coldest >= 15 ? "（热带）" : (coldest >= 0 ? "（亚热带/温带海洋性）" : "（温带及寒带）");
        var yy = cy + 68;

        ttext(st, "最冷月均温", cx + 8, yy, { size: 10.5, color: C.mut });
        ttext(st, Math.round(coldest) + " ℃ " + coldHint, cx + 8, yy + 16, { size: 14, color: coldColor });
        yy += 44;

        ttext(st, "年降水量", cx + 8, yy, { size: 10.5, color: C.mut });
        ttext(st, ann + " mm", cx + 8, yy + 16, { size: 14, color: C.ink });
        yy += 44;

        ttext(st, "季节分配", cx + 8, yy, { size: 10.5, color: C.mut });
        var sea = wrap(st, cl.season, cw - 16, 11.5, "400");
        yy += vlines(st, sea, cx + 8, yy + 16, { size: 11.5, color: C.teal, weight: "400" });

        yy += 14;
        ttext(st, "典型分布区", cx + 8, yy, { size: 10.5, color: C.mut });
        var reg = wrap(st, cl.region, cw - 16, 11.5, "400");
        vlines(st, reg, cx + 8, yy + 16, { size: 11.5, color: C.ink, weight: "400" });
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // ================= 2. 气压带风带与季风环流 =================
  Anims.register({
    id: "circulation",
    subject: "geo",
    kind: "2d",
    title: "气压带风带与季风环流",
    brief: "七气压带六风带、三圈环流、季节移动，再到海陆热力差异形成的季风。",
    params: {
      season: { label: "季节（0 北半球夏 / 1 北半球冬）", min: 0, max: 1, step: 1, def: 0 },
      show: { label: "显示三圈环流", min: 0, max: 1, step: 1, def: 0 }
    },
    steps: [
      { cap: "先记七气压带六风带：赤道低压、南北副热带高压、南北副极地低压、南北极地高压，配三对风带。", to: { season: 0, show: 0 }, dur: 2.6 },
      { cap: "三圈环流：低纬、中纬、高纬三个环流圈，赤道上升、副热带下沉，构成全球大气环流骨架。", to: { season: 0, show: 1 }, dur: 2.6 },
      { cap: "气压带风带随太阳直射点移动：北半球夏季整体北移，冬季南移，幅度约5—10个纬度。", to: { season: 0, show: 1 }, dur: 2.6 },
      { cap: "海陆热力差异使冬夏海陆气压反转，形成东亚、南亚季风；南亚夏季风还叠加气压带风带季节移动。", to: { season: 1, show: 1 }, dur: 2.8 },
      { cap: "高考怎么考：给区域图判气压带风带与季风，析成因，比较两地气候差异，落到降水与气温特征。", to: { season: 0, show: 1 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var clock = 0;

      function cell(st, xRise, xSink, yT, yB) {
        var c = st.ctx;
        c.save();
        var ccx = (xRise + xSink) / 2, cy = (yT + yB) / 2;
        var rx = Math.abs(xSink - xRise) / 2, ry = (yB - yT) / 2;
        c.strokeStyle = "rgba(120,150,200,0.5)";
        c.lineWidth = 1.2;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.ellipse(ccx, cy, rx, ry, 0, 0, 6.2832);
        c.stroke();
        c.setLineDash([]);
        c.restore();
        // 高空：上升侧 → 下沉侧
        arrow(st, xRise + (xSink - xRise) * 0.12, yT + 2, xSink - (xSink - xRise) * 0.12, yT + 2, { color: "rgba(150,175,215,0.8)", width: 1.3, size: 6 });
        // 近地面：下沉侧 → 上升侧
        arrow(st, xSink - (xSink - xRise) * 0.12, yB - 2, xRise + (xSink - xRise) * 0.12, yB - 2, { color: "rgba(150,175,215,0.8)", width: 1.3, size: 6 });
        // 上升 / 下沉
        arrow(st, xRise, yB - 8, xRise, yT + 8, { color: C.teal, width: 1.5, size: 6 });
        arrow(st, xSink, yT + 8, xSink, yB - 8, { color: C.yellow, width: 1.5, size: 6 });
      }

      function draw(state, dt) {
        clock += dt;
        var w = st.w, h = st.h;
        st.clear();
        var season = state.season >= 0.5 ? 1 : 0;
        var show = state.show >= 0.5 ? 1 : 0;

        var RW = Math.min(270, Math.max(200, Math.round(w * 0.28)));
        var X0 = 18, X1 = w - RW - 14;
        var axisY = h - 60;
        function xL(lat) { return X0 + (90 - lat) / 180 * (X1 - X0); }
        var latShift = season === 0 ? 5 : -5;

        ttext(st, "气压带·风带 · 北半球" + (season === 0 ? "夏季（整体北移）" : "冬季（整体南移）"), 18, 14, { size: 12.5, color: C.ink });
        ttext(st, "判读：定气压带风带 → 析季节移动 → 结合海陆分布推季风与气候", X1, 16, { size: 10, color: C.mut, align: "right" });

        // 纬度网格
        [-90, -60, -30, 0, 30, 60, 90].forEach(function (lat) {
          var gx = xL(lat);
          st.line(gx, 42, gx, axisY, { color: "rgba(120,140,180,0.12)", width: 1 });
          var lab = lat === 0 ? "0°" : (lat > 0 ? lat + "°N" : (-lat) + "°S");
          ttext(st, lab, gx, axisY + 12, { size: 10, color: C.mut, align: "center" });
        });
        st.line(X0, axisY, X1, axisY, { color: "rgba(140,160,200,0.5)", width: 1.4 });

        // 气压带（含季节移动）
        var belts = [
          { lat: 90, type: "H", name: "极地高压带" },
          { lat: 60, type: "L", name: "副极地低压带" },
          { lat: 30, type: "H", name: "副热带高压带" },
          { lat: 0, type: "L", name: "赤道低压带" },
          { lat: -30, type: "H", name: "副热带高压带" },
          { lat: -60, type: "L", name: "副极地低压带" },
          { lat: -90, type: "H", name: "极地高压带" }
        ];
        belts.forEach(function (b) {
          // 平均位置虚线刻度
          st.line(xL(b.lat), axisY - 5, xL(b.lat), axisY + 5, { color: "rgba(140,160,200,0.35)", dash: [3, 3], width: 1 });
          var sx = xL(b.lat + latShift);
          var bc = b.type === "H" ? C.yellow : C.teal;
          st.dot(sx, axisY - 26, 13, "rgba(12,17,30,0.9)", null);
          card(st, sx - 13, axisY - 39, 26, 26, { r: 13, fill: "rgba(18,26,46,0.85)", stroke: bc, lw: 1.6, glow: 6 });
          ttext(st, b.type, sx, axisY - 26, { size: 13, color: bc, align: "center", base: "middle" });
          ttext(st, b.name, sx, axisY + 22, { size: 8.5, color: C.mut, align: "center" });
        });

        // 风带（近地面箭头）
        var winds = [
          { name: "极地东风", from: 90, to: 60 },
          { name: "盛行西风", from: 30, to: 60 },
          { name: "东北信风", from: 30, to: 0 },
          { name: "东南信风", from: -30, to: 0 },
          { name: "盛行西风", from: -30, to: -60 },
          { name: "极地东风", from: -90, to: -60 }
        ];
        winds.forEach(function (wd) {
          var x1 = xL(wd.from + latShift), x2 = xL(wd.to + latShift);
          var wy = axisY - 86;
          arrow(st, x1 + 6, wy, x2 - 6, wy, { color: "rgba(143,163,200,0.9)", width: 1.7, size: 7 });
          ttext(st, wd.name, (x1 + x2) / 2, wy - 18, { size: 10.5, color: C.ink, align: "center" });
        });

        // 三圈环流
        if (show) {
          ttext(st, "三圈环流：低纬环流 · 中纬环流 · 高纬环流", X0 + 4, 28, { size: 10, color: C.teal });
          var yT = 56, yB = axisY - 16;
          var cells = [
            [0, 30], [60, 30], [60, 90],
            [0, -30], [-60, -30], [-60, -90]
          ];
          cells.forEach(function (cc) {
            var rise = xL(cc[0] + latShift), sink = xL(cc[1] + latShift);
            cell(st, rise, sink, yT, yB);
          });
        }

        // 右侧季风面板
        var px = w - RW + 6, pw = RW - 20, py = 14, ph = h - 28;
        card(st, px, py, pw, ph, { r: 12, fill: "rgba(18,26,46,0.6)", stroke: C.cardLine });
        ttext(st, "海陆热力差异 → 季风", px + 12, py + 12, { size: 13, color: C.ink });
        ttext(st, "冬夏海陆气压中心反转", px + 12, py + 32, { size: 9.5, color: C.mut });

        var by = py + 54;
        // 东亚季风
        card(st, px + 10, by, pw - 20, 88, { r: 9, fill: "rgba(24,36,60,0.7)", stroke: "rgba(78,168,222,0.5)" });
        ttext(st, "东亚季风", px + 20, by + 8, { size: 12, color: C.blue });
        ttext(st, "夏：东南季风（暖湿）", px + 20, by + 28, { size: 10.5, color: season === 0 ? C.yellow : C.mut });
        ttext(st, "冬：西北季风（冷干）", px + 20, by + 46, { size: 10.5, color: season === 1 ? C.yellow : C.mut });
        ttext(st, "成因：海陆热力性质差异", px + 20, by + 66, { size: 9.5, color: C.mut });
        by += 88 + 12;

        // 南亚季风
        card(st, px + 10, by, pw - 20, 108, { r: 9, fill: "rgba(24,36,60,0.7)", stroke: "rgba(46,196,182,0.5)" });
        ttext(st, "南亚季风", px + 20, by + 8, { size: 12, color: C.teal });
        ttext(st, "夏：西南季风（暖湿）", px + 20, by + 28, { size: 10.5, color: season === 0 ? C.yellow : C.mut });
        ttext(st, "冬：东北季风（干）", px + 20, by + 46, { size: 10.5, color: season === 1 ? C.yellow : C.mut });
        var cause = wrap(st, "成因：海陆热力差异 + 气压带风带季节移动（东南信风越赤道右偏成西南季风）", pw - 40, 9.5, "400");
        vlines(st, cause, px + 20, by + 66, { size: 9.5, color: C.mut, weight: "400" });
        by += 108 + 12;

        // 高考考法
        ttext(st, "高考怎么考", px + 12, by, { size: 12, color: C.yellow });
        var note = wrap(st, "给区域图判气压带风带与季风风向，析成因，再比较两地气候差异。", pw - 24, 10.5, "400");
        vlines(st, note, px + 12, by + 22, { size: 10.5, color: C.ink, weight: "400" });
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // ================= 3. 中国近代化探索时间线 =================
  Anims.register({
    id: "modern",
    subject: "history",
    kind: "2d",
    title: "中国近代化探索时间线（1860—1949）",
    brief: "器物、制度、思想三层递进，八个节点依次点亮，看近代中国怎样一步步走到新中国。",
    params: {
      k: { label: "进度（时间线逐步点亮）", min: 0, max: 1, step: 0.01, def: 0 }
    },
    steps: [
      { cap: "1860年代起，洋务派提出自强求富、中体西用，兴办近代军事与民用工业，是中国近代化的第一步。", to: { k: 0.125 }, dur: 2.2 },
      { cap: "1898年戊戌变法主张君主立宪、变法图强，虽百日即败，却把探索从器物推进到制度层面。", to: { k: 0.25 }, dur: 2.2 },
      { cap: "1911年辛亥革命推翻两千多年君主专制、建立民主共和，结束帝制但未能改变社会性质。", to: { k: 0.375 }, dur: 2.2 },
      { cap: "1915年新文化运动高举民主与科学，批判旧思想，实现思想文化层面的觉醒。", to: { k: 0.5 }, dur: 2.2 },
      { cap: "1919年五四运动外争主权、内除国贼，标志着新民主主义革命开端，马克思主义广泛传播。", to: { k: 0.625 }, dur: 2.2 },
      { cap: "1924年起国共合作进行国民革命，打倒列强除军阀，基本推翻北洋军阀统治。", to: { k: 0.75 }, dur: 2.2 },
      { cap: "1937年全面抗战爆发，全民族抗战并取得近代以来第一次完全胜利的反侵略战争。", to: { k: 0.875 }, dur: 2.2 },
      { cap: "1946年解放战争推翻三座大山，1949年新中国成立，近代化探索最终走向人民当家作主。", to: { k: 1 }, dur: 2.4 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var clock = 0;

      var TIER_COL = [C.blue, C.yellow, C.teal, C.red];
      var TIER_NAME = ["器物", "制度", "思想", "新民主主义革命"];

      var EVENTS = [
        { y: 1861, name: "洋务运动", claim: "自强求富·中体西用", res: "甲午战败即破产", tier: 0, row: 0 },
        { y: 1898, name: "戊戌变法", claim: "君主立宪·变法图强", res: "百日维新遭失败", tier: 1, row: 2 },
        { y: 1911, name: "辛亥革命", claim: "民主共和·推翻帝制", res: "结束帝制·未改性质", tier: 1, row: 0 },
        { y: 1915, name: "新文化运动", claim: "民主科学·文学革命", res: "思想解放·为五四奠基", tier: 2, row: 1 },
        { y: 1919, name: "五四运动", claim: "外争主权·内除国贼", res: "新民主主义革命开端", tier: 2, row: 2 },
        { y: 1924, name: "国民革命", claim: "打倒列强·除军阀", res: "基本推翻北洋军阀", tier: 3, row: 0 },
        { y: 1937, name: "抗日战争", claim: "全民族抗战·持久战", res: "近代首次完全胜利", tier: 3, row: 1 },
        { y: 1949, name: "解放战争·建国", claim: "推翻三座大山", res: "建立新中国·当家作主", tier: 3, row: 2 }
      ];

      function draw(state, dt) {
        clock += dt;
        var w = st.w, h = st.h;
        st.clear();
        var k = clamp(state.k, 0, 1);

        ttext(st, "中国近代化探索 · 1860—1949", 16, 16, { size: 13, color: C.ink });
        ttext(st, "器物 → 制度 → 思想 → 新民主主义革命", w - 16, 16, { size: 11, color: C.mut, align: "right" });

        // 顶部三层递进阶梯
        var ladderY = 32, ladderH = 50;
        var tiers = [
          { name: "器物（技术）", sub: "洋务运动", color: C.blue },
          { name: "制度（政治）", sub: "戊戌变法 · 辛亥革命", color: C.yellow },
          { name: "思想（文化）", sub: "新文化运动 · 五四运动", color: C.teal },
          { name: "新民主主义革命", sub: "国民革命 · 抗战 · 解放", color: C.red }
        ];
        var tierK = [0.0, 0.13, 0.51, 0.64];
        var gap = 14, totalGap = gap * 3;
        var cw2 = Math.floor((w - 32 - totalGap) / 4);
        var lx = 16;
        tiers.forEach(function (tr, i) {
          var alpha = clamp((k - tierK[i]) / 0.12, 0, 1);
          var c = st.ctx;
          c.save();
          c.globalAlpha = 0.25 + 0.75 * alpha;
          card(st, lx, ladderY, cw2, ladderH, { r: 9, fill: "rgba(18,26,46,0.8)", stroke: tr.color, lw: 1.3, dash: i === 3 ? [5, 4] : null, glow: 6 * alpha });
          ttext(st, tr.name, lx + 10, ladderY + 9, { size: 12, color: tr.color });
          ttext(st, tr.sub, lx + 10, ladderY + 29, { size: 9, color: C.mut, weight: "400" });
          c.restore();
          if (i < 3) {
            var c2 = st.ctx;
            c2.save();
            c2.globalAlpha = 0.25 + 0.75 * alpha;
            arrow(st, lx + cw2 + 2, ladderY + ladderH / 2, lx + cw2 + gap - 2, ladderY + ladderH / 2, { color: C.dim, width: 1.4, size: 6 });
            c2.restore();
          }
          lx += cw2 + gap;
        });

        // 时间轴
        var axisY = Math.max(112, h - 296);
        var x0 = 22, x1 = w - 22;
        function xOf(y) { return x0 + (y - 1860) / (1949 - 1860) * (x1 - x0); }

        st.line(x0, axisY, x1, axisY, { color: "rgba(140,160,200,0.6)", width: 1.6 });
        // 十年刻度
        for (var yr = 1860; yr <= 1949; yr += 10) {
          st.line(xOf(yr), axisY - 4, xOf(yr), axisY + 4, { color: "rgba(120,140,180,0.4)", width: 1 });
        }
        ttext(st, "1860", x0, axisY + 10, { size: 10, color: C.mut, align: "left" });
        ttext(st, "1949", x1, axisY + 10, { size: 10, color: C.mut, align: "right" });

        // 事件节点与卡片
        var CW = 118, CH = 82;
        function rowY(r) { return axisY + 22 + r * (CH + 12); }

        EVENTS.forEach(function (ev, i) {
          var p = clamp((k - i / 8) * 8, 0, 1);
          var col = TIER_COL[ev.tier];
          var nx = xOf(ev.y);
          var px0 = clamp(nx - CW / 2, 8, w - CW - 8);
          var py0 = rowY(ev.row);

          // 节点
          if (p > 0.05) {
            st.dot(nx, axisY, 4.5 + Math.sin(clock * 2.5 + i) * 0.8, col, col);
          } else {
            st.dot(nx, axisY, 3, "#3a4a6e", null);
          }

          // 引线 + 卡片
          var c = st.ctx;
          c.save();
          c.globalAlpha = 0.18 + 0.82 * p;
          if (p > 0.05) {
            st.line(nx, axisY, px0 + CW / 2, py0, { color: col, width: 1, dash: [2, 3] });
            card(st, px0, py0, CW, CH, { r: 9, fill: "rgba(18,26,46,0.82)", stroke: col, lw: 1.3, glow: 7 * p });
            ttext(st, ev.name, px0 + 8, py0 + 8, { size: 12, color: C.ink });
            ttext(st, String(ev.y), px0 + CW - 8, py0 + 9, { size: 9.5, color: C.mut, align: "right" });
            ttext(st, TIER_NAME[ev.tier], px0 + 8, py0 + 28, { size: 9, color: col });
            ttext(st, "主张 · " + ev.claim, px0 + 8, py0 + 44, { size: 9.5, color: C.mut, weight: "400" });
            ttext(st, "结果 · " + ev.res, px0 + 8, py0 + 61, { size: 9.5, color: C.teal, weight: "400" });
          }
          c.restore();
        });
      }

      return { draw: draw, dispose: st.dispose };
    }
  });

  // ================= 4. 依法治国主体关系 =================
  Anims.register({
    id: "law",
    subject: "politics",
    kind: "2d",
    title: "依法治国：五大主体怎么联动",
    brief: "党的领导是核心，人大立法、政府执法、司法机关司法、公民守法，十六字方针一体推进。",
    params: {
      k: { label: "进度（主体逐步呈现）", min: 0, max: 1, step: 0.01, def: 0 }
    },
    steps: [
      { cap: "党的领导是中国特色社会主义最本质的特征，是依法治国的领导核心，统领立法、执法、司法、守法各环节。", to: { k: 1 / 7 }, dur: 2.2 },
      { cap: "人民代表大会是国家权力机关，行使立法权，科学立法为依法治国提供良法基础，并监督其他机关。", to: { k: 2 / 7 }, dur: 2.2 },
      { cap: "政府是行政机关，坚持依法行政、严格执法，把权力关进制度的笼子，建设法治政府。", to: { k: 3 / 7 }, dur: 2.2 },
      { cap: "人民法院和人民检察院是司法机关，依法独立行使审判权和检察权，确保公正司法。", to: { k: 4 / 7 }, dur: 2.2 },
      { cap: "公民要增强法治观念，全民守法、依法维权、有序参与，法治社会才有根基。", to: { k: 5 / 7 }, dur: 2.2 },
      { cap: "十六字方针：科学立法、严格执法、公正司法、全民守法，一体推进法治国家建设。", to: { k: 6 / 7 }, dur: 2.2 },
      { cap: "高考怎么考：给材料判主体，写清各主体的职权与作用，再落到法治意义，术语加材料。", to: { k: 1 }, dur: 2.4 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var clock = 0;

      function reveal(i) { return clamp((clamp(state_k, 0, 1) - i / 7) * 7, 0, 1); }

      var state_k = 0;

      function nodeBox(cx, cy, nw, nh, title, sub, color, alpha) {
        var c = st.ctx;
        c.save();
        c.globalAlpha = 0.15 + 0.85 * alpha;
        card(st, cx - nw / 2, cy - nh / 2, nw, nh, { r: 12, fill: "rgba(18,26,46,0.82)", stroke: color, lw: 1.5, glow: 8 * alpha });
        ttext(st, title, cx, cy - 7, { size: 14, color: color, align: "center" });
        ttext(st, sub, cx, cy + 13, { size: 9.5, color: C.mut, align: "center", weight: "400" });
        c.restore();
      }

      function draw(state, dt) {
        clock += dt;
        state_k = state.k;
        var w = st.w, h = st.h;
        st.clear();

        ttext(st, "依法治国 · 主体关系", 16, 16, { size: 14, color: C.ink });
        ttext(st, "党的领导 · 人民当家作主 · 依法治国有机统一", w - 16, 16, { size: 10.5, color: C.mut, align: "right" });

        var p0 = reveal(0), p1 = reveal(1), p2 = reveal(2), p3 = reveal(3), p4 = reveal(4), p5 = reveal(5), p6 = reveal(6);

        var cx = w / 2;
        var nw = Math.min(220, Math.max(150, w * 0.24));
        var nh = Math.max(42, h * 0.10);
        var nw2 = Math.min(190, Math.max(140, w * 0.20));
        var yParty = h * 0.16, yNpc = h * 0.34, yGov = h * 0.52, yCit = h * 0.72;
        var govX = cx - nw2 * 0.62, judX = cx + nw2 * 0.62;

        // 连接箭头（先画，盒子后盖住端点）
        var aGov = Math.min(p1, p2), aJud = Math.min(p1, p3), aCit = Math.min(p2, p3, p4);
        var c = st.ctx;
        c.save();
        c.globalAlpha = Math.max(0.15, Math.min(p0, p1));
        arrow(st, cx, yParty + nh / 2, cx, yNpc - nh / 2, { color: C.red, width: 2, size: 9 });
        ttext(st, "领导核心", cx + 8, (yParty + yNpc) / 2 - 8, { size: 10.5, color: C.red });
        c.restore();

        c.save();
        c.globalAlpha = 0.15 + 0.85 * Math.min(p0, p2);
        arrow(st, cx - nw * 0.28, yParty + nh / 2, govX, yGov - nh / 2, { color: C.red, width: 1.3, size: 6, dash: [4, 4] });
        c.restore();
        c.save();
        c.globalAlpha = 0.15 + 0.85 * Math.min(p0, p3);
        arrow(st, cx + nw * 0.28, yParty + nh / 2, judX, yGov - nh / 2, { color: C.red, width: 1.3, size: 6, dash: [4, 4] });
        c.restore();

        c.save();
        c.globalAlpha = Math.max(0.15, aGov);
        arrow(st, cx - nw2 * 0.15, yNpc + nh / 2, govX, yGov - nh / 2, { color: C.blue, width: 1.6, size: 7 });
        c.restore();
        c.save();
        c.globalAlpha = Math.max(0.15, aJud);
        arrow(st, cx + nw2 * 0.15, yNpc + nh / 2, judX, yGov - nh / 2, { color: C.blue, width: 1.6, size: 7 });
        c.restore();
        ttext(st, "产生 · 监督", cx, yGov - nh / 2 - 10, { size: 10, color: C.blue, align: "center" });

        c.save();
        c.globalAlpha = Math.max(0.15, Math.min(p2, p4));
        arrow(st, govX, yGov + nh / 2, cx - nw2 * 0.5, yCit - nh / 2, { color: C.teal, width: 1.6, size: 7 });
        ttext(st, "严格执法", govX - 30, (yGov + yCit) / 2, { size: 10, color: C.teal });
        c.restore();

        c.save();
        c.globalAlpha = Math.max(0.15, Math.min(p3, p4));
        arrow(st, judX, yGov + nh / 2, cx + nw2 * 0.5, yCit - nh / 2, { color: C.yellow, width: 1.6, size: 7 });
        ttext(st, "公正司法", judX + 6, (yGov + yCit) / 2, { size: 10, color: C.yellow });
        c.restore();

        // 公民 → 人大（依法参与、监督，走左侧折线避开政府盒子）
        c.save();
        c.globalAlpha = Math.max(0.15, Math.min(p1, p4));
        var fbX = cx - nw * 0.5 - 120;
        st.line(cx - nw * 0.5, yCit - nh / 2, fbX, yCit - nh / 2, { color: C.mut, width: 1.3, dash: [5, 4] });
        arrow(st, fbX, yCit - nh / 2, fbX, yNpc + nh / 2, { color: C.mut, width: 1.4, size: 7, dash: [5, 4] });
        ttext(st, "依法参与·监督", fbX - 8, (yCit + yNpc) / 2, { size: 9.5, color: C.mut, align: "right" });
        c.restore();

        // 主体盒子
        nodeBox(cx, yParty, nw, nh, "党的领导", "领导核心 · 依法执政", C.red, p0);
        nodeBox(cx, yNpc, nw, nh, "人民代表大会", "权力机关 · 科学立法", C.blue, p1);
        nodeBox(govX, yGov, nw2, nh, "人民政府", "行政机关 · 严格执法", C.teal, p2);
        nodeBox(judX, yGov, nw2, nh, "法院 · 检察院", "司法机关 · 公正司法", C.yellow, p3);
        nodeBox(cx, yCit, nw, nh, "公民", "全民守法 · 依法维权", "#c7d5f0", p4);

        // 十六字方针
        var chips = [
          { a: "科学立法", s: "人大", col: C.blue },
          { a: "严格执法", s: "政府", col: C.teal },
          { a: "公正司法", s: "法院检察院", col: C.yellow },
          { a: "全民守法", s: "公民", col: "#c7d5f0" }
        ];
        var stripY = h * 0.845;
        var chipW = Math.min(150, (w - 40) / 4 - 10);
        var total = chipW * 4 + 12 * 3;
        var sx = (w - total) / 2;
        c.save();
        c.globalAlpha = 0.2 + 0.8 * p5;
        ttext(st, "十六字方针", 16, stripY - 22, { size: 11, color: C.mut });
        chips.forEach(function (ch) {
          card(st, sx, stripY, chipW, 38, { r: 9, fill: "rgba(18,26,46,0.8)", stroke: ch.col, lw: 1.3 });
          ttext(st, ch.a, sx + chipW / 2, stripY + 5, { size: 12.5, color: ch.col, align: "center" });
          ttext(st, ch.s, sx + chipW / 2, stripY + 24, { size: 8.5, color: C.mut, align: "center", weight: "400" });
          sx += chipW + 12;
        });
        c.restore();

        // 高考考法
        c.save();
        c.globalAlpha = 0.25 + 0.75 * p6;
        var exam = wrap(st, "高考怎么考：判主体（党/人大/政府/法院检察院/公民）→ 写职权 → 落意义，术语准确、结合材料", w - 32, 11, "400");
        var ex = [];
        exam.forEach(function (l) { ex.push({ t: l, s: 11, c: C.yellow, w: "400" }); });
        vlines(st, ex, 16, h - 10 - exam.length * 16, { size: 11, lh: 1.45 });
        c.restore();
      }

      return { draw: draw, dispose: st.dispose };
    }
  });
})();
