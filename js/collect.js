// 收藏：相簿（各種結局與照片）與成就的規則，不碰 DOM（window.Collect，Node 可 require）。
// 結局的句子寫在每一關的 endings：[圖示, 文字, 提示, 條件(ctx)]，後兩個可省略。編號（關卡-第幾個）存進玩家的進度，只能往後加，不要改順序。
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.Collect = m;
})(typeof self !== 'undefined' ? self : this, function () {
  // 不屬於某一關的結局
  const EXTRA = [
    { key: 'over', pic: 'walk', title: '散場', text: '人都走光了，地上剩一隻拖鞋。', hint: '讓全世界的耐心用完' },
    { key: 'ot-0', pic: 'can', title: '加班直播', text: '實習按鈕員。便當自己帶。', hint: '加班直播：按不到 3 顆就下班' },
    { key: 'ot-1', pic: 'pot', title: '加班直播', text: '正職按鈕員。有椅子坐了，會搖。', hint: '加班直播：按 3 到 5 顆' },
    { key: 'ot-2', pic: 'dumbbell', title: '加班直播', text: '資深按鈕員。食指貼了痠痛貼布。', hint: '加班直播：按 6 到 9 顆' },
    { key: 'ot-3', pic: 'gem', title: '加班直播', text: '按鈕部主管。都叫別人按。', hint: '加班直播：按 10 到 14 顆' },
    { key: 'ot-4', pic: 'firework', title: '加班直播', text: '全世界的希望。媽媽打來問你怎麼還沒回家。', hint: '加班直播：按 15 顆以上' },
  ];
  const rankKey = n => 'ot-' + (n < 3 ? 0 : n < 6 ? 1 : n < 10 ? 2 : n < 15 ? 3 : 4);

  // 全部的結局，照關卡順序。scenes 是 [關卡物件]
  function album(scenes) {
    const list = [];
    scenes.forEach(s => (s.endings || []).forEach((e, i) => list.push({ key: s.id + '-' + i, scene: s, pic: e[0], title: s.title, text: e[1], hint: e[2] || '這一關再按到一次', secret: !!e[2] })));
    return list.concat(EXTRA);
  }
  // 選一個結局：達成條件的優先，再來是還沒看過的，都看過就隨機
  function choose(prog, scene, ctx, rng) {
    const ok = scene.endings.map((e, i) => i).filter(i => !scene.endings[i][3] || scene.endings[i][3](ctx));
    const fresh = ok.filter(i => !prog.ends[scene.id + '-' + i]);
    const special = fresh.filter(i => scene.endings[i][3]), from = special.length ? special : fresh.length ? fresh : ok;
    return from[Math.floor((rng || Math.random)() * from.length)];
  }
  // 第一次看到這個結局時回傳 true
  function saveEnd(prog, key) { const fresh = !prog.ends[key]; prog.ends[key] = 1; return fresh; }

  /* ---------- 成就 ----------
   * check(p, e, all)：p 是進度；e 是剛剛那一次（沒有的話是 {}）：{ id, secs, fails, patience, stars, stats, over, hour, month, day }；all 是總數 { levels, ends, clips }
   */
  const size = o => Object.keys(o).length, sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  const AWARDS = [
    { id: 'click', pic: 'button', name: '喀', desc: '按下第一顆按鈕', check: p => p.presses >= 1 },
    { id: 'three', pic: 'star', name: '三顆都亮', desc: '在一關拿到三顆星', check: p => Object.values(p.stars).some(n => n >= 3) },
    { id: 'streak', pic: 'gem', name: '手很穩', desc: '連續 5 關都沒失手', check: p => p.streak >= 5 },
    { id: 'fast', pic: 'bolt', name: '也太快', desc: '3 秒內按下去', check: (p, e) => e.secs <= 3 },
    { id: 'edge', pic: 'heart', name: '好險', desc: '耐心剩不到 15% 時按下去', check: (p, e) => e.secs && e.patience < 15 },
    { id: 'stubborn', pic: 'dumbbell', name: '不信邪', desc: '同一次挑戰失手 5 次，還是按到了', check: (p, e) => e.secs && e.fails >= 5 },
    { id: 'statue', pic: 'plant', name: '有人在嗎', desc: '先發呆 20 秒，再按下去', check: (p, e) => e.secs && e.stats && e.stats.longestIdle >= 20 },
    { id: 'hair', pic: 'scissors', name: '欸？', desc: '在離按鈕 1 公分內放開', check: (p, e) => e.stats && e.stats.closest !== null && e.stats.closest <= 1 },
    { id: 'alone', pic: 'walk', name: '人都走光了', desc: '讓全世界都回家', check: (p, e) => !!e.over || !!p.ends.over },
    { id: 'photographer', pic: 'selfie', name: '不要找他拍', desc: '兩種拍壞的照片都收到', check: p => p.ends['photo-0'] && p.ends['photo-1'] },
    { id: 'listener', pic: 'mic', name: '好啦你說', desc: '讓最後一顆按鈕把話說完', check: p => !!p.ends['finale-0'] },
    { id: 'rude', pic: 'shoe', name: '趕時間', desc: '不等最後一顆按鈕說完就按', check: p => !!p.ends['finale-1'] },
    { id: 'clear', pic: 'rocket', name: '全部按完', desc: '每一關都按過', check: (p, e, all) => size(p.stars) >= all.levels },
    { id: 'perfect', pic: 'firework', name: '沒得挑了', desc: '拿到全部的星星', check: (p, e, all) => sum(p.stars) >= all.levels * 3 },
    { id: 'again', pic: 'egg', name: '按上癮', desc: '同一關按到 5 次', check: p => Object.values(p.plays).some(n => n >= 5) },
    { id: 'hundred', pic: 'can', name: '手指好痠', desc: '總共按下 100 次', check: p => p.presses >= 100 },
    { id: 'night', pic: 'lamp', name: '還不去睡', desc: '半夜 0 點到 5 點按下去', check: (p, e) => e.secs && e.hour < 5 },
    { id: 'realyear', pic: 'jar', name: '不出門跨年', desc: '在 12 月 31 日或 1 月 1 日過「跨年倒數」', check: (p, e) => e.id === 'newyear' && e.secs && ((e.month === 12 && e.day === 31) || (e.month === 1 && e.day === 1)) },
    { id: 'printer', pic: 'paper', name: '拿給阿嬤看', desc: '做一張報紙', check: p => p.papers >= 1 },
    { id: 'overtime', pic: 'pot', name: '沒有加班費', desc: '加班直播按到 10 顆', check: p => p.overtime >= 10 },
    { id: 'clips', pic: 'paper', name: '又是他', desc: '收集 15 種頭條', check: p => size(p.clips) >= 15 },
    { id: 'half', pic: 'fish', name: '洗照片', desc: '相簿收到 30 張', check: p => size(p.ends) >= 30 },
    { id: 'album', pic: 'cheese', name: '相簿滿了', desc: '相簿全部收齊', check: (p, e, all) => size(p.ends) >= all.ends },
  ];
  // 檢查有沒有新的成就，記進進度並回傳新拿到的
  function judge(prog, e, all) {
    return AWARDS.filter(a => !prog.awards[a.id] && a.check(prog, e || {}, all)).map(a => { prog.awards[a.id] = 1; return a; });
  }
  // 按下去一次：累計次數、連續不失手
  function count(prog, id, fails) {
    prog.presses++; prog.plays[id] = (prog.plays[id] || 0) + 1; prog.streak = fails ? 0 : prog.streak + 1;
  }
  return { EXTRA, AWARDS, album, choose, saveEnd, rankKey, judge, count };
});
