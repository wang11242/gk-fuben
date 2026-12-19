(function () {
  var A = window.Anims;

  // 把已有的 3D 实验室接入统一播放器（自由探索型）
  A.register({
    id: "earth", subject: "geo", kind: "lab",
    title: "地球运动实验室",
    brief: "拖日期和时间，看太阳直射点、晨昏线、昼夜长短怎么变。平凉在哪、根河在哪，一目了然。",
    mount: function (stage, ui) { return Labs.earth.mount(stage, ui); }
  });

  A.register({
    id: "terrain", subject: "geo", kind: "lab",
    title: "等高线地形实验室",
    brief: "把立体山体压平成等高线图，再看山峰、鞍部、山脊、山谷、陡崖和剖面线怎么读。",
    mount: function (stage, ui) { return Labs.terrain.mount(stage, ui); }
  });

  A.register({
    id: "philo", subject: "politics", kind: "lab",
    title: "哲学 3D 实验室",
    brief: "主次矛盾、量变质变、辩证否定、实践与认识，点按钮看模型怎么动。",
    mount: function (stage, ui) { return Labs.philo.mount(stage, ui); }
  });

  A.register({
    id: "econ", subject: "politics", kind: "lab",
    title: "经济沙盘",
    brief: "拖动供求曲线，看均衡价格和均衡数量怎么变，价格为什么围绕价值波动。",
    mount: function (stage, ui) { return Labs.econ.mount(stage, ui); }
  });
})();
