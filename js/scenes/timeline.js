(function () {
  var Labs = window.Labs = window.Labs || {};

  function buildNodeMesh(api, node, opts) {
    var THREE = api.THREE;
    var g = new THREE.Group();
    var sphere = new THREE.Mesh(
      new THREE.SphereGeometry(opts.r || 0.16, 24, 18),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(node.color || "#4ea8de"),
        emissive: new THREE.Color(node.color || "#4ea8de"),
        emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.1
      })
    );
    g.add(sphere);
    var hit = new THREE.Mesh(
      new THREE.SphereGeometry((opts.r || 0.16) * 2.1, 12, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.userData.ref = node;
    g.add(hit);
    api.addPickable(hit);
    g.userData.sphere = sphere;
    g.userData.node = node;
    return g;
  }

  function highlight(group, on) {
    var s = group.userData.sphere;
    if (!s) return;
    s.material.emissiveIntensity = on ? 1.1 : 0.45;
    s.scale.setScalar(on ? 1.45 : 1);
  }

  // ================= 历史时间隧道 =================
  Labs.timeline = {
    id: "timeline",
    name: "历史时间隧道",
    subject: "history",
    hint: "拖拽旋转 · 滚轮缩放 · 点击发光球看那个时期",
    mount: function (stage, ui, opts) {
      opts = opts || {};
      var nodes = (opts.nodes || []).slice().sort(function (a, b) { return (a.year || 0) - (b.year || 0); });
      var api = Scene3D.create(stage, {
        fov: 45, theta: 0.9, phi: 1.15, radius: 7.5, minRadius: 3, maxRadius: 16,
        target: [0, 0, 0], autoRotate: false,
        onPick: function (o) { var n = o && o.userData && o.userData.ref; if (n && n.id) select(n.id); }
      });
      var THREE = api.THREE;
      api.add(new THREE.AmbientLight(0xffffff, 0.6));
      var dl = new THREE.DirectionalLight(0xffffff, 0.9);
      dl.position.set(4, 6, 5);
      api.add(dl);

      // 星空
      var sp = [];
      for (var i = 0; i < 260; i++) {
        var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        sp.push(new THREE.Vector3(30 * s * Math.cos(th), 30 * u, 30 * s * Math.sin(th)));
      }
      api.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(sp),
        new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.7 })));

      var R = 2.6, DY = 0.46, A = 0.62;
      var groups = {};
      var n = nodes.length;
      var yOf = function (i) { return (i - (n - 1) / 2) * DY; };
      var aOf = function (i) { return i * A; };

      // 中轴
      var axis = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, Math.max(2, n * DY + 1.2), 12),
        new THREE.MeshBasicMaterial({ color: 0x2d3a57, transparent: true, opacity: 0.6 })
      );
      api.add(axis);

      // 螺旋线（按相邻节点颜色渐变）
      var linePts = [], lineCols = [];
      var tmpA = new THREE.Color(), tmpB = new THREE.Color();
      for (var i = 0; i < n; i++) {
        var next = Math.min(n - 1, i + 1);
        for (var k = 0; k < 12; k++) {
          if (i === n - 1 && k > 0) break;
          var t = k / 12;
          var ang = aOf(i) + (aOf(next) - aOf(i)) * t;
          var y = yOf(i) + (yOf(next) - yOf(i)) * t;
          linePts.push(new THREE.Vector3(R * Math.cos(ang), y, R * Math.sin(ang)));
          tmpA.set(nodes[i].color || "#4ea8de");
          tmpB.set(nodes[next].color || "#4ea8de");
          var c = tmpA.clone().lerp(tmpB, t);
          lineCols.push(c.r, c.g, c.b);
        }
      }
      var lg = new THREE.BufferGeometry().setFromPoints(linePts);
      lg.setAttribute("color", new THREE.BufferAttribute(new Float32Array(lineCols), 3));
      api.add(new THREE.Line(lg, new THREE.LineBasicMaterial({ vertexColors: true })));

      // 节点
      nodes.forEach(function (nd, idx) {
        var g = buildNodeMesh(api, nd, { r: 0.17 });
        g.position.set(R * Math.cos(aOf(idx)), yOf(idx), R * Math.sin(aOf(idx)));
        api.add(g);
        var lb = api.label(nd.title + "\n" + (nd.span || ""), {
          size: 0.3, fontSize: 24, bg: "rgba(12,17,30,0.82)", border: nd.color, anchor: "top"
        });
        lb.position.set(g.position.x * 1.2, g.position.y + 0.28, g.position.z * 1.2);
        api.add(lb);
        groups[nd.id] = { group: g, label: lb, idx: idx, node: nd };
      });

      var eras = [];
      nodes.forEach(function (nd) { if (eras.indexOf(nd.era) < 0) eras.push(nd.era); });

      ui.innerHTML =
        '<div class="small muted" style="margin-bottom:8px">按时间顺序排的螺旋，从下往上走。越往上越接近今天。</div>' +
        '<div class="chips" style="margin-bottom:10px">' +
        eras.map(function (e) { return '<span class="chip" data-era="' + U.esc(e) + '">' + U.esc(e) + "</span>"; }).join("") +
        "</div>" +
        '<div class="row"><button class="btn small" id="tl-auto">自动巡航</button>' +
        '<button class="btn small" id="tl-prev">上一个</button>' +
        '<button class="btn small" id="tl-next">下一个</button></div>';

      var current = null, auto = false, timer = null;

      function select(id, fly) {
        var item = groups[id];
        if (!item) return;
        if (current && groups[current]) highlight(groups[current].group, false);
        current = id;
        highlight(item.group, true);
        if (fly !== false) {
          api.flyTo({
            target: [0, item.group.position.y, 0],
            radius: 8.5,
            phi: 1.25,
            theta: Math.PI / 2 - aOf(item.idx)
          });
        }
        if (opts.onSelect) opts.onSelect(item.node);
      }

      function step(d) {
        var ids = nodes.map(function (x) { return x.id; });
        var cur = ids.indexOf(current);
        var nx = (cur + d + ids.length) % ids.length;
        select(ids[nx]);
      }

      function setAuto(on) {
        auto = on;
        var b = ui.querySelector("#tl-auto");
        if (b) { b.classList.toggle("primary", auto); b.textContent = auto ? "停止巡航" : "自动巡航"; }
        if (timer) { clearInterval(timer); timer = null; }
        if (auto) timer = setInterval(function () { step(1); }, 4200);
      }

      ui.querySelector("#tl-auto").addEventListener("click", function () { setAuto(!auto); });
      ui.querySelector("#tl-prev").addEventListener("click", function () { setAuto(false); step(-1); });
      ui.querySelector("#tl-next").addEventListener("click", function () { setAuto(false); step(1); });
      U.$$(".chip[data-era]", ui).forEach(function (ch) {
        ch.addEventListener("click", function () {
          var era = ch.getAttribute("data-era");
          var first = nodes.filter(function (x) { return x.era === era; })[0];
          if (first) { setAuto(false); select(first.id); }
        });
      });

      api.onFrame(function (dt, t) {
        for (var id in groups) {
          var it = groups[id];
          var s = it.group.userData.sphere;
          s.position.y = Math.sin(t * 2 + it.idx) * 0.012;
        }
      });

      return {
        api: api,
        select: select,
        setAuto: setAuto,
        dispose: function () { if (timer) clearInterval(timer); api.dispose(); }
      };
    }
  };

  // ================= 知识星图（按「era 章节」分环，一眼看清知识结构） =================
  Labs.galaxy = {
    id: "galaxy",
    name: "知识星图",
    subject: "geo",
    hint: "拖拽旋转 · 滚轮缩放 · 点击星球看这个考点",
    mount: function (stage, ui, opts) {
      opts = opts || {};
      var nodes = opts.nodes || [];

      // 按 era（章节/模块）分组，保持教材顺序：同一圈是同一章节，从内圈到外圈展开
      var eras = [];
      nodes.forEach(function (nd) { var e = nd.era || "其他"; if (eras.indexOf(e) < 0) eras.push(e); });
      var eraColor = {};
      nodes.forEach(function (nd) { var e = nd.era || "其他"; if (!eraColor[e] && nd.color) eraColor[e] = nd.color; });

      var initR = Math.min(20, Math.max(8, 3 + eras.length * 1.3));
      var api = Scene3D.create(stage, {
        fov: 45, theta: 0.8, phi: 0.62, radius: initR, minRadius: 4, maxRadius: 26,
        target: [0, 0, 0], autoRotate: true, autoSpeed: 0.06,
        onPick: function (o) { var n = o && o.userData && o.userData.ref; if (n && n.id) select(n.id); }
      });
      var THREE = api.THREE;
      api.add(new THREE.AmbientLight(0xffffff, 0.65));
      var dl = new THREE.DirectionalLight(0xffffff, 0.9);
      dl.position.set(4, 6, 5);
      api.add(dl);

      var sp = [];
      for (var i = 0; i < 300; i++) {
        var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        sp.push(new THREE.Vector3(32 * s * Math.cos(th), 32 * u, 32 * s * Math.sin(th)));
      }
      api.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(sp),
        new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.7 })));

      var core = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 32, 24),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(opts.coreColor || "#4ea8de"),
          emissive: new THREE.Color(opts.coreColor || "#4ea8de"),
          emissiveIntensity: 0.5, roughness: 0.35
        })
      );
      api.add(core);
      var coreLabel = api.label(opts.coreText || "知识地图", {
        size: 0.42, fontSize: 28, bg: "rgba(12,17,30,0.75)", depthTest: false
      });
      coreLabel.position.set(0, 1.05, 0);
      api.add(coreLabel);

      // 星球上只放短标签，完整标题在右侧面板和选中后的标签里显示
      function shortTitle(t) {
        var s = String(t).replace(/（[^）]*）/g, "");
        if (s.length <= 6) return s;
        var i = s.indexOf("与");
        if (i >= 3) s = s.slice(0, i);
        return s.length > 8 ? s.slice(0, 7) + "…" : s;
      }

      var groups = {};
      var R0 = 2.6, STEP = 1.3;
      eras.forEach(function (e, ei) {
        var members = nodes.filter(function (nd) { return (nd.era || "其他") === e; });
        var ringR = R0 + ei * STEP;
        var ringCol = eraColor[e] || opts.coreColor || "#4ea8de";
        var holder = new THREE.Group();
        holder.rotation.z = (ei % 2 === 0 ? 0.16 : -0.16);
        api.add(holder);

        var pts = [];
        for (var a = 0; a <= 360; a += 3) {
          pts.push(new THREE.Vector3(ringR * Math.cos(a * Math.PI / 180), 0, ringR * Math.sin(a * Math.PI / 180)));
        }
        holder.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: new THREE.Color(ringCol), transparent: true, opacity: 0.5 })));

        // 章节名浮在环上
        var eLabel = api.label(e, {
          size: 0.34, fontSize: 24, bg: "rgba(12,17,30,0.72)", border: ringCol, anchor: "bottom", depthTest: false
        });
        eLabel.position.set(ringR * Math.cos(-Math.PI / 2), 0.9, ringR * Math.sin(-Math.PI / 2));
        holder.add(eLabel);

        members.forEach(function (nd, k) {
          var ang = k / members.length * Math.PI * 2 + ei * 0.5;
          var g = buildNodeMesh(api, nd, { r: 0.2 });
          g.position.set(ringR * Math.cos(ang), 0, ringR * Math.sin(ang));
          holder.add(g);
          var lb = api.label(shortTitle(nd.title), {
            size: 0.25, fontSize: 26, bg: "rgba(12,17,30,0.82)", border: nd.color, anchor: "bottom", depthTest: false
          });
          lb.position.set(g.position.x, 0.3 + (k % 2) * 0.42, g.position.z);
          lb.material.opacity = 0.85;
          holder.add(lb);
          groups[nd.id] = { group: g, label: lb, node: nd, short: shortTitle(nd.title) };
        });
      });

      function setLabel(item, full) {
        item.label.setText(full ? item.node.title : item.short);
        item.label.material.opacity = full ? 1 : 0.85;
      }

      var current = null;
      function select(id) {
        var item = groups[id];
        if (!item) return;
        if (current && groups[current]) {
          highlight(groups[current].group, false);
          setLabel(groups[current], false);
        }
        current = id;
        highlight(item.group, true);
        setLabel(item, true);
        if (opts.onSelect) opts.onSelect(item.node);
      }

      ui.innerHTML = '<div class="small muted">同一圈是同一章节，从内圈到外圈按教材顺序展开。点击任意星球，右侧会展开这个考点的内容。</div>';

      api.onFrame(function (dt, t) {
        core.scale.setScalar(1 + Math.sin(t * 1.6) * 0.03);
      });

      return { api: api, select: select, dispose: function () { api.dispose(); } };
    }
  };
})();
