(function () {
  var Anims = window.Anims;

  function f(v) { return String(Math.round(v * 100) / 100); }

  Anims.register({
    id: "quadratic",
    subject: "math",
    kind: "2d",
    title: "二次函数：a、b、c 各管什么",
    brief: "把 y = ax² + bx + c 的三个参数挨个拧一遍，再看判别式怎么决定零点个数。",
    params: {
      a: { label: "a（开口方向与宽窄）", min: -3, max: 3, step: 0.1, def: 1 },
      b: { label: "b（左右位置）", min: -6, max: 6, step: 0.1, def: 0 },
      c: { label: "c（上下位置）", min: -6, max: 6, step: 0.1, def: 0 },
      show: { label: "显示顶点、对称轴与零点", min: 0, max: 1, step: 1, def: 0 }
    },
    steps: [
      { cap: "先看最朴素的 y = x²：开口向上，顶点就在原点。", to: { a: 1, b: 0, c: 0, show: 0 }, dur: 2 },
      { cap: "a 变大，开口变窄；a 变小，开口变宽。", to: { a: 2.6, b: 0, c: 0, show: 0 }, dur: 2.4 },
      { cap: "a 变成负数，开口朝下。记住：a 的正负决定开口方向。", to: { a: -1.6, b: 0, c: 0, show: 0 }, dur: 2.4 },
      { cap: "b 管左右。对称轴是 x = −b ÷ 2a，b = −4 时对称轴跑到 x = 2。", to: { a: 1, b: -4, c: 0, show: 1 }, dur: 2.6 },
      { cap: "c 管上下。图像和 y 轴交于 (0, c)，也就是方程的常数项。", to: { a: 1, b: 0, c: -3, show: 1 }, dur: 2.6 },
      { cap: "Δ = b² − 4ac > 0：和 x 轴有两个交点，方程有两个实根。", to: { a: 1, b: -2, c: -3, show: 1 }, dur: 2.6 },
      { cap: "Δ = 0：只有一个交点，顶点正好落在 x 轴上。", to: { a: 1, b: -2, c: 1, show: 1 }, dur: 2.6 },
      { cap: "Δ < 0：整条抛物线悬在半空，方程没有实根。", to: { a: 1, b: 0, c: 2, show: 1 }, dur: 2.6 },
      { cap: "高考常考：已知零点反求参数。拖滑块把零点调到 −1 和 3 试试。", to: { a: 0.5, b: -1, c: -1.5, show: 1 }, dur: 2.6 }
    ],
    init: function (stage) {
      var st = Anims.stage2d(stage);
      var c = st.ctx;

      function draw(s) {
        var w = st.w, h = st.h;
        st.view.scale = Math.min(w / 24, h / 14);
        st.clear();

        var x0 = Math.floor(st.xmin()), x1 = Math.ceil(st.xmax());
        var y0 = Math.floor(st.ymin()), y1 = Math.ceil(st.ymax());
        var x, y;
        for (x = x0; x <= x1; x++) {
          st.line(st.X(x), 0, st.X(x), h, { color: x === 0 ? "#8fa3c8" : "rgba(120,140,180,0.16)", width: x === 0 ? 1.6 : 1 });
          if (x !== 0) st.text(String(x), st.X(x), st.Y(0) + 13, { size: 11, color: "#7f8fb0", align: "center" });
        }
        for (y = y0; y <= y1; y++) {
          st.line(0, st.Y(y), w, st.Y(y), { color: y === 0 ? "#8fa3c8" : "rgba(120,140,180,0.16)", width: y === 0 ? 1.6 : 1 });
          if (y !== 0) st.text(String(y), st.X(0) - 8, st.Y(y), { size: 11, color: "#7f8fb0", align: "right" });
        }

        var a = s.a, b = s.b, cc = s.c;
        var D = b * b - 4 * a * cc;

        // 抛物线
        c.save();
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        c.beginPath();
        var step = 2 / st.view.scale, first = true;
        for (var wx = st.xmin(); wx <= st.xmax(); wx += step) {
          var py = st.Y(a * wx * wx + b * wx + cc);
          if (first) { c.moveTo(st.X(wx), py); first = false; }
          else c.lineTo(st.X(wx), py);
        }
        c.strokeStyle = "#4ea8de";
        c.lineWidth = 3;
        c.lineJoin = "round";
        c.shadowColor = "rgba(78,168,222,0.85)";
        c.shadowBlur = 12;
        c.stroke();
        c.restore();

        // y 轴截距
        st.dot(st.X(0), st.Y(cc), 5, "#e76f51", "rgba(231,111,81,0.9)");

        if (Math.abs(a) > 0.05) {
          var xv = -b / (2 * a), yv = a * xv * xv + b * xv + cc;
          if (s.show > 0.5) {
            st.line(st.X(xv), 0, st.X(xv), h, { color: "rgba(255,209,102,0.75)", dash: [6, 6], width: 1.4 });
            st.dot(st.X(xv), st.Y(yv), 6, "#ffd166", "rgba(255,209,102,0.9)");
            st.text("顶点 (" + f(xv) + ", " + f(yv) + ")", st.X(xv) + 10, st.Y(yv) - 16, { color: "#ffd166", size: 13 });
            if (D >= -0.0001) {
              var r = Math.sqrt(Math.max(0, D));
              var roots = D > 0.0001 ? [(-b - r) / (2 * a), (-b + r) / (2 * a)] : [xv];
              roots.forEach(function (rx, i) {
                st.dot(st.X(rx), st.Y(0), 6, "#2ec4b6", "rgba(46,196,182,0.9)");
                st.text((roots.length > 1 ? (i ? "x₂ = " : "x₁ = ") : "x = ") + f(rx), st.X(rx), st.Y(0) + 28, { color: "#2ec4b6", size: 13, align: "center" });
              });
            }
          }
        }

        // 公式与判别式
        st.text("y = " + f(a) + "x² " + (b >= 0 ? "+ " : "− ") + f(Math.abs(b)) + "x " + (cc >= 0 ? "+ " : "− ") + f(Math.abs(cc)),
          16, 22, { size: 16, color: "#e8eefc" });
        var dt = D > 0.0001 ? "Δ = " + f(D) + " > 0 · 两个零点" : (D < -0.0001 ? "Δ = " + f(D) + " < 0 · 没有零点" : "Δ = 0 · 一个零点");
        st.text(dt, w - 16, 22, { size: 14, align: "right", color: D > 0.0001 ? "#2ec4b6" : (D < -0.0001 ? "#e76f51" : "#ffd166") });
      }

      return { draw: draw, dispose: st.dispose };
    }
  });
})();
