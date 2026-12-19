(function () {
  var THREE = window.THREE;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  var FONT = '"Microsoft YaHei","PingFang SC","Hiragino Sans GB","Noto Sans CJK SC",sans-serif';

  function makeTextCanvas(text, o) {
    var fontSize = o.fontSize || 26;
    var font = (o.bold === false ? "" : "600 ") + fontSize + "px " + FONT;
    var c = document.createElement("canvas");
    var ctx = c.getContext("2d");
    ctx.font = font;
    var lines = String(text).split("\n");
    var maxW = 0;
    lines.forEach(function (l) { maxW = Math.max(maxW, ctx.measureText(l).width); });
    var padX = o.padX == null ? 14 : o.padX;
    var padY = o.padY == null ? 8 : o.padY;
    var lineH = fontSize * 1.28;
    var w = Math.ceil(maxW + padX * 2);
    var h = Math.ceil(lineH * lines.length + padY * 2);
    c.width = w; c.height = h;
    ctx.font = font;
    ctx.textBaseline = "middle";
    if (o.bg !== "none") {
      roundRect(ctx, 1, 1, w - 2, h - 2, o.radius || 12);
      ctx.fillStyle = o.bg || "rgba(12,17,30,0.82)";
      ctx.fill();
      if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = 2; ctx.stroke(); }
    }
    ctx.fillStyle = o.color || "#ffffff";
    lines.forEach(function (l, i) { ctx.fillText(l, padX, padY + lineH * (i + 0.5)); });
    return c;
  }

  function create(container, opts) {
    opts = opts || {};
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.domElement.className = "stage-canvas";
    container.appendChild(renderer.domElement);
    var canvas = renderer.domElement;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(opts.fov || 45, 1, 0.1, 400);

    var cur = {
      theta: opts.theta == null ? 0.7 : opts.theta,
      phi: opts.phi == null ? 1.15 : opts.phi,
      radius: opts.radius == null ? 6 : opts.radius,
      target: new THREE.Vector3().fromArray(opts.target || [0, 0, 0])
    };
    var goal = {
      theta: cur.theta, phi: cur.phi, radius: cur.radius,
      target: cur.target.clone()
    };
    var state = {
      autoRotate: !!opts.autoRotate,
      autoSpeed: opts.autoSpeed == null ? 0.18 : opts.autoSpeed,
      minRadius: opts.minRadius || 1.5,
      maxRadius: opts.maxRadius || 30,
      minPhi: opts.minPhi == null ? 0.08 : opts.minPhi,
      maxPhi: opts.maxPhi == null ? Math.PI - 0.08 : opts.maxPhi,
      enabled: true
    };

    var pickables = [];
    var frameCbs = [];
    var raf = null, last = 0, disposed = false;

    function applyCamera() {
      var sp = Math.sin(cur.phi), cp = Math.cos(cur.phi);
      camera.position.set(
        cur.target.x + cur.radius * sp * Math.sin(cur.theta),
        cur.target.y + cur.radius * cp,
        cur.target.z + cur.radius * sp * Math.cos(cur.theta)
      );
      camera.lookAt(cur.target);
    }

    function resize() {
      var w = container.clientWidth || 300;
      var h = container.clientHeight || 300;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    function frame(now) {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      var t = now / 1000;
      var dt = Math.min(0.05, Math.max(0, t - last));
      last = t;
      if (state.autoRotate && !drag.active) goal.theta += state.autoSpeed * dt;
      var k = 1 - Math.exp(-dt * 9);
      cur.theta += (goal.theta - cur.theta) * k;
      cur.phi += (goal.phi - cur.phi) * k;
      cur.radius += (goal.radius - cur.radius) * k;
      cur.target.lerp(goal.target, k);
      applyCamera();
      for (var i = 0; i < frameCbs.length; i++) {
        try { frameCbs[i](dt, t); } catch (e) { if (window.console) console.error(e); }
      }
      renderer.render(scene, camera);
    }

    // ---------- 指针交互 ----------
    var drag = { active: false, moved: false, x: 0, y: 0, sx: 0, sy: 0, pointers: {}, pinch: 0 };
    var raycaster = new THREE.Raycaster();
    var ndc = new THREE.Vector2();

    canvas.addEventListener("pointerdown", function (e) {
      drag.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(drag.pointers);
      if (ids.length === 1) {
        drag.active = true; drag.moved = false;
        drag.x = e.clientX; drag.y = e.clientY; drag.sx = e.clientX; drag.sy = e.clientY;
      } else if (ids.length === 2) {
        var a = drag.pointers[ids[0]], b = drag.pointers[ids[1]];
        drag.pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
      if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
    });

    canvas.addEventListener("pointermove", function (e) {
      if (!drag.pointers[e.pointerId]) return;
      drag.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(drag.pointers);
      if (ids.length === 2) {
        var a = drag.pointers[ids[0]], b = drag.pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (drag.pinch > 0) {
          goal.radius = Math.max(state.minRadius, Math.min(state.maxRadius, goal.radius * drag.pinch / d));
        }
        drag.pinch = d;
        drag.moved = true;
        return;
      }
      if (!drag.active) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = true;
      goal.theta -= dx * 0.006;
      goal.phi = Math.max(state.minPhi, Math.min(state.maxPhi, goal.phi - dy * 0.006));
    });

    function endPointer(e) {
      delete drag.pointers[e.pointerId];
      var ids = Object.keys(drag.pointers);
      if (ids.length === 0) {
        if (drag.active && !drag.moved && opts.onPick) {
          var hit = api.pick(e.clientX, e.clientY);
          if (hit) opts.onPick(hit, e);
        }
        drag.active = false;
      }
      drag.pinch = 0;
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("pointerleave", function (e) { if (!drag.active) delete drag.pointers[e.pointerId]; });

    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      var factor = Math.exp((e.deltaY || 0) * 0.0012);
      goal.radius = Math.max(state.minRadius, Math.min(state.maxRadius, goal.radius * factor));
    }, { passive: false });

    // ---------- API ----------
    var api = {
      THREE: THREE,
      scene: scene,
      camera: camera,
      renderer: renderer,
      canvas: canvas,
      state: state,
      goal: goal,
      cur: cur,

      onFrame: function (cb) { frameCbs.push(cb); return cb; },
      offFrame: function (cb) { frameCbs = frameCbs.filter(function (f) { return f !== cb; }); },

      add: function (obj) { scene.add(obj); return obj; },
      addPickable: function (obj) { pickables.push(obj); return obj; },
      clearPickables: function () { pickables = []; },

      pick: function (clientX, clientY) {
        var rect = canvas.getBoundingClientRect();
        ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        var hits = raycaster.intersectObjects(pickables, true);
        for (var i = 0; i < hits.length; i++) {
          var o = hits[i].object;
          while (o) {
            if (o.userData && o.userData.ref) return o;
            o = o.parent;
          }
        }
        return null;
      },

      label: function (text, o) {
        o = o || {};
        var c = makeTextCanvas(text, o);
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        var mat = new THREE.SpriteMaterial({
          map: tex, transparent: true,
          depthTest: o.depthTest !== false,
          depthWrite: false
        });
        var sp = new THREE.Sprite(mat);
        var size = o.size || 0.26;
        sp.scale.set(size * c.width / c.height, size, 1);
        if (o.anchor === "top") sp.center.set(0.5, 0);
        if (o.anchor === "bottom") sp.center.set(0.5, 1);
        if (o.depthTest === false) sp.renderOrder = 999;
        sp.userData.labelOpts = o;
        sp.setText = function (t) {
          var c2 = makeTextCanvas(t, sp.userData.labelOpts);
          sp.material.map.dispose();
          var tex2 = new THREE.CanvasTexture(c2);
          tex2.encoding = THREE.sRGBEncoding;
          sp.material.map = tex2;
          sp.material.needsUpdate = true;
          var s = sp.userData.labelOpts.size || 0.26;
          sp.scale.set(s * c2.width / c2.height, s, 1);
        };
        return sp;
      },

      flyTo: function (o) {
        if (o.theta != null) {
          // 走最短角度路径
          var d = (o.theta - cur.theta) % (Math.PI * 2);
          if (d > Math.PI) d -= Math.PI * 2;
          if (d < -Math.PI) d += Math.PI * 2;
          goal.theta = cur.theta + d;
        }
        if (o.phi != null) goal.phi = Math.max(state.minPhi, Math.min(state.maxPhi, o.phi));
        if (o.radius != null) goal.radius = Math.max(state.minRadius, Math.min(state.maxRadius, o.radius));
        if (o.target) goal.target.fromArray(o.target);
      },

      zoom: function (factor) {
        goal.radius = Math.max(state.minRadius, Math.min(state.maxRadius, goal.radius * factor));
      },

      resize: resize,
      start: function () { if (!raf) { last = performance.now() / 1000; raf = requestAnimationFrame(frame); } },
      stop: function () { if (raf) { cancelAnimationFrame(raf); raf = null; } },

      dispose: function () {
        disposed = true;
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        if (ro) { try { ro.disconnect(); } catch (e) {} }
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          var m = o.material;
          if (m) {
            var mats = Array.isArray(m) ? m : [m];
            mats.forEach(function (mm) {
              if (mm.map) mm.map.dispose();
              mm.dispose();
            });
          }
        });
        try { renderer.dispose(); } catch (e) {}
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { resize(); });
      ro.observe(container);
    }
    window.addEventListener("resize", resize);

    resize();
    applyCamera();
    api.start();
    return api;
  }

  // 经纬度 -> 三维坐标（与 SphereGeometry 默认贴图映射一致）
  function ll2xyz(lat, lon, r) {
    var la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
    return new THREE.Vector3(
      r * Math.cos(la) * Math.cos(lo),
      r * Math.sin(la),
      -r * Math.cos(la) * Math.sin(lo)
    );
  }

  window.Scene3D = { create: create, ll2xyz: ll2xyz };
})();
