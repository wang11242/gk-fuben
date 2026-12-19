(function () {
  var Views = window.Views = window.Views || {};

  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    if (h > 0) return h + " 小时 " + m + " 分";
    if (m > 0) return m + " 分钟";
    return sec > 0 ? sec + " 秒" : "0 分钟";
  }

  function readout(k, v) {
    return '<div class="readout"><div class="k">' + k + '</div><div class="v">' + v + "</div></div>";
  }

  Views.admin = function (el) {
    var g = Store.stats(), raw = Store.raw();
    var prof = (Store.profile && Store.profile()) || { name: "", uid: "", joinedAt: 0 };
    var nickTxt = prof.name ? U.esc(prof.name) : "未登录";
    var joinTxt = prof.joinedAt ? new Date(prof.joinedAt).toLocaleDateString("zh-CN") : "-";
    var doneNodes = 0, mastered = 0, cardTotal = 0;
    D.KEYS.forEach(function (k) {
      var d = D.subject(k);
      doneNodes += Store.nodeCount(k);
      mastered += Store.srsMastered(k, d.cards || []);
      cardTotal += (d.cards || []).length;
    });
    var ana = window.GK_ANALYTICS || {};
    var baiduOn = !!(ana.baiduId && String(ana.baiduId).trim());
    var survey = !!(window.GK_FEEDBACK && window.GK_FEEDBACK.tencentUrl);

    el.innerHTML =
      '<div class="page-head"><h2>站长后台</h2><p>集中看：这台电脑的学习数据 + 去哪儿看「有多少人来学、学了多久、谁提了意见」。</p></div>' +

      '<div class="card"><div class="card-head"><h3>这台电脑上的学习数据</h3><span class="badge">仅保存在本机浏览器</span></div>' +
        '<p class="muted small">当前身份：<b>' + nickTxt + "</b>" + (prof.uid ? "（uid: " + U.esc(prof.uid) + " · 加入于 " + joinTxt + "）" : "") + "</p>" +
        '<div class="readouts">' +
          readout("学习时长", fmtDur(g.studySec)) +
          readout("等级", "Lv." + g.level + " " + g.title) +
          readout("掌握考点", doneNodes) +
          readout("熟记卡片", mastered + "/" + cardTotal) +
          readout("错题", raw.mistakes.length) +
          readout("本机意见", raw.feedback.length) +
        "</div>" +
        '<p class="muted small" style="margin-top:10px">这些数据只存在当前浏览器；别人电脑上的本地数据不会自动汇总到这里。</p></div>' +

      '<div class="card" style="margin-top:16px"><div class="card-head"><h3>有多少人来学 · 学了多久</h3><span class="badge' + (baiduOn ? " accent" : "") + '">' + (baiduOn ? "已接入统计" : "未接入统计") + "</span></div>" +
        (baiduOn
          ? "<p>访问统计已启用。登录百度统计后台即可看到访客数、浏览量、平均访问时长、实时访客等记录。</p>" +
            '<div class="row" style="flex-wrap:wrap;gap:8px"><a class="btn small primary" href="https://tongji.baidu.com/" target="_blank" rel="noopener">打开百度统计后台 ↗</a></div>'
          : "<p>还没接入访问统计，所以目前看不到「有多少人来过、学了多久」。</p>" +
            '<div class="note exam"><b>接入步骤（一次就好）：</b>① 打开 <b>tongji.baidu.com</b> 注册登录；② 添加网站，域名填 <b>wang11242.github.io</b>；③ 复制站点 ID（一串字母数字）；④ 把它发给 AI，或填进 <b>js/lib/analytics.js</b> 顶部的 baiduId，再发布。</div>') +
        '<div class="note"><b>你能看到：</b>每天/实时有多少访客、每个人看了哪些页面、停留多久、来自哪个地区、用什么设备。<br><b>看不到：</b>匿名访客的真实姓名（除非对方在评价问卷里留下称呼）。</div>' +
      "</div>" +

      '<div class="card" style="margin-top:16px"><div class="card-head"><h3>谁提了意见 / 评价</h3><span class="badge' + (survey ? " accent" : "") + '">' + (survey ? "腾讯问卷已接入" : "未接入") + "</span></div>" +
        (survey
          ? "<p>同学提交的评价和意见都在你的腾讯问卷后台，随时可看可导出。</p>" +
            '<div class="row" style="flex-wrap:wrap;gap:8px">' +
              '<a class="btn small primary" href="https://wj.qq.com/" target="_blank" rel="noopener">打开腾讯问卷后台 ↗</a>' +
              '<a class="btn small" href="#/feedback?tab=admin">看本机意见备份</a>' +
            "</div>" +
            '<div class="note exam" style="margin-top:10px"><b>看结果：</b>wj.qq.com → 我的问卷 → 「使用评价」→ 查看结果 / 导出数据。</div>'
          : "<p>还没接入腾讯问卷。</p>") +
      "</div>";

    return null;
  };
})();
