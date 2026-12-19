/* =====================================================================
   意见收集箱
   —— 想让「别人」提交的意见也到你手里，改下面这两行配置即可（二选一）：
   1) Formspree（推荐，免费）：formspree.io 注册 → 新建表单 → 复制 endpoint
      形如 https://formspree.io/f/xxxxxx，填到 endpoint。
   2) Web3Forms（免费）：web3forms.com 拿 access_key，填到 accessKey，
      endpoint 留空。
   两个都留空 = 单机模式：意见只保存在提交者这台浏览器里（「意见管理」可见）。
   ===================================================================== */
(function () {
  var Views = window.Views = window.Views || {};
  var CFG = window.GK_FEEDBACK = window.GK_FEEDBACK || {
    endpoint: "",   // Formspree endpoint
    accessKey: ""   // Web3Forms access_key
  };

  var CATS = ["建议", "问题 / Bug", "内容纠错", "想加的内容", "其他"];
  var THANKS = [
    "谢谢你的意见！你的一句话，会让这个学习台对更多人更友好。",
    "收到啦！感谢你愿意花时间帮它变好，这份心意很珍贵。",
    "谢谢反馈！你发现的每一个小问题，都是它长大的一步。",
    "感谢你！意见已收下，我会认真看、认真改。",
    "谢谢你愿意说真话，这比一百个赞都值。",
    "已收到！感谢你陪它一起变好，回头我就去修。"
  ];

  function timeStr(ts) {
    var d = new Date(ts);
    return d.getFullYear() + "-" + U.pad(d.getMonth() + 1) + "-" + U.pad(d.getDate()) + " " + U.pad(d.getHours()) + ":" + U.pad(d.getMinutes());
  }

  // 把意见发给远程收集接口；返回 "off"(未配置) / "ok" / "fail"
  function submitRemote(item) {
    var url, body;
    if (CFG.accessKey) {
      url = "https://api.web3forms.com/submit";
      body = {
        access_key: CFG.accessKey,
        subject: "【高考副本意见】" + item.cat,
        message: item.content,
        name: item.name || "匿名",
        email: item.contact || ""
      };
    } else if (CFG.endpoint) {
      url = CFG.endpoint;
      body = {
        subject: "【高考副本意见】" + item.cat,
        name: item.name || "匿名",
        content: item.content,
        contact: item.contact || ""
      };
    } else {
      return Promise.resolve("off");
    }
    return fetch(url, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) { return r.ok ? "ok" : "fail"; })
      .catch(function () { return "fail"; });
  }

  function renderSubmit(el) {
    el.innerHTML =
      '<div class="grid grid-side-wide">' +
        '<div class="card">' +
          '<div class="card-head"><h3>写下你的意见</h3><span class="badge">匿名也行</span></div>' +
          '<div class="fb-label">分类</div>' +
          '<div class="chips" id="fb-cats">' +
            CATS.map(function (c, i) { return '<span class="chip' + (i === 0 ? " on" : "") + '" data-c="' + c + '">' + c + "</span>"; }).join("") +
          "</div>" +
          '<div class="fb-label">内容 <span class="muted small">（必填，尽量具体）</span></div>' +
          '<textarea id="fb-content" class="field fb-textarea" rows="5" placeholder="比如：哪个知识点讲错了、哪个页面切起来费劲、想加什么功能……"></textarea>' +
          '<div class="fb-label">怎么称呼你</div>' +
          '<input id="fb-name" class="field" placeholder="选填，例如：高二的小王">' +
          '<div class="fb-label">联系方式</div>' +
          '<input id="fb-contact" class="field" placeholder="选填，想让我回复就留个 QQ 或邮箱">' +
          '<div class="row" style="margin-top:14px;flex-wrap:wrap">' +
            '<button class="btn primary" id="fb-send">提交意见</button>' +
            '<span class="muted small">提交后会自动收到一句感谢 💛</span>' +
          "</div>" +
          '<div id="fb-result"></div>' +
        "</div>" +
        '<div class="card"><div class="card-head"><h3>这个意见箱怎么用</h3></div>' +
          '<ul class="kp">' +
            "<li>写内容、选分类就能提交，昵称和联系方式都可以不填。</li>" +
            "<li>提交后立刻收到一句感谢，你的意见会被好好收下。</li>" +
            "<li>「意见管理」里能看到你在这台电脑上提交过的意见。</li>" +
          "</ul>" +
          '<div class="note exam"><b>给站长：</b>想让别人提交的意见发到你手里，看本页代码顶部注释，填一个免费接口即可（Formspree 或 Web3Forms，一分钟搞定）。</div>' +
        "</div>" +
      "</div>";

    var cat = "建议";
    U.$$("#fb-cats .chip", el).forEach(function (c) {
      c.addEventListener("click", function () {
        cat = c.getAttribute("data-c");
        U.$$("#fb-cats .chip", el).forEach(function (x) { x.classList.toggle("on", x === c); });
      });
    });

    U.$("#fb-send", el).addEventListener("click", function () {
      var content = U.$("#fb-content", el).value.trim();
      if (!content) { U.toast("先写点内容，再提交哦", "warn"); return; }
      var item = {
        cat: cat,
        content: content,
        name: U.$("#fb-name", el).value.trim(),
        contact: U.$("#fb-contact", el).value.trim()
      };
      Store.addFeedback(item);
      var res = U.$("#fb-result", el);
      var thanks = THANKS[Math.floor(Math.random() * THANKS.length)];
      res.innerHTML =
        '<div class="fb-thanks">✓ 已收到你的意见，谢谢你！</div>' +
        '<div class="fb-thanks-sub">「' + U.esc(thanks) + '」</div>' +
        '<button class="btn small ghost" id="fb-again">再提一条</button>';
      U.$("#fb-again", el).addEventListener("click", function () { renderSubmit(el); });
      submitRemote(item).then(function (st) {
        if (st === "off") {
          res.innerHTML += '<div class="muted small" style="margin-top:8px">（当前是单机模式，意见已保存在本机；站长配置接口后，别人提交的意见就能发到他邮箱了。）</div>';
        } else if (st === "fail") {
          res.innerHTML += '<div class="muted small" style="margin-top:8px">（已保存到本机，但发送到收集接口失败，可能是网络问题或接口没配置好。）</div>';
        }
      });
      if (window.Mascot) Mascot.say(thanks);
      window.scrollTo(0, 0);
    });
  }

  function renderAdmin(el) {
    var list = Store.feedback();
    var cfgOn = !!(CFG.endpoint || CFG.accessKey);
    el.innerHTML =
      '<div class="card"><div class="card-head"><h3>收到的意见</h3><span class="badge">' + list.length + " 条</span></div>" +
        '<div id="fb-status" class="note' + (cfgOn ? " exam" : "") + '">' +
          (cfgOn
            ? "已配置收集接口：别人提交的意见会发到你的邮箱/后台；本机提交的也会同时存在这里。"
            : "还没配置收集接口（单机模式）。这里显示的是「这台电脑上」提交过的意见；想让别人的意见也到你手里，看下面的说明填一个免费接口即可。") +
        "</div>" +
        '<div id="fb-list"></div></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-head"><h3>站长配置说明（想收集别人意见就做这一步）</h3></div>' +
        '<ol class="kp">' +
          "<li>打开 <b>js/views/feedback.js</b>，顶部有 endpoint / accessKey 两个空位。</li>" +
          "<li>用 <b>Formspree</b>（formspree.io，免费）：注册 → 新建表单 → 把 endpoint 复制进去。</li>" +
          "<li>或 <b>Web3Forms</b>（web3forms.com，免费）：拿 access_key 填到 accessKey，endpoint 留空。</li>" +
          "<li>保存后，别人提交的意见就会发到你的邮箱；本机列表作为备份。</li>" +
        "</ol>" +
      "</div>";

    var box = U.$("#fb-list", el);
    if (!list.length) {
      box.innerHTML = '<div class="empty">还没有意见，等第一条来。</div>';
    } else {
      box.innerHTML = list.map(function (f) {
        return '<div class="fb-item" data-id="' + f.id + '">' +
          '<div class="fb-item-head"><span class="tag-sub" style="--c:#7c5cff">' + U.esc(f.cat) + "</span>" +
          '<span class="fb-name">' + U.esc(f.name || "匿名") + "</span>" +
          '<span class="muted small">' + timeStr(f.at) + "</span>" +
          '<button class="x" data-a="del" data-id="' + f.id + '" aria-label="删除">×</button></div>' +
          '<div class="fb-content">' + U.esc(f.content).replace(/\n/g, "<br>") + "</div>" +
          (f.contact ? '<div class="muted small">联系：' + U.esc(f.contact) + "</div>" : "") +
        "</div>";
      }).join("");
      box.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest('[data-a="del"]') : null;
        if (!b) return;
        Store.delFeedback(b.getAttribute("data-id"));
        renderAdmin(el);
      });
    }
  }

  Views.feedback = function (el, query) {
    var tab = query.tab || "submit";
    el.innerHTML =
      '<div class="page-head"><h2>意见收集箱</h2>' +
      "<p>用得不顺手、发现错题、想加点什么——都告诉我，我会认真看。</p>" +
      '<div class="tabs">' +
        '<a class="tab' + (tab === "submit" ? " on" : "") + '" href="#/feedback">提意见</a>' +
        '<a class="tab' + (tab === "admin" ? " on" : "") + '" href="#/feedback?tab=admin">意见管理</a>' +
      "</div></div>" +
      '<div id="fb-body"></div>';
    var body = U.$("#fb-body", el);
    if (tab === "admin") renderAdmin(body);
    else renderSubmit(body);
    return null;
  };
})();
