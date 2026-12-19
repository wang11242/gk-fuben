(function () {
  var Labs = window.Labs = window.Labs || {};

  function makeEarthTexture(THREE) {
    var W = 2048, H = 1024;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var g = c.getContext("2d");

    var ocean = g.createLinearGradient(0, 0, 0, H);
    ocean.addColorStop(0, "#1b4f82");
    ocean.addColorStop(0.5, "#12508a");
    ocean.addColorStop(1, "#1b4f82");
    g.fillStyle = ocean;
    g.fillRect(0, 0, W, H);

    // 示意性大陆（椭圆叠加，不求精确，只为看清昼夜分布）
    var blobs = [
      [20, 12, 30, 16], [26, -8, 15, 14], [24, -26, 11, 11], [44, 6, 9, 8],   // 非洲
      [10, 48, 22, 9], [22, 62, 20, 8], [0, 40, 7, 6],                        // 欧洲
      [62, 55, 32, 13], [100, 56, 36, 13], [118, 34, 19, 13], [80, 22, 12, 11],
      [104, 16, 8, 9], [46, 24, 12, 10], [135, 62, 30, 8], [160, 66, 22, 6],  // 亚洲
      [-100, 46, 30, 13], [-122, 60, 26, 8], [-86, 34, 15, 10], [-100, 22, 8, 8],
      [-150, 63, 18, 6],                                                      // 北美
      [-60, -10, 15, 12], [-66, -30, 8, 16], [-70, -46, 4, 8],                // 南美
      [134, -25, 19, 9],                                                      // 澳大利亚
      [-40, 72, 20, 7],                                                       // 格陵兰
      [138, 36, 4, 5], [114, 0, 14, 5], [96, 2, 10, 4], [47, -19, 3, 7], [172, -42, 4, 5], [-2, 54, 4, 4]
    ];
    g.fillStyle = "#3f7d58";
    blobs.forEach(function (b) {
      [-1, 0, 1].forEach(function (k) {
        var x = (b[0] + 180) / 360 * W + k * W;
        var y = (90 - b[1]) / 180 * H;
        g.beginPath();
        g.ellipse(x, y, b[2] / 360 * W, b[3] / 180 * H, 0, 0, Math.PI * 2);
        g.fill();
      });
    });

    // 极地
    g.fillStyle = "rgba(235,244,255,0.85)";
    g.fillRect(0, 0, W, (90 - 80) / 180 * H);
    g.fillRect(0, (90 + 68) / 180 * H, W, H);

    // 经纬网
    for (var lon = -180; lon <= 180; lon += 15) {
      var x = (lon + 180) / 360 * W;
      g.strokeStyle = lon % 30 === 0 ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.09)";
      g.lineWidth = lon % 30 === 0 ? 2 : 1;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
    }
    for (var lat = -75; lat <= 75; lat += 15) {
      var y = (90 - lat) / 180 * H;
      g.strokeStyle = lat === 0 ? "rgba(255,255,255,0.5)" : (lat % 30 === 0 ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.09)");
      g.lineWidth = lat === 0 ? 3 : (lat % 30 === 0 ? 2 : 1);
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeGlow(THREE) {
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    var g = c.getContext("2d");
    var grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,244,200,1)");
    grd.addColorStop(0.35, "rgba(255,200,80,0.55)");
    grd.addColorStop(1, "rgba(255,180,40,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function circleAtLat(THREE, lat, r) {
    var pts = [];
    for (var a = 0; a <= 180; a += 2) pts.push(Scene3D.ll2xyz(lat, a, r));
    return pts;
  }

  function lineLoop(THREE, pts, color, opacity) {
    var geo = new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.LineLoop(geo, new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity == null ? 0.8 : opacity }));
  }

  Labs.earth = {
    id: "earth",
    name: "地球运动实验室",
    subject: "geo",
    hint: "拖拽旋转 · 滚轮缩放 · 右侧滑块改日期和时刻",
    mount: function (stage, ui) {
      var api = Scene3D.create(stage, {
        fov: 42, theta: 0.5, phi: 1.2, radius: 4.4, minRadius: 2.3, maxRadius: 9, autoRotate: false
      });
      var THREE = api.THREE;

      api.add(new THREE.AmbientLight(0x8fa6d8, 0.42));
      var sunLight = new THREE.DirectionalLight(0xfff3d0, 1.5);
      api.add(sunLight);

      // 星空
      var starPts = [];
      for (var i = 0; i < 380; i++) {
        var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        starPts.push(new THREE.Vector3(40 * s * Math.cos(th), 40 * u, 40 * s * Math.sin(th)));
      }
      api.add(new THREE.Points(
        new THREE.BufferGeometry().setFromPoints(starPts),
        new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, sizeAttenuation: true, transparent: true, opacity: 0.75 })
      ));

      var earthGroup = new THREE.Group();
      api.add(earthGroup);
      var earth = new THREE.Mesh(
        new THREE.SphereGeometry(1, 72, 48),
        new THREE.MeshStandardMaterial({ map: makeEarthTexture(THREE), roughness: 0.95, metalness: 0 })
      );
      earthGroup.add(earth);
      api.add(new THREE.Mesh(
        new THREE.SphereGeometry(1.035, 48, 32),
        new THREE.MeshBasicMaterial({ color: 0x6fc3ff, transparent: true, opacity: 0.13, side: THREE.BackSide })
      ));

      // 纬线与经线
      var lineGroup = new THREE.Group();
      earthGroup.add(lineGroup);
      lineGroup.add(lineLoop(THREE, circleAtLat(THREE, 0, 1.003), 0xffffff, 0.7));
      lineGroup.add(lineLoop(THREE, circleAtLat(THREE, 23.44, 1.003), 0xffb703, 0.9));
      lineGroup.add(lineLoop(THREE, circleAtLat(THREE, -23.44, 1.003), 0xffb703, 0.9));
      lineGroup.add(lineLoop(THREE, circleAtLat(THREE, 66.56, 1.003), 0x4ea8de, 0.9));
      lineGroup.add(lineLoop(THREE, circleAtLat(THREE, -66.56, 1.003), 0x4ea8de, 0.9));
      var mer = [];
      for (var la = -90; la <= 90; la += 2) mer.push(Scene3D.ll2xyz(la, 0, 1.003));
      for (var lb2 = 90; lb2 >= -90; lb2 -= 2) mer.push(Scene3D.ll2xyz(lb2, 180, 1.003));
      lineGroup.add(lineLoop(THREE, mer, 0xffffff, 0.35));
      var mer120 = [];
      for (var lc = -90; lc <= 90; lc += 2) mer120.push(Scene3D.ll2xyz(lc, 120, 1.003));
      lineGroup.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(mer120),
        new THREE.LineBasicMaterial({ color: 0xef6461, transparent: true, opacity: 0.8 })
      ));

      // 城市
      var cities = window.GK_COMMON.cities;
      var cityItems = [];
      cities.forEach(function (c) {
        var m = new THREE.Mesh(
          new THREE.SphereGeometry(c.home ? 0.03 : 0.022, 14, 14),
          new THREE.MeshBasicMaterial({ color: c.home ? 0xffb703 : 0xffffff })
        );
        m.position.copy(Scene3D.ll2xyz(c.lat, c.lon, 1.01));
        earthGroup.add(m);
        var lb = api.label(c.name, {
          size: c.home ? 0.17 : 0.15, fontSize: 24,
          bg: c.home ? "rgba(255,183,3,0.92)" : "rgba(12,17,30,0.78)",
          color: c.home ? "#1a1300" : "#ffffff",
          anchor: "top", depthTest: false
        });
        lb.position.copy(Scene3D.ll2xyz(c.lat, c.lon, 1.04));
        // 纵向错开：海口在下方，平凉居中，其余在上方；横向由每帧按屏幕位置决定向外展开
        lb.center.set(0.5, c.home ? 0.5 : (c.lat > 18 && c.lat < 30 ? 1 : 0));
        earthGroup.add(lb);
        cityItems.push({ label: lb, pos: Scene3D.ll2xyz(c.lat, c.lon, 1), side: 0 });
      });

      // 太阳一侧
      var termRing = lineLoop(THREE, (function () {
        var p = [];
        for (var a = 0; a <= 360; a += 2) p.push(new THREE.Vector3(Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180), 0));
        return p;
      })(), 0xffd166, 0.95);
      termRing.scale.setScalar(1.006);
      api.add(termRing);

      var subPoint = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xff4d4d })
      );
      api.add(subPoint);
      var subLabel = api.label("太阳直射点", { size: 0.18, fontSize: 24, bg: "rgba(239,71,111,0.9)", depthTest: false, anchor: "top" });
      api.add(subLabel);

      var sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlow(THREE), transparent: true, depthWrite: false }));
      sunSprite.scale.set(1.3, 1.3, 1);
      api.add(sunSprite);

      var rayGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      var ray = new THREE.Line(rayGeo, new THREE.LineDashedMaterial({ color: 0xffe08a, dashSize: 0.08, gapSize: 0.06, transparent: true, opacity: 0.8 }));
      api.add(ray);

      // ---------- 状态 ----------
      var st = { day: U.dayOfYear(new Date()), time: 12, auto: false, showLines: true, showTerm: true };

      function declination(day) {
        return 23.44 * Math.sin(2 * Math.PI * (day - 80) / 365);
      }
      function dayLength(lat, dec) {
        var v = -Math.tan(lat * Math.PI / 180) * Math.tan(dec * Math.PI / 180);
        if (v <= -1) return 24;
        if (v >= 1) return 0;
        return 2 * Math.acos(v) * 180 / Math.PI / 15;
      }
      function noonHeight(lat, dec) { return 90 - Math.abs(lat - dec); }
      function fmtLat(v) { return Math.abs(v).toFixed(1) + "°" + (v >= 0 ? "N" : "S"); }
      function fmtDate(day) {
        var d = U.dateFromDay(2027, day);
        return (d.getMonth() + 1) + "月" + d.getDate() + "日";
      }

      ui.innerHTML =
        '<div class="control"><label>日期 <span id="e-date"></span></label>' +
        '<input type="range" id="e-day" min="1" max="365" step="1" value="' + st.day + '"></div>' +
        '<div class="row" style="margin-bottom:12px">' +
        '<button class="btn small" data-day="80">春分</button>' +
        '<button class="btn small" data-day="172">夏至</button>' +
        '<button class="btn small" data-day="265">秋分</button>' +
        '<button class="btn small" data-day="355">冬至</button>' +
        '<button class="btn small" data-day="today">今天</button></div>' +
        '<div class="control"><label>北京时间 <span id="e-time"></span></label>' +
        '<input type="range" id="e-hour" min="0" max="24" step="0.25" value="12"></div>' +
        '<div class="row" style="margin-bottom:12px">' +
        '<button class="btn small" id="e-auto">自动自转</button>' +
        '<button class="btn small" id="e-lines">经纬线</button>' +
        '<button class="btn small" id="e-term">晨昏线</button></div>' +
        '<div class="readouts" style="margin-bottom:12px">' +
        '<div class="readout"><div class="k">太阳直射点</div><div class="v" id="e-dec"></div></div>' +
        '<div class="readout"><div class="k">平凉昼长</div><div class="v" id="e-pd"></div></div>' +
        '<div class="readout"><div class="k">平凉正午太阳高度</div><div class="v" id="e-ph"></div></div>' +
        "</div>" +
        '<table style="margin-bottom:12px"><thead><tr><th>城市</th><th class="num">昼长</th><th class="num">正午太阳高度</th></tr></thead><tbody id="e-tbody"></tbody></table>' +
        '<div class="note exam"><b>高考怎么考：</b>直射点在北半球，北半球昼长夜短、纬度越高昼越长；直射点北移，北半球昼渐长。正午太阳高度看“离直射点有多远”，直射点所在纬线为90°。地方时东早西晚，每15°差1小时，北京时间是120°E的地方时。</div>';

      var $ = function (id) { return ui.querySelector("#" + id); };
      var elDay = $("e-day"), elHour = $("e-hour");

      function apply() {
        var dec = declination(st.day);
        var lambda = 120 - (st.time - 12) * 15;
        earthGroup.rotation.y = -lambda * Math.PI / 180;

        var sunDir = Scene3D.ll2xyz(dec, 0, 1);
        sunLight.position.copy(sunDir.clone().multiplyScalar(6));
        sunSprite.position.copy(sunDir.clone().multiplyScalar(3.3));
        subPoint.position.copy(sunDir.clone().multiplyScalar(1.02));
        subLabel.position.copy(sunDir.clone().multiplyScalar(1.06));
        termRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), sunDir);
        var pos = rayGeo.attributes.position;
        pos.setXYZ(0, sunDir.x * 1.03, sunDir.y * 1.03, sunDir.z * 1.03);
        pos.setXYZ(1, sunDir.x * 2.9, sunDir.y * 2.9, sunDir.z * 2.9);
        pos.needsUpdate = true;
        ray.computeLineDistances();

        termRing.visible = st.showTerm;
        lineGroup.visible = st.showLines;

        $("e-date").textContent = fmtDate(st.day) + " " + U.solarTermName(st.day);
        var hh = Math.floor(st.time), mm = Math.round((st.time - hh) * 60);
        $("e-time").textContent = U.pad(hh % 24) + ":" + U.pad(mm);
        $("e-dec").textContent = fmtLat(dec);
        $("e-pd").textContent = dayLength(35.5, dec).toFixed(1) + " 小时";
        $("e-ph").textContent = noonHeight(35.5, dec).toFixed(1) + "°";
        var rows = "";
        cities.forEach(function (c) {
          rows += "<tr><td>" + c.name + (c.home ? "（你家）" : "") + '</td><td class="num">' +
            dayLength(c.lat, dec).toFixed(1) + '小时</td><td class="num">' + noonHeight(c.lat, dec).toFixed(1) + "°</td></tr>";
        });
        $("e-tbody").innerHTML = rows;
      }

      elDay.addEventListener("input", function () { st.day = +elDay.value; apply(); });
      elHour.addEventListener("input", function () { st.time = +elHour.value; apply(); });
      U.$$("button[data-day]", ui).forEach(function (b) {
        b.addEventListener("click", function () {
          var v = b.getAttribute("data-day");
          st.day = v === "today" ? U.dayOfYear(new Date()) : +v;
          elDay.value = st.day;
          apply();
        });
      });
      $("e-auto").addEventListener("click", function () {
        st.auto = !st.auto;
        this.classList.toggle("primary", st.auto);
        this.textContent = st.auto ? "暂停自转" : "自动自转";
      });
      $("e-lines").addEventListener("click", function () {
        st.showLines = !st.showLines;
        this.classList.toggle("primary", st.showLines);
        apply();
      });
      $("e-term").addEventListener("click", function () {
        st.showTerm = !st.showTerm;
        this.classList.toggle("primary", st.showTerm);
        apply();
      });

      // 城市标签：转到背面就隐藏；始终朝外展开，避免压到别的标签
      var _v = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3();
      api.onFrame(function () {
        _c.copy(api.camera.position).normalize();
        for (var i = 0; i < cityItems.length; i++) {
          var it = cityItems[i];
          _v.copy(it.pos).applyMatrix4(earthGroup.matrixWorld).normalize();
          it.label.visible = _v.dot(_c) > 0.15;
          _p.copy(_v).project(api.camera);
          var side = _p.x > 0.06 ? 1 : (_p.x < -0.06 ? -1 : it.side);
          if (side !== it.side) { it.side = side; it.label.center.x = side >= 0 ? 0 : 1; }
        }
      });

      api.onFrame(function (dt) {
        if (!st.auto) return;
        st.time = (st.time + dt * 1.2) % 24;
        elHour.value = st.time;
        apply();
      });

      apply();
      return { api: api, dispose: function () { api.dispose(); } };
    }
  };
})();
