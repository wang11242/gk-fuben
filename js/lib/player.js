(function () {
  var Anims = window.Anims = { defs: {} };

  Anims.register = function (def) { Anims.defs[def.id] = def; };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  // ---------- 2D 画布舞台：自带坐标换算、常用绘图、随容器自适应 ----------
  Anims.stage2d = function (container, opts) {
    opts = opts || {};
    var canvas = el("canvas", "stage-canvas");
    container.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var st = { canvas: canvas, ctx: ctx, w: 1, h: 1, view: { x0: 0, y0: 0, scale: 40 } };

    st.resize = function () {
      var r = container.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      st.w = Math.max(50, Math.round(r.width));
      st.h = Math.max(50, Math.round(r.height));
      canvas.width = Math.round(st.w * dpr);
      canvas.height = Math.round(st.h * dpr);
      canvas.style.width = st.w + "px";
      canvas.style.height = st.h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    st.X = function (x) { return (x - st.view.x0) * st.view.scale + st.w / 2; };
    st.Y = function (y) { return st.h / 2 - (y - st.view.y0) * st.view.scale; };
    st.xmin = function () { return st.view.x0 - st.w / 2 / st.view.scale; };
    st.xmax = function () { return st.view.x0 + st.w / 2 / st.view.scale; };
    st.ymin = function () { return st.view.y0 - st.h / 2 / st.view.scale; };
    st.ymax = function () { return st.view.y0 + st.h / 2 / st.view.scale; };

    st.clear = function (top, bottom) {
      ctx.clearRect(0, 0, st.w, st.h);
      var g = ctx.createLinearGradient(0, 0, 0, st.h);
      g.addColorStop(0, top || "#111a30");
      g.addColorStop(1, bottom || "#0a101d");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, st.w, st.h);
    };
    st.line = function (x1, y1, x2, y2, o) {
      o = o || {};
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = o.color || "#5b6b8c";
      ctx.lineWidth = o.width || 1;
      if (o.dash) ctx.setLineDash(o.dash);
      if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.blur || 10; }
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    };
    st.dot = function (x, y, r, color, glow) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.2832);
      ctx.fillStyle = color;
      if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 14; }
      ctx.fill();
      ctx.restore();
    };
    st.text = function (s, x, y, o) {
      o = o || {};
      ctx.save();
      ctx.font = (o.weight || "600") + " " + (o.size || 13) + "px " + (o.font || '"Microsoft YaHei","PingFang SC",sans-serif');
      ctx.fillStyle = o.color || "#e8eefc";
      ctx.textAlign = o.align || "left";
      ctx.textBaseline = o.base || "middle";
      if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = 8; }
      ctx.fillText(s, x, y);
      ctx.restore();
    };
    st.box = function (x, y, w, h, r, fill, stroke) {
      ctx.save();
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r || 8);
      else ctx.rect(x, y, w, h);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
      ctx.restore();
    };

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { st.resize(); });
      ro.observe(container);
    }
    st.dispose = function () {
      if (ro) ro.disconnect();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
    st.resize();
    return st;
  };

  // ---------- 3D 灯光：半球光 + 带软阴影的平行光，画面更逼真 ----------
  Anims.lights3d = function (api, o) {
    o = o || {};
    var THREE = api.THREE;
    api.renderer.shadowMap.enabled = true;
    api.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    var hemi = new THREE.HemisphereLight(0xe6eeff, 0x1a2233, o.hemi == null ? 0.6 : o.hemi);
    api.add(hemi);
    var sun = new THREE.DirectionalLight(0xffffff, o.sun == null ? 1.0 : o.sun);
    sun.position.set(o.x == null ? 4 : o.x, o.y == null ? 7 : o.y, o.z == null ? 5 : o.z);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    var s = o.size || 4;
    sun.shadow.camera.left = -s; sun.shadow.camera.right = s;
    sun.shadow.camera.top = s; sun.shadow.camera.bottom = -s;
    sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 40;
    sun.shadow.bias = -0.0005;
    api.add(sun);
    return { hemi: hemi, sun: sun };
  };

  function fmt(v, p) {
    var n = p.step >= 1 ? 0 : (p.step >= 0.1 ? 1 : 2);
    var k = Math.pow(10, n);
    return (Math.round(v * k) / k) + (p.unit || "");
  }

  // ---------- 微课播放器：分步讲解 + 参数滑块 + 自动播放 + 朗读 ----------
  Anims.mount = function (container, id, opts) {
    var def = Anims.defs[id];
    container.innerHTML = "";
    if (!def) {
      container.appendChild(el("div", "empty", "这个动画还没做好。"));
      return { dispose: function () {} };
    }

    var root = el("div", "lec");
    var head = el("div", "lec-head", "<h3>" + U.esc(def.title) + "</h3><p>" + U.esc(def.brief || "") + "</p>");
    var stage = el("div", "lec-stage");
    var cap = el("div", "lec-cap");
    var bar = el("div", "lec-bar");
    var ctrl = el("div", "lec-ctrl");
    root.appendChild(head); root.appendChild(stage); root.appendChild(cap);
    root.appendChild(bar); root.appendChild(ctrl);
    container.appendChild(root);

    // 自由探索型实验室：直接挂载
    if (def.kind === "lab") {
      cap.style.display = "none";
      bar.style.display = "none";
      var lab = def.mount(stage, ctrl, opts || {});
      return {
        dispose: function () {
          try { if (lab && lab.dispose) lab.dispose(); } catch (e) {}
          container.innerHTML = "";
        }
      };
    }

    var state = {}, sliders = {};
    Object.keys(def.params || {}).forEach(function (k) { state[k] = def.params[k].def; });
    var inst = def.init(stage, { state: state }) || {};
    var steps = def.steps || [];
    var cur = -1, playing = false, tween = null, hold = 0, raf = null, last = 0, voice = false;

    Object.keys(def.params || {}).forEach(function (k) {
      var p = def.params[k];
      var row = el("div", "control");
      row.innerHTML = "<label>" + U.esc(p.label || k) + ' <span class="val"></span></label>' +
        '<input type="range" min="' + p.min + '" max="' + p.max + '" step="' + p.step + '" value="' + p.def + '">';
      var input = row.querySelector("input"), val = row.querySelector(".val");
      input.addEventListener("input", function () {
        playing = false; tween = null;
        state[k] = parseFloat(input.value);
        sync(); updateBar();
      });
      ctrl.appendChild(row);
      sliders[k] = { input: input, val: val, p: p };
    });

    function sync() {
      Object.keys(sliders).forEach(function (k) {
        var s = sliders[k];
        s.input.value = state[k];
        s.val.textContent = fmt(state[k], s.p);
      });
    }

    bar.innerHTML =
      '<button class="btn small" data-a="prev">上一步</button>' +
      '<button class="btn primary small" data-a="play">播放</button>' +
      '<button class="btn small" data-a="next">下一步</button>' +
      '<button class="btn ghost small" data-a="replay">重播</button>' +
      '<span class="lec-dots"></span>' +
      '<label class="lec-voice"><input type="checkbox"> 朗读讲解</label>';
    var dots = bar.querySelector(".lec-dots");
    steps.forEach(function (s, i) {
      var d = el("i", "dot");
      d.title = s.cap;
      d.addEventListener("click", function () { go(i, false); });
      dots.appendChild(d);
    });

    function updateBar() {
      var pb = bar.querySelector('[data-a="play"]');
      pb.textContent = playing ? "暂停" : ((cur >= steps.length - 1 && !tween) ? "再看一遍" : "播放");
      U.$$(".dot", dots).forEach(function (d, i) {
        d.className = "dot" + (i === cur ? " on" : "") + (i < cur ? " done" : "");
      });
    }

    function go(i, play) {
      if (!steps.length) return;
      cur = U.clamp(i, 0, steps.length - 1);
      var s = steps[cur], from = {}, to = {};
      Object.keys(state).forEach(function (k) {
        from[k] = state[k];
        to[k] = (s.to && s.to[k] != null) ? s.to[k] : state[k];
      });
      tween = { from: from, to: to, t: 0, dur: s.dur || 2.2 };
      if (play) playing = true;
      cap.innerHTML = "<b>第 " + (cur + 1) + " / " + steps.length + " 步</b>" + U.esc(s.cap);
      if (voice) U.speak(s.say || s.cap);
      updateBar();
    }

    bar.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-a]") : null;
      if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "prev") go(Math.max(0, cur - 1), false);
      else if (a === "next") go(Math.min(steps.length - 1, cur + 1), false);
      else if (a === "replay") go(0, true);
      else if (a === "play") {
        if (playing) playing = false;
        else if (cur < 0 || (cur >= steps.length - 1 && !tween)) go(0, true);
        else go(cur, true);
        updateBar();
      }
    });
    bar.querySelector(".lec-voice input").addEventListener("change", function () {
      voice = this.checked;
      if (!voice) U.stopSpeak();
      else if (cur >= 0) U.speak(steps[cur].say || steps[cur].cap);
    });

    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    function frame(now) {
      var t = now / 1000, dt = Math.min(0.05, Math.max(0, t - last) || 0.016);
      last = t;
      if (tween) {
        tween.t += dt / tween.dur;
        var e = ease(Math.min(1, tween.t));
        Object.keys(state).forEach(function (k) {
          state[k] = tween.from[k] + (tween.to[k] - tween.from[k]) * e;
        });
        if (tween.t >= 1) { tween = null; hold = 1.8; }
        sync();
      } else if (playing) {
        hold -= dt;
        if (hold <= 0) {
          if (cur < steps.length - 1) go(cur + 1, true);
          else { playing = false; updateBar(); }
        }
      }
      if (inst.draw) inst.draw(state, dt);
      raf = requestAnimationFrame(frame);
    }

    sync();
    if (steps.length) go(0, false);
    else cap.textContent = def.brief || "";
    raf = requestAnimationFrame(frame);

    return {
      dispose: function () {
        if (raf) cancelAnimationFrame(raf);
        U.stopSpeak();
        try { if (inst.dispose) inst.dispose(); } catch (e) {}
        container.innerHTML = "";
      }
    };
  };

  Anims.list = function (subject) {
    return Object.keys(Anims.defs).map(function (k) { return Anims.defs[k]; })
      .filter(function (d) { return !subject || d.subject === subject; });
  };
})();
