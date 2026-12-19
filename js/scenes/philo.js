(function () {
  var Labs = window.Labs = window.Labs || {};

  function disposeGroup(api, group) {
    if (!group) return;
    group.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    api.scene.remove(group);
  }

  function stdMat(THREE, color, intensity) {
    return new THREE.MeshStandardMaterial({
      color: color, emissive: color, emissiveIntensity: intensity == null ? 0.35 : intensity, roughness: 0.45
    });
  }

  function ringLine(THREE, r, color) {
    var pts = [];
    for (var a = 0; a <= 360; a += 3) pts.push(new THREE.Vector3(r * Math.cos(a * Math.PI / 180), 0, r * Math.sin(a * Math.PI / 180)));
    return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: color || 0x3a4a6e, transparent: true, opacity: 0.9 }));
  }

  var MODELS = {
    main: {
      name: "主次矛盾",
      explain: "<b>原理：</b>主要矛盾在事物发展过程中处于支配地位、对事物发展起决定作用；次要矛盾也会影响事物发展。主要矛盾和次要矛盾在一定条件下可以相互转化。<br><b>方法论：</b>坚持两点论和重点论相统一，办事情要善于抓住重点，同时统筹兼顾。<br><b>高考怎么考：</b>材料里出现“关键、核心、首要、突破口”，一般就是在说主要矛盾。设问常要你“先抓什么、再兼顾什么”。",
      humor: "主要矛盾就是那个不解决就睡不着的任务，次要矛盾是“明天再说也行”的那一堆。",
      build: function (api) {
        var THREE = api.THREE, g = new THREE.Group();
        var big = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), stdMat(THREE, 0xef476f));
        var small = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 18), stdMat(THREE, 0x4ea8de));
        var core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), stdMat(THREE, 0xffb703, 0.6));
        g.add(big); g.add(small); g.add(core);
        g.add(ringLine(THREE, 1.7)); g.add(ringLine(THREE, 1.0, 0x2d3a57));
        var lb1 = api.label("主要矛盾", { size: 0.26, fontSize: 24, border: "#ef476f", depthTest: false, anchor: "bottom" });
        var lb2 = api.label("次要矛盾", { size: 0.24, fontSize: 24, border: "#4ea8de", depthTest: false, anchor: "bottom" });
        var lb3 = api.label("中心任务", { size: 0.22, fontSize: 22, depthTest: false, anchor: "bottom" });
        lb3.position.set(0, 0.32, 0);
        g.add(lb1); g.add(lb2); g.add(lb3);
        return {
          group: g,
          update: function (dt, t) {
            big.position.set(1.7 * Math.cos(t * 0.6), 0, 1.7 * Math.sin(t * 0.6));
            small.position.set(1.0 * Math.cos(-t * 0.95), 0, 1.0 * Math.sin(-t * 0.95));
            lb1.position.set(big.position.x, 0.6, big.position.z);
            lb2.position.set(small.position.x, 0.36, small.position.z);
          }
        };
      }
    },

    aspect: {
      name: "矛盾的主次方面",
      explain: "<b>原理：</b>矛盾的主要方面处于支配地位、起主导作用，事物的性质主要由主要矛盾的主要方面决定；矛盾的次要方面影响事物的性质。矛盾的主次方面在一定条件下相互转化，事物性质也随之改变。<br><b>方法论：</b>看问题要全面，分清主流和支流，不能只看一面。<br><b>高考怎么考：</b>“总体上”“主流”“但也存在”是典型信号。评价类设问要既说成绩也说问题，并指出矛盾主要方面决定性质。",
      humor: "一件事九成是好的、一成是问题，性质还是好的——但那一成你不能装看不见。",
      build: function (api) {
        var THREE = api.THREE, g = new THREE.Group();
        var matA = stdMat(THREE, 0xffb703, 0.8);
        var matB = stdMat(THREE, 0x4ea8de, 0.15);
        var a = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24, 0, Math.PI), matA);
        var b = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24, Math.PI, Math.PI), matB);
        var spin = new THREE.Group();
        spin.add(a); spin.add(b);
        g.add(spin);
        var lbA = api.label("主要方面", { size: 0.28, fontSize: 24, border: "#ffb703", depthTest: false });
        var lbB = api.label("次要方面", { size: 0.28, fontSize: 24, border: "#4ea8de", depthTest: false });
        g.add(lbA); g.add(lbB);
        var v = 0, target = 0;
        return {
          group: g,
          control: {
            html: '<div class="row"><button class="btn small" id="ph-swap">主次转化</button></div>',
            bind: function (ui) {
              ui.querySelector("#ph-swap").addEventListener("click", function () {
                target = target === 0 ? 1 : 0;
                U.toast(target ? "条件变化：次要方面上升为主要方面，事物性质改变" : "回到原来的主次关系");
              });
            }
          },
          update: function (dt, t) {
            v += (target - v) * (1 - Math.exp(-dt * 3));
            matA.emissiveIntensity = 0.8 * (1 - v) + 0.15 * v;
            matB.emissiveIntensity = 0.15 * (1 - v) + 0.8 * v;
            spin.rotation.y = t * 0.5;
            lbA.position.set(Math.cos(spin.rotation.y) * 1.25, 0, -Math.sin(spin.rotation.y) * 1.25);
            lbB.position.set(-lbA.position.x, 0, -lbA.position.z);
          }
        };
      }
    },

    quantity: {
      name: "量变与质变",
      explain: "<b>原理：</b>量变是数量增减和场所变更，是渐进的、不显著的；质变是事物根本性质的变化。量变是质变的必要准备，质变是量变的必然结果；量变达到一定程度必然引起质变。<br><b>方法论：</b>重视量的积累，为实现质变创造条件；抓住时机促成质变；坚持适度原则，注意“度”。<br><b>高考怎么考：</b>“循序渐进”“积累”“时机”“适度”是高频词。答题时先写量变质变关系，再结合材料说明。",
      humor: "一块砖不算墙，垒到一定块数它就成了墙——这就是度。",
      build: function (api) {
        var THREE = api.THREE, g = new THREE.Group();
        var boxes = [];
        for (var i = 0; i < 10; i++) {
          var m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.9), stdMat(THREE, 0x4ea8de, 0.25));
          m.position.y = 0.14 + i * 0.27;
          m.visible = false;
          g.add(m);
          boxes.push(m);
        }
        var linePts = [new THREE.Vector3(-0.9, 0.14 + 7 * 0.27 + 0.13, 0), new THREE.Vector3(0.9, 0.14 + 7 * 0.27 + 0.13, 0)];
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePts),
          new THREE.LineDashedMaterial({ color: 0xff4d4d, dashSize: 0.08, gapSize: 0.06 })).computeLineDistances());
        var lbDeg = api.label("度（临界点）", { size: 0.24, fontSize: 24, bg: "rgba(239,71,111,0.9)", depthTest: false });
        lbDeg.position.set(1.15, 0.14 + 7 * 0.27 + 0.13, 0);
        g.add(lbDeg);
        var lb = api.label("量变", { size: 0.26, fontSize: 24, depthTest: false });
        g.add(lb);
        var lb2 = api.label("质变！", { size: 0.34, fontSize: 28, bg: "rgba(255,183,3,0.95)", color: "#1a1300", depthTest: false });
        lb2.visible = false;
        g.add(lb2);
        var count = 0, acc = 0, done = false;
        return {
          group: g,
          control: {
            html: '<div class="row"><button class="btn small" id="ph-reset">重新积累</button></div>',
            bind: function (ui) {
              ui.querySelector("#ph-reset").addEventListener("click", function () {
                count = 0; acc = 0; done = false; lb2.visible = false;
                boxes.forEach(function (b) { b.visible = false; b.material.color.set(0x4ea8de); b.material.emissive.set(0x4ea8de); });
              });
            }
          },
          update: function (dt) {
            acc += dt;
            if (acc > 0.55 && count < 10) {
              acc = 0;
              boxes[count].visible = true;
              count++;
              if (count === 8 && !done) {
                done = true;
                lb2.visible = true;
                boxes.forEach(function (b) { b.material.color.set(0xffb703); b.material.emissive.set(0xffb703); });
                U.toast("量变达到一定程度，质变发生", "good");
              }
            }
            lb.position.set(-1.2, 0.3 + count * 0.13, 0);
            lb.setText(done ? "量变已完成" : "量变中：" + count + "/10");
            lb2.position.set(0, 0.14 + 9 * 0.27 + 0.4, 0);
          }
        };
      }
    },

    negation: {
      name: "否定之否定",
      explain: "<b>原理：</b>辩证否定是事物自身的否定，是发展的环节，也是联系的环节，实质是扬弃。事物的发展是前进性与曲折性的统一，呈螺旋式上升、波浪式前进。<br><b>方法论：</b>对未来充满信心，热情支持新事物成长，同时做好走曲折道路的准备。<br><b>高考怎么考：</b>材料出现“曲折”“反复”“但最终”这类词，常考前进性与曲折性统一。",
      humor: "螺旋上升的意思是：你以为自己在原地打转，其实你一直在往上走。",
      build: function (api) {
        var THREE = api.THREE, g = new THREE.Group();
        var pts = [];
        for (var i = 0; i <= 200; i++) {
          var t = i / 200, ang = t * Math.PI * 6;
          pts.push(new THREE.Vector3(1.2 * Math.cos(ang), -1.4 + t * 2.8, 1.2 * Math.sin(ang)));
        }
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: 0x4ea8de })));
        var marks = [
          { t: 0.08, name: "肯定", color: 0x2ec4b6 },
          { t: 0.5, name: "否定", color: 0xef6461 },
          { t: 0.92, name: "否定之否定", color: 0xffb703 }
        ];
        marks.forEach(function (m) {
          var ang = m.t * Math.PI * 6;
          var p = new THREE.Vector3(1.2 * Math.cos(ang), -1.4 + m.t * 2.8, 1.2 * Math.sin(ang));
          var s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), stdMat(THREE, m.color, 0.6));
          s.position.copy(p);
          g.add(s);
          var lb = api.label(m.name, { size: 0.26, fontSize: 24, border: "#" + m.color.toString(16).padStart(6, "0"), depthTest: false, anchor: "bottom" });
          lb.position.set(p.x * 1.25, p.y + 0.2, p.z * 1.25);
          g.add(lb);
        });
        var ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), stdMat(THREE, 0xffffff, 0.9));
        g.add(ball);
        return {
          group: g,
          update: function (dt, t) {
            var u = (t * 0.06) % 1;
            var ang = u * Math.PI * 6;
            ball.position.set(1.2 * Math.cos(ang), -1.4 + u * 2.8, 1.2 * Math.sin(ang));
          }
        };
      }
    },

    practice: {
      name: "实践与认识",
      explain: "<b>原理：</b>实践是认识的基础：实践是认识的来源、动力、目的和检验真理的唯一标准。认识具有无限性、上升性，追求真理是一个永无止境的过程。<br><b>方法论：</b>坚持实践第一的观点，重视科学理论的指导作用，在实践中检验和发展真理。<br><b>高考怎么考：</b>“从实践中来”“试点推广”“反复试验”是常见情境，答题要写出实践是认识的基础，再说明认识要回到实践中去。",
      humor: "认识不是想出来的，是干出来的；光想不练，等于没学。",
      build: function (api) {
        var THREE = api.THREE, g = new THREE.Group();
        g.add(ringLine(THREE, 1.6, 0x4ea8de));
        var names = ["实践", "认识", "再实践"];
        var colors = [0x2ec4b6, 0xffb703, 0xef6461];
        names.forEach(function (nm, i) {
          var ang = i / 3 * Math.PI * 2;
          var p = new THREE.Vector3(1.6 * Math.cos(ang), 0, 1.6 * Math.sin(ang));
          var s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 18), stdMat(THREE, colors[i], 0.55));
          s.position.copy(p);
          g.add(s);
          var lb = api.label(nm, { size: 0.28, fontSize: 26, border: "#" + colors[i].toString(16).padStart(6, "0"), depthTest: false, anchor: "bottom" });
          lb.position.set(p.x * 1.2, 0.28, p.z * 1.2);
          g.add(lb);
        });
        var ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), stdMat(THREE, 0xffffff, 0.9));
        g.add(ball);
        var lb = api.label("认识发展：实践—认识—再实践", { size: 0.24, fontSize: 22, depthTest: false });
        lb.position.set(0, -0.35, 0);
        g.add(lb);
        return {
          group: g,
          update: function (dt, t) {
            var ang = t * 0.7;
            ball.position.set(1.6 * Math.cos(ang), 0, 1.6 * Math.sin(ang));
          }
        };
      }
    }
  };

  Labs.philo = {
    id: "philo",
    name: "哲学 3D 实验室",
    subject: "politics",
    hint: "点右侧按钮切换模型 · 拖拽旋转",
    mount: function (stage, ui) {
      var api = Scene3D.create(stage, {
        fov: 45, theta: 0.7, phi: 1.15, radius: 5.2, minRadius: 2.6, maxRadius: 10, autoRotate: true, autoSpeed: 0.22
      });
      var THREE = api.THREE;
      api.add(new THREE.AmbientLight(0xffffff, 0.6));
      var dl = new THREE.DirectionalLight(0xffffff, 0.8);
      dl.position.set(3, 5, 4);
      api.add(dl);
      var sp = [];
      for (var i = 0; i < 220; i++) {
        var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        sp.push(new THREE.Vector3(28 * s * Math.cos(th), 28 * u, 28 * s * Math.sin(th)));
      }
      api.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(sp),
        new THREE.PointsMaterial({ color: 0xffffff, size: 0.15, transparent: true, opacity: 0.65 })));

      var keys = Object.keys(MODELS);
      var cur = null, curKey = null;

      ui.innerHTML = '<div class="chips" style="margin-bottom:12px">' +
        keys.map(function (k) { return '<span class="chip" data-k="' + k + '">' + MODELS[k].name + "</span>"; }).join("") +
        '</div><div id="ph-ctrl" style="margin-bottom:12px"></div>' +
        '<div class="note" id="ph-exp"></div><div class="note humor" id="ph-humor" style="margin-top:10px"></div>';

      function show(key) {
        if (cur) disposeGroup(api, cur.group);
        curKey = key;
        cur = MODELS[key].build(api);
        api.scene.add(cur.group);
        U.$$(".chip[data-k]", ui).forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-k") === key); });
        ui.querySelector("#ph-exp").innerHTML = "<b>" + MODELS[key].name + "</b><br>" + MODELS[key].explain;
        ui.querySelector("#ph-humor").innerHTML = "<b>吐槽：</b>" + MODELS[key].humor;
        var box = ui.querySelector("#ph-ctrl");
        box.innerHTML = cur.control ? cur.control.html : "";
        if (cur.control) cur.control.bind(box);
      }

      U.$$(".chip[data-k]", ui).forEach(function (c) {
        c.addEventListener("click", function () { show(c.getAttribute("data-k")); });
      });

      api.onFrame(function (dt, t) { if (cur && cur.update) cur.update(dt, t); });

      show(keys[0]);
      return { api: api, dispose: function () { api.dispose(); } };
    }
  };

  // ================= 经济沙盘 =================
  Labs.econ = {
    id: "econ",
    name: "经济沙盘",
    subject: "politics",
    hint: "拖拽旋转 · 滑块移动供求曲线",
    mount: function (stage, ui) {
      var api = Scene3D.create(stage, {
        fov: 45, theta: 0.35, phi: 1.3, radius: 6.2, minRadius: 3, maxRadius: 12,
        target: [0, 1.1, 0], autoRotate: false
      });
      var THREE = api.THREE;
      api.add(new THREE.AmbientLight(0xffffff, 0.7));
      var dl = new THREE.DirectionalLight(0xffffff, 0.7);
      dl.position.set(3, 5, 5);
      api.add(dl);

      var back = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.6),
        new THREE.MeshBasicMaterial({ color: 0x1b2438, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
      back.position.set(0.1, 1.2, -0.05);
      api.add(back);

      function axis(from, to, color) {
        return new THREE.Line(new THREE.BufferGeometry().setFromPoints([from, to]),
          new THREE.LineBasicMaterial({ color: color || 0x98a6c2 }));
      }
      api.add(axis(new THREE.Vector3(-1.7, 0, 0), new THREE.Vector3(1.9, 0, 0)));
      api.add(axis(new THREE.Vector3(-1.7, 0, 0), new THREE.Vector3(-1.7, 2.5, 0)));
      var lq = api.label("数量 Q", { size: 0.2, fontSize: 22, depthTest: false });
      lq.position.set(1.75, -0.2, 0);
      api.add(lq);
      var lp = api.label("价格 P", { size: 0.2, fontSize: 22, depthTest: false });
      lp.position.set(-1.95, 2.45, 0);
      api.add(lp);

      var mode = "supply";
      var st = { dShift: 0, sShift: 0 };
      var curveMat = function (color) { return new THREE.LineBasicMaterial({ color: color }); };
      var dLine = new THREE.Line(new THREE.BufferGeometry(), curveMat(0x4ea8de));
      var sLine = new THREE.Line(new THREE.BufferGeometry(), curveMat(0xffb703));
      var vLine = new THREE.Line(new THREE.BufferGeometry(), curveMat(0x2ec4b6));
      var pLine = new THREE.Line(new THREE.BufferGeometry(), curveMat(0xef6461));
      api.add(dLine); api.add(sLine); api.add(vLine); api.add(pLine);
      var eq = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), stdMat(THREE, 0xff4d4d, 0.8));
      api.add(eq);
      var eqLabel = api.label("均衡点", { size: 0.22, fontSize: 24, bg: "rgba(239,71,111,0.9)", depthTest: false, anchor: "bottom" });
      api.add(eqLabel);
      var mover = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), stdMat(THREE, 0xffffff, 0.9));
      api.add(mover);
      var lbD = api.label("需求 D", { size: 0.2, fontSize: 22, border: "#4ea8de", depthTest: false });
      var lbS = api.label("供给 S", { size: 0.2, fontSize: 22, border: "#ffb703", depthTest: false });
      var lbV = api.label("价值", { size: 0.2, fontSize: 22, border: "#2ec4b6", depthTest: false });
      var lbP = api.label("价格", { size: 0.2, fontSize: 22, border: "#ef6461", depthTest: false });
      api.add(lbD); api.add(lbS); api.add(lbV); api.add(lbP);

      function setLine(line, pts) {
        line.geometry.dispose();
        line.geometry = new THREE.BufferGeometry().setFromPoints(pts);
      }
      function xOf(q) { return -1.7 + q * 3.4; }
      function yOf(p) { return p * 1.1; }

      function apply() {
        var supply = mode === "supply";
        dLine.visible = sLine.visible = eq.visible = eqLabel.visible = lbD.visible = lbS.visible = supply;
        vLine.visible = pLine.visible = mover.visible = lbV.visible = lbP.visible = !supply;
        if (supply) {
          var a = 2.0 + st.dShift, b = 0.55;
          var c = 0.25 + st.sShift, d = 0.45;
          var dp = [], sp2 = [];
          for (var q = 0; q <= 1.001; q += 0.05) {
            dp.push(new THREE.Vector3(xOf(q), yOf(Math.max(0, a - b * q)), 0));
            sp2.push(new THREE.Vector3(xOf(q), yOf(Math.max(0, c + d * q)), 0));
          }
          setLine(dLine, dp); setLine(sLine, sp2);
          var Q = (a - c) / (b + d), P = a - b * Q;
          Q = Math.max(0, Math.min(1, Q));
          eq.position.set(xOf(Q), yOf(P), 0);
          eqLabel.position.set(xOf(Q), yOf(P) + 0.12, 0);
          lbD.position.set(xOf(0.9), yOf(Math.max(0, a - b * 0.9)) + 0.18, 0);
          lbS.position.set(xOf(0.9), yOf(Math.max(0, c + d * 0.9)) + 0.18, 0);
          var rp = ui.querySelector("#ec-p"), rq = ui.querySelector("#ec-q");
          if (rp) rp.textContent = P.toFixed(2);
          if (rq) rq.textContent = Q.toFixed(2);
        } else {
          var vp = [], pp = [];
          for (var q2 = 0; q2 <= 1.001; q2 += 0.02) {
            vp.push(new THREE.Vector3(xOf(q2), yOf(1.1), 0));
            pp.push(new THREE.Vector3(xOf(q2), yOf(1.1 + 0.42 * Math.sin(q2 * 14)), 0.12));
          }
          setLine(vLine, vp); setLine(pLine, pp);
          lbV.position.set(xOf(0.95), yOf(1.1) - 0.25, 0);
          lbP.position.set(xOf(0.05), yOf(1.1 + 0.42 * Math.sin(0.7)) + 0.25, 0.12);
        }
      }

      ui.innerHTML =
        '<div class="row" style="margin-bottom:12px">' +
        '<button class="btn small primary" id="ec-m1">供求与均衡</button>' +
        '<button class="btn small" id="ec-m2">价格围绕价值波动</button></div>' +
        '<div id="ec-supply">' +
        '<div class="control"><label>需求曲线移动 <span id="ec-dv">0</span></label><input type="range" id="ec-d" min="-0.6" max="0.6" step="0.05" value="0"></div>' +
        '<div class="control"><label>供给曲线移动 <span id="ec-sv">0</span></label><input type="range" id="ec-s" min="-0.4" max="0.4" step="0.05" value="0"></div>' +
        '<div class="readouts" style="margin-bottom:12px">' +
        '<div class="readout"><div class="k">均衡价格</div><div class="v" id="ec-p">-</div></div>' +
        '<div class="readout"><div class="k">均衡数量</div><div class="v" id="ec-q">-</div></div></div>' +
        '<div class="note exam"><b>原理：</b>供求影响价格。需求增加（曲线右移），均衡价格上升、数量增加；供给增加（曲线右移），均衡价格下降、数量增加。价格围绕价值上下波动是价值规律的表现形式。<br><b>高考怎么考：</b>材料里“价格上涨”“扩大生产”“供不应求”，要能写出供求与价格相互影响的双向关系。</div>' +
        "</div>" +
        '<div id="ec-value" style="display:none">' +
        '<div class="note exam"><b>原理：</b>价值决定价格，供求影响价格。价格围绕价值上下波动，不是对价值规律的违背，而是价值规律的表现形式。<br><b>高考怎么考：</b>常考“价格波动的原因”“为什么价格围绕价值波动”。答题要点：价值决定价格、供求影响价格、价值规律要求等价交换。</div>' +
        "</div>";

      function setMode(m) {
        mode = m;
        ui.querySelector("#ec-m1").classList.toggle("primary", m === "supply");
        ui.querySelector("#ec-m2").classList.toggle("primary", m === "value");
        ui.querySelector("#ec-supply").style.display = m === "supply" ? "block" : "none";
        ui.querySelector("#ec-value").style.display = m === "value" ? "block" : "none";
        apply();
      }
      ui.querySelector("#ec-m1").addEventListener("click", function () { setMode("supply"); });
      ui.querySelector("#ec-m2").addEventListener("click", function () { setMode("value"); });
      ui.querySelector("#ec-d").addEventListener("input", function () {
        st.dShift = +this.value;
        ui.querySelector("#ec-dv").textContent = (st.dShift > 0 ? "+" : "") + st.dShift.toFixed(2);
        apply();
      });
      ui.querySelector("#ec-s").addEventListener("input", function () {
        st.sShift = +this.value;
        ui.querySelector("#ec-sv").textContent = (st.sShift > 0 ? "+" : "") + st.sShift.toFixed(2);
        apply();
      });

      api.onFrame(function (dt, t) {
        if (mode !== "value") return;
        var q = (t * 0.08) % 1;
        mover.position.set(xOf(q), yOf(1.1 + 0.42 * Math.sin(q * 14)), 0.12);
      });

      apply();
      return { api: api, dispose: function () { api.dispose(); } };
    }
  };
})();
