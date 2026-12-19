/* =====================================================================
   意见收集箱（腾讯问卷版）
   —— 让「别人」的意见都汇总到你的腾讯问卷后台，只需改下面一行：
   1) 打开 https://wj.qq.com 用微信/QQ 登录，新建问卷并发布；
   2) 复制问卷的分享链接（形如 https://wj.qq.com/s2/xxxx/xxxx/）；
   3) 把链接填到下面的 tencentUrl（引号内），保存并重新发布网站。
   10 秒搞定，提交的意见直接进你的腾讯问卷后台，随时可看可导出。
   留空时：意见箱会退回「本机模式」，只保存在提交者自己的浏览器里。
   ===================================================================== */
(function () {
  var Views = window.Views = window.Views || {};
  var CFG = window.GK_FEEDBACK = window.GK_FEEDBACK || {
    tencentUrl: "https://wj.qq.com/s2/29129987/0xxw/",        // 腾讯问卷填写链接
    tencentResultUrl: ""   // 可选：问卷结果页链接（默认跳 wj.qq.com 后台）
  };

  var THANKS = [
    "谢谢你的意见！你的一句话，会让这个学习台对更多人更友好。",
    "收到啦！感谢你愿意花时间帮它变好，这份心意很珍贵。",
    "谢谢反馈！你发现的每一个小问题，都是它长大的一步。",
    "感谢你！意见已收下，我会认真看、认真改。",
    "谢谢你愿意说真话，这比一百个赞都值。",
    "已收到！感谢你陪它一起变好，回头我就去修。"
  ];

  function hasSurvey() { return !!(CFG.tencentUrl && String(CFG.tencentUrl).trim()); }

  function timeStr(ts) {
    var d = new Date(ts);
    return d.getFullYear() + "-" + U.pad(d.getMonth() + 1) + "-" + U.pad(d.getDate()) + " " + U.pad(d.getHours()) + ":" + U.pad(d.getMinutes());
  }

  // ============ 提意见 ============
  function renderSubmit(el) {
    if (hasSurvey()) {
      el.innerHTML =
        '<div class="grid grid-side-wide">' +
          '<div class="card survey-card">' +
            '<div class="survey-ico">📝</div>' +
            "<h3>给站长提意见</h3>" +
            "<p>用着不顺手、发现错题、想加点什么——都告诉我们。问卷由腾讯问卷收集，你提交后站长在后台就能看到。</p>" +
            '<a class="survey-btn" id="survey-go" href="' + U.esc(CFG.tencentUrl) + '" target="_blank" rel="noopener noreferrer">去填写问卷 ↗</a>' +
            '<div class="muted small" style="margin-top:10px">填完回来，这里会送你一句感谢 💛</div>' +
            '<div class="survey-thanks" id="survey-thanks"><b>✓ 谢谢你的意见！</b><span id="survey-thanks-sub"></span></div>' +
          "</div>" +
          '<div class="card"><div class="card-head"><h3>怎么提意见</h3></div>' +
            '<ul class="kp">' +
              "<li>点左边「去填写问卷」，会打开腾讯问卷页面。</li>" +
              "<li>填完提交后关掉问卷页面，回到这里，会收到一句感谢。</li>" +
              "<li>你的意见会直接汇总到站长的腾讯问卷后台。</li>" +
            "</ul>" +
            '<div class="note exam"><b>小提示：</b>问卷匿名也可以，想留联系方式的话在问卷里留下就好。</div>' +
          "</div>" +
        "</div>";

      var waiting = false;
      function showThanks() {
        var box = U.$("#survey-thanks", el);
        if (!box) return;
        var thanks = THANKS[Math.floor(Math.random() * THANKS.length)];
        var sub = U.$("#survey-thanks-sub", el);
        if (sub) sub.textContent = "「" + thanks + "」";
        box.classList.add("show");
        if (window.Mascot) Mascot.say(thanks);
      }
      function onVis() {
        if (waiting && document.visibilityState === "visible") { waiting = false; showThanks(); }
      }
      function onFocus() {
        if (waiting) { waiting = false; showThanks(); }
      }
      var go = U.$("#survey-go", el);
      if (go) go.addEventListener("click", function () {
        waiting = true;
        if (window.GKTrack) { try { GKTrack("反馈", "打开问卷", "", 1); } catch (e) {} }
        U.toast("感谢你愿意提意见！填完回来看看 💛", "ok");
      });
      document.addEventListener("visibilitychange", onVis);
      window.addEventListener("focus", onFocus);
      return function () {
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("focus", onFocus);
      };
    }

    // ---- 兜底：还没配置腾讯问卷时，用本机表单 ----
    el.innerHTML =
      '<div class="grid grid-side-wide">' +
        '<div class="card">' +
          '<div class="card-head"><h3>写下你的意见</h3><span class="badge">匿名也行</span></div>' +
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
            "<li>写内容就能提交，昵称和联系方式都可以不填。</li>" +
            "<li>提交后立刻收到一句感谢，你的意见会被好好收下。</li>" +
            "<li>目前意见先保存在本机；站长接入腾讯问卷后，会统一汇总到问卷后台。</li>" +
          "</ul>" +
          '<div class="note exam"><b>给站长：</b>到 wj.qq.com 建好问卷，把链接填进 <b>js/views/feedback.js</b> 顶部的 tencentUrl，即可切换为腾讯问卷收集。</div>' +
        "</div>" +
      "</div>";

    U.$("#fb-send", el).addEventListener("click", function () {
      var content = U.$("#fb-content", el).value.trim();
      if (!content) { U.toast("先写点内容，再提交哦", "warn"); return; }
      Store.addFeedback({
        cat: "建议",
        content: content,
        name: U.$("#fb-name", el).value.trim(),
        contact: U.$("#fb-contact", el).value.trim()
      });
      var thanks = THANKS[Math.floor(Math.random() * THANKS.length)];
      var res = U.$("#fb-result", el);
      res.innerHTML =
        '<div class="fb-thanks">✓ 已收到你的意见，谢谢你！</div>' +
        '<div class="fb-thanks-sub">「' + U.esc(thanks) + '」</div>' +
        '<button class="btn small ghost" id="fb-again">再提一条</button>';
      U.$("#fb-again", el).addEventListener("click", function () { renderSubmit(el); });
      if (window.Mascot) Mascot.say(thanks);
      window.scrollTo(0, 0);
    });
    return null;
  }

  // ============ 意见管理（站长） ============
  function renderAdmin(el) {
    var list = Store.feedback();
    var survey = hasSurvey();
    el.innerHTML =
      '<div class="card"><div class="card-head"><h3>意见在腾讯问卷后台看</h3><span class="badge' + (survey ? " accent" : "") + '">' + (survey ? "已接入" : "未接入") + "</span></div>" +
        (survey
          ? "<p>已接入腾讯问卷。别人提交的意见会汇总到你的腾讯问卷后台，随时可看可导出。</p>" +
            '<div class="row" style="flex-wrap:wrap;gap:8px">' +
              '<a class="btn small primary" href="' + U.esc(CFG.tencentUrl) + '" target="_blank" rel="noopener">打开问卷</a>' +
              '<a class="btn small" href="' + U.esc(CFG.tencentResultUrl || "https://wj.qq.com/") + '" target="_blank" rel="noopener">去腾讯问卷后台看结果</a>' +
            "</div>" +
            '<div class="note exam" style="margin-top:10px"><b>看结果：</b>登录 wj.qq.com → 我的问卷 → 找到这个问卷 → 查看结果 / 导出数据。</div>'
          : "<p>还没接入腾讯问卷，现在意见箱是「本机模式」，只保存在提交者自己的浏览器里。</p>" +
            '<div class="note"><b>接入步骤：</b>① 打开 wj.qq.com 用微信/QQ 登录；② 新建问卷并发布；③ 复制分享链接；④ 填进 <b>js/views/feedback.js</b> 顶部的 tencentUrl，再重新发布网站。</div>') +
      "</div>" +
      '<div class="card" style="margin-top:16px"><div class="card-head"><h3>本机提交记录（备份）</h3><span class="badge">' + list.length + " 条</span></div>" +
        '<div id="fb-list"></div></div>';

    var box = U.$("#fb-list", el);
    if (!list.length) {
      box.innerHTML = '<div class="empty">本机还没有提交记录。</div>';
    } else {
      box.innerHTML = list.map(function (f) {
        return '<div class="fb-item" data-id="' + f.id + '">' +
          '<div class="fb-item-head"><span class="tag-sub" style="--c:#7c5cff">' + U.esc(f.cat || "建议") + "</span>" +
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
      "<p>用得不顺手、发现错题、想加点什么——都告诉我们，每一条都会认真看。</p>" +
      '<div class="tabs">' +
        '<a class="tab' + (tab === "submit" ? " on" : "") + '" href="#/feedback">提意见</a>' +
        '<a class="tab' + (tab === "admin" ? " on" : "") + '" href="#/feedback?tab=admin">意见管理</a>' +
      "</div></div>" +
      '<div id="fb-body"></div>';
    var body = U.$("#fb-body", el);
    var res = tab === "admin" ? renderAdmin(body) : renderSubmit(body);
    return typeof res === "function" ? res : null;
  };
})();
