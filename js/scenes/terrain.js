(function () {
  var Labs = window.Labs = window.Labs || {};

  var N = 120;

  function g(x, z, cx, cz, rx, rz) {
    var dx = (x - cx) / rx, dz = (z - cz) / rz;
    return Math.exp(-(dx * dx + dz * dz));
  }
  function smooth(a, b, x) {
    var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  // 高度函数：主峰、副峰、第三峰、山谷、陡崖台地
  function height(x, z) {
    var v = 0;
    v += 1.00 * g(x, z, 0.18, 0.05, 0.30, 0.26);
    v += 0.75 * g(x, z, -0.52, 0.30, 0.26, 0.24);
    v += 0.50 * g(x, z, -0.25, -0.55, 0.30, 0.22);
    v += 0.45 * g(x, z, 0.55, -0.52, 0.24, 0.22);
    v -= 0.30 * g(x, z, 0.28, 0.55, 0.15, 0.30);
    v += 0.28 * smooth(0.58, 0.62, x) * smooth(-0.05, 0.05, z);
    v += 0.035 * Math.sin(x * 7) * Math.cos(z * 6);
    return Math.max(0, v);
  }

  var STOPS = [
    [0.00, [45, 90, 60]],
    [0.30, [95, 143, 78]],
    [0.55, [156, 138, 90]],
    [0.80, [176, 167, 154]],
    [1.00, [242, 246, 250]]
  ];
  function colorAt(h) {
    for (var i = 1; i < STOPS.length; i++) {
      if (h <= STOPS[i][0]) {
        var a = STOPS[i - 1], b = STOPS[i];
        var t = (h - a[0]) / (b[0] - a[0]);
        return [0, 1, 2].map(function (k) { return (a[1][k] + (b[1][k] - a[1][k]) * t) / 255; });
      }
    }
    return [0.95, 0.96, 0.98];
  }

  var TABLE = {
    1: [[2, 3]], 2: [[1, 2]], 3: [[1, 3]], 4: [[0, 1]],
    5: [[0, 1], [2, 3]], 6: [[0, 2]], 7: [[2, 3]], 8: [[0, 3]],
    9: [[0, 2]], 10: [[0, 3], [1, 2]], 11: [[1, 2]], 12: [[1, 3]],
    13: [[0, 1]], 14: [[0, 3]]
  };

  Labs.terrain = {
    id: "terrain",
    name: "等高线地形实验室",
    subject: "geo",
    hint: "拖拽旋转 · 滚轮缩放 · 试试“压平成等高线图”",
    mount: function (stage, ui) {
      var api = Scene3D.create(stage, {
        fov: 42, theta: 0.65, phi: 1.02, radius: 4.3, minRadius: 2.2, maxRadius: 9,
        target: [0, 0.28, 0], autoRotate: true, autoSpeed: 0.12
      });
      var THREE = api.THREE;

      api.add(new THREE.AmbientLight(0xffffff, 0.55));
      var dir = new THREE.DirectionalLight(0xffffff, 0.95);
      dir.position.set(3, 5, 2);
      api.add(dir);

      var grid = new THREE.GridHelper(2.6, 13, 0x3a4a6e, 0x232d47);
      grid.position.y = -0.02;
      api.add(grid);

      // 高度网格
      var H = [];
      var maxH = 0;
      for (var iz = 0; iz <= N; iz++) {
        H[iz] = [];
        for (var ix = 0; ix <= N; ix++) {
          var x = -1 + 2 * ix / N, z = -1 + 2 * iz / N;
          var hh = height(x, z);
          H[iz][ix] = hh;
          if (hh > maxH) maxH = hh;
        }
      }

      var terrainGroup = new THREE.Group();
      api.add(terrainGroup);

      var pos = new Float32Array((N + 1) * (N + 1) * 3);
      var col = new Float32Array((N + 1) * (N + 1) * 3);
      var idx = [];
      var p = 0;
      for (var j = 0; j <= N; j++) {
        for (var i = 0; i <= N; i++) {
          var px = -1 + 2 * i / N, pz = -1 + 2 * j / N, py = H[j][i];
          pos[p] = px; pos[p + 1] = py; pos[p + 2] = pz;
          var c = colorAt(py / maxH);
          col[p] = c[0]; col[p + 1] = c[1]; col[p + 2] = c[2];
          p += 3;
        }
      }
      for (var cj = 0; cj < N; cj++) {
        for (var ci = 0; ci < N; ci++) {
          var a = cj * (N + 1) + ci, b = a + 1, cc = a + (N + 1), d = cc + 1;
          idx.push(a, cc, b, b, cc, d);
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.92, metalness: 0, side: THREE.DoubleSide
      }));
      terrainGroup.add(mesh);

      // 等高线
      var contourMat = new THREE.LineBasicMaterial({ color: 0xfff2c2, transparent: true, opacity: 0.85 });
      var contourObj = null;
      var hiMat = new THREE.LineBasicMaterial({ color: 0xff4d4d });
      var hiObj = null;

      function contourPoints(level) {
        var out = [];
        for (var jz = 0; jz < N; jz++) {
          for (var jx = 0; jx < N; jx++) {
            var x0 = -1 + 2 * jx / N, x1 = -1 + 2 * (jx + 1) / N;
            var z0 = -1 + 2 * jz / N, z1 = -1 + 2 * (jz + 1) / N;
            var v0 = H[jz][jx], v1 = H[jz][jx + 1], v2 = H[jz + 1][jx + 1], v3 = H[jz + 1][jx];
            var code = (v0 > level ? 8 : 0) | (v1 > level ? 4 : 0) | (v2 > level ? 2 : 0) | (v3 > level ? 1 : 0);
            if (code === 0 || code === 15) continue;
            var e = [];
            var t;
            t = (level - v0) / (v1 - v0); e[0] = [x0 + (x1 - x0) * t, z0];
            t = (level - v1) / (v2 - v1); e[1] = [x1, z0 + (z1 - z0) * t];
            t = (level - v3) / (v2 - v3); e[2] = [x0 + (x1 - x0) * t, z1];
            t = (level - v0) / (v3 - v0); e[3] = [x0, z0 + (z1 - z0) * t];
            var segs = TABLE[code];
            for (var s = 0; s < segs.length; s++) {
              out.push(e[segs[s][0]][0], level + 0.004, e[segs[s][0]][1], e[segs[s][1]][0], level + 0.004, e[segs[s][1]][1]);
            }
          }
        }
        return out;
      }

      function buildContours(step) {
        if (contourObj) { terrainGroup.remove(contourObj); contourObj.geometry.dispose(); }
        var arr = [];
        var count = 0;
        for (var lv = step; lv < maxH; lv += step) {
          var pts = contourPoints(lv);
          for (var k = 0; k < pts.length; k++) arr.push(pts[k]);
          count++;
        }
        var g2 = new THREE.BufferGeometry();
        g2.setAttribute("position", new THREE.BufferAttribute(new Float32Array(arr), 3));
        contourObj = new THREE.LineSegments(g2, contourMat);
        terrainGroup.add(contourObj);
        return count;
      }

      function buildHighlight(level) {
        if (hiObj) { terrainGroup.remove(hiObj); hiObj.geometry.dispose(); }
        var pts = contourPoints(level);
        var g3 = new THREE.BufferGeometry();
        g3.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pts), 3));
        hiObj = new THREE.LineSegments(g3, hiMat);
        terrainGroup.add(hiObj);
      }

      // 切面
      var slice = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 2.3),
        new THREE.MeshBasicMaterial({ color: 0x4ea8de, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
      );
      slice.rotation.x = -Math.PI / 2;
      api.add(slice);

      // 地形部位标注
      var feats = [
        { name: "山峰", x: 0.18, z: 0.05, dy: 0.08 },
        { name: "鞍部", x: -0.17, z: 0.17, dy: 0.08 },
        { name: "山脊", x: -0.30, z: -0.12, dy: 0.08 },
        { name: "山谷", x: 0.28, z: 0.55, dy: 0.08 },
        { name: "陡崖", x: 0.60, z: 0.30, dy: 0.10 },
        { name: "盆地", x: -0.05, z: -0.18, dy: 0.08 }
      ];
      feats.forEach(function (f) {
        f.base = height(f.x, f.z);
        var lb = api.label(f.name, { size: 0.15, fontSize: 24, bg: "rgba(12,17,30,0.82)", border: "rgba(255,183,3,0.7)", depthTest: false, anchor: "bottom" });
        lb.position.set(f.x, f.base + f.dy, f.z);
        if (f.name === "山脊") lb.center.set(1, 0.5);
        api.add(lb);
        f.label = lb;
      });

      // 剖面线
      var profA = { x: -0.9, z: -0.35 }, profB = { x: 0.85, z: 0.35 };
      var profLine = null;
      function buildProfile() {
        var pts = [];
        for (var t = 0; t <= 60; t++) {
          var x = profA.x + (profB.x - profA.x) * t / 60;
          var z = profA.z + (profB.z - profA.z) * t / 60;
          pts.push(new THREE.Vector3(x, height(x, z) + 0.012, z));
        }
        profLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: 0x4ea8de })
        );
        terrainGroup.add(profLine);
        ["A", "B"].forEach(function (nm, k) {
          var pt = k === 0 ? profA : profB;
          var lb = api.label(nm, { size: 0.14, fontSize: 26, bg: "rgba(78,168,222,0.95)", depthTest: false, anchor: "bottom" });
          lb.position.set(pt.x, height(pt.x, pt.z) + 0.05, pt.z);
          api.add(lb);
        });
      }

      // ---------- 状态 ----------
      var st = { step: 0.1, slice: 0.4, showSlice: true, flat: false, flatV: 1, showProf: false };
      var lines = buildContours(st.step);
      buildHighlight(st.slice);

      ui.innerHTML =
        '<div class="control"><label>等高距 <span id="t-step"></span></label>' +
        '<input type="range" id="t-stepr" min="0.05" max="0.2" step="0.05" value="0.1"></div>' +
        '<div class="control"><label>切面高度 <span id="t-slice"></span></label>' +
        '<input type="range" id="t-slicer" min="0.05" max="' + maxH.toFixed(2) + '" step="0.05" value="0.4"></div>' +
        '<div class="row" style="margin-bottom:12px">' +
        '<button class="btn small" id="t-flat">压平成等高线图</button>' +
        '<button class="btn small primary" id="t-slicebtn">切面</button>' +
        '<button class="btn small" id="t-prof">A—B 剖面</button></div>' +
        '<div class="readouts" style="margin-bottom:12px">' +
        '<div class="readout"><div class="k">等高线条数</div><div class="v" id="t-lines"></div></div>' +
        '<div class="readout"><div class="k">最高峰海拔（示意）</div><div class="v">' + Math.round(maxH * 1000) + ' 米</div></div>' +
        "</div>" +
        '<canvas id="t-profcanvas" width="380" height="150" style="width:100%;height:150px;background:var(--card2);border:1px solid var(--line);border-radius:12px;display:none;margin-bottom:12px"></canvas>' +
        '<div class="note exam"><b>判读口诀：</b>等高线密集坡陡、稀疏坡缓；等高线向高处凸出是山谷（常发育河流），向低处凸出是山脊；两座山峰之间是鞍部；多条等高线重叠处是陡崖。压平之后再看，3D 山体和等高线图就是同一个东西。</div>';

      var $ = function (id) { return ui.querySelector("#" + id); };

      function refresh() {
        $("t-step").textContent = st.step.toFixed(2) + "（示意" + Math.round(st.step * 1000) + "米）";
        $("t-slice").textContent = (st.slice * 1000).toFixed(0) + " 米";
        $("t-lines").textContent = lines + " 条";
        slice.visible = st.showSlice;
        if (profLine) profLine.visible = st.showProf;
      }

      function drawProfile() {
        var cv = $("t-profcanvas");
        cv.style.display = st.showProf ? "block" : "none";
        if (!st.showProf) return;
        var ctx = cv.getContext("2d");
        var W = cv.width, Hh = cv.height;
        ctx.clearRect(0, 0, W, Hh);
        ctx.strokeStyle = "rgba(150,160,190,0.35)";
        ctx.fillStyle = "#98a6c2";
        ctx.font = "12px sans-serif";
        for (var lv = st.step; lv < maxH; lv += st.step) {
          var y = Hh - 16 - (lv / maxH) * (Hh - 34);
          ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(W - 10, y); ctx.stroke();
          ctx.fillText(Math.round(lv * 1000) + "", 2, y + 4);
        }
        ctx.beginPath();
        for (var t = 0; t <= 100; t++) {
          var x = profA.x + (profB.x - profA.x) * t / 100;
          var z = profA.z + (profB.z - profA.z) * t / 100;
          var hh = height(x, z);
          var cxp = 28 + (W - 38) * t / 100;
          var cyp = Hh - 16 - (hh / maxH) * (Hh - 34);
          if (t === 0) ctx.moveTo(cxp, cyp); else ctx.lineTo(cxp, cyp);
        }
        ctx.strokeStyle = "#4ea8de";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = "#4ea8de";
        ctx.fillText("A", 28, Hh - 3);
        ctx.fillText("B", W - 18, Hh - 3);
      }

      $("t-stepr").addEventListener("input", function () {
        st.step = +this.value;
        lines = buildContours(st.step);
        refresh();
        drawProfile();
      });
      $("t-slicer").addEventListener("input", function () {
        st.slice = +this.value;
        buildHighlight(st.slice);
        refresh();
      });
      $("t-slicebtn").addEventListener("click", function () {
        st.showSlice = !st.showSlice;
        this.classList.toggle("primary", st.showSlice);
        refresh();
      });
      $("t-flat").addEventListener("click", function () {
        st.flat = !st.flat;
        this.classList.toggle("primary", st.flat);
        this.textContent = st.flat ? "恢复 3D 山体" : "压平成等高线图";
        api.state.autoRotate = !st.flat;
        api.flyTo(st.flat ? { phi: 0.12, radius: 3.6 } : { phi: 1.02, radius: 4.3 });
      });
      $("t-prof").addEventListener("click", function () {
        st.showProf = !st.showProf;
        this.classList.toggle("primary", st.showProf);
        if (st.showProf && !profLine) buildProfile();
        refresh();
        drawProfile();
      });

      api.onFrame(function (dt) {
        var target = st.flat ? 0.03 : 1;
        if (Math.abs(st.flatV - target) > 0.001) {
          st.flatV += (target - st.flatV) * (1 - Math.exp(-dt * 5));
          terrainGroup.scale.y = st.flatV;
          slice.position.y = st.slice * st.flatV;
          feats.forEach(function (f) { f.label.position.y = f.base * st.flatV + f.dy; });
        }
      });

      slice.position.y = st.slice;
      refresh();
      return { api: api, dispose: function () { api.dispose(); } };
    }
  };
})();
