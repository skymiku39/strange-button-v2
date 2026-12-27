// 跨年倒數：要在數到 0 的那一刻點火。最後的「1～～～」每次拖的長度不一樣，不能用背的。
// 沒點到就重數一次。按鈕很害羞，手越靠近它縮得越小。
(function () {
const NY = { STEP: .7, HOLD: .6, GAP: .8 };   // 每個數字幾秒、0 停留幾秒（這段時間點都算準）、重數前停幾秒
PIN.register({
  id: 'newyear',
  music: { root: 110, pad: [0, 7, 12, 16], amb: [700, .05] }   /* 沒有拍子，不要干擾倒數 */,
  title: '跨年倒數',
  subtitle: '全世界一起倒數。數到 0 的時候，煙火要剛好飛上去。',
  steps: [['hold', '按住不放'], ['up', '碰到就放開'], ['tap', '數到 0 才點']],
  cue: c => c.state === 'ready' && !c.data.now.zero ? 'wait' : '',
  cueAt: c => c.btnY - (c.tall ? 40 : 9) * c.vmin(),   // 放在按鈕旁邊（直拿時再高一點），不要壓到倒數的數字和招牌
  cueFar: 13,
  tip: '手先停在按鈕上，數到 0 的那一刻再點。最後的「1～～」會拖多久沒人知道',
  live: { who: '手', place: '跨年會場', open: '跨年會場擠了三十萬人，廁所排到明年',
    news: { idle: ['{s} 秒了，主持人開始報捷運時刻表', '{s} 秒，煙火師傅說引線會受潮'], release: ['差 {c} 公分，煙火師傅又坐下了', '{c} 公分！前排把香檳塞回去了'] }, once: ['剛好零點，一秒都沒差', '一次就點到，大家可以去搭捷運了'] },
  at: 52,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, -20, 21],
  buttonArt: A => ({
    box: [-82, -66, 164, 124],
    svg: A.shaded('M-72 -22 C-72 -64 72 -64 72 -22 V24 C72 58 -72 58 -72 24Z', A.C.red, 34) + A.path('M-58 -30 C-46 -46 -22 -50 -8 -50 L-14 -42 C-32 -40 -46 -32 -52 -24Z', A.C.paper),
  }),
  props(A) {
    const C = A.C, H = () => [60 + Math.random() * 50 | 0, 150 + Math.random() * 190 | 0];
    const stars = Array.from({ length: 60 }, () => A.move(A.rnd(-980, 980), A.rnd(-960, -60), A.rnd(.4, 1.1), A.line('M-6 0 H6 M0 -6 V6', 3, C.paper))).join('');
    const stick = (x, y, c, r) => A.move(x, y, 1, A.line('M0 0 V120', 6, C.wood) + A.shaded('M-13 -60 H13 V10 H-13Z', c, 2) + A.path('M-19 -60 L0 -90 L19 -60Z', C.yellow), r);
    return A.back(A.box(-1000, -1000, 2000, 2000, C.ink) + A.move(0, 0, 1, A.rayFan(C.sea, 20)) + stars
      + A.oval(270, -215, 62, 62, C.yellow) + A.clip('mo', '<circle cx="270" cy="-215" r="62"/>', '<rect x="282" y="-300" width="80" height="170" fill="url(#dr)"/>') + A.oval(250, -230, 11, 11, '#d99a24') + A.oval(262, -186, 7, 7, '#d99a24')
      + A.skyline(-1000, 210, Array.from({ length: 26 }, H), C.teal) + A.skyline(-1000, 260, Array.from({ length: 26 }, H), C.night, C.yellow) + A.box(-1000, 255, 2000, 760, C.night)
      + stick(-165, 70, C.red, -9) + stick(-205, 95, C.teal, -16) + stick(165, 70, C.yellow, 9) + stick(206, 92, C.red, 15)
      + A.shaded(A.rrect(-130, 40, 260, 130, 4), C.wood, 70) + [72, 104, 138].map(y => A.line(`M-130 ${y} H130`, 4)).join('') + A.box(-112, 62, 224, 66, C.yellow) + A.text(0, 110, 40, '新年快樂', C.red, 'letter-spacing="6"'));
  },
  button: { label: '點火' },
  waits: true,    // 本來就要停在按鈕上等，直播不催
  readyLimit: 9,
  beat: true,     // 群眾跟著倒數喊數字，不喊口號
  bonus: { label: '第一次數到 0 就點火', check: c => c.data.round === 1 },
  lines: {
    early: ['手很冰是不是', '你要先放上去啊'],
    angry: ['我腳沒感覺了', '隔壁那場都放完了'],
    bored: ['好冷…', '明年了沒', '我的飲料喝完了', '腳好冰', '倒數卡住了嗎', '一～～～～～'],
    hope: ['來了！', '要點了！', '（屏息）'],
    sad: ['啊～～～', '欸——！', '我末班車沒了啦', '又要重數'],
    ready: ['還沒還沒…', '數到 0 喔', '等一下…'],
    cheer: ['新年快樂！！', '耶——！', '好漂亮！'],
  },
  init(c) { Object.assign(c.data, { round: 0, msgT: 0 }); this.recount(c); },
  // 重新開始數。第一次從 10 開始，之後從 5 開始
  recount(c) {
    const d = c.data;
    d.round++;
    d.start = c.t;
    d.opts = { from: d.round === 1 ? 10 : 3, step: NY.STEP, stretch: c.rnd(.3, 1.6), hold: d.hold = c.hard ? .42 : NY.HOLD };
    d.num = null; d.passed = d.charged = false;
  },
  count(c) {
    const d = c.data, n = d.now = c.L.zeroCountdown(c.t - d.start, d.opts);
    c.setBig(n.passed ? '啊……' : n.text);
    if (!c.playing) return;
    if (n.passed) {
      if (!d.passed) {
        d.passed = true;
        // 手早就停在按鈕上卻沒點，算一次失手；剛好這時才碰到的不算
        d.charged = c.state === 'ready' && c.readyT > d.hold;
        if (d.charged) {
          c.report('passed');
          c.fail();
          c.stay();   // 重新數，手也重新計時，不然等不到下一個 0 就累了
          d.msg = '錯過了！等下一次數到 0'; d.msgT = 1.6;
        } else { c.sfx.sad(); c.chorus('sad', 5); }
      }
      if (n.off > d.hold + NY.GAP) this.recount(c);
    } else if (n.num !== d.num) {
      d.num = n.num;
      c.sfx.chant();
      for (let i = 0; i < 2; i++) c.bubbleEl(c.pick(c.people).el, n.zero ? '點！' : n.num + '！');
    }
  },
  // 回傳 true 才會真的按下去
  onTap(c) {
    const d = c.data, n = d.now;
    if (n.zero) return true;
    const word = `${n.off < 0 ? '早' : '晚'}了 ${Math.max(.1, Math.round(Math.abs(n.off) * 10) / 10)} 秒`;
    c.stay();
    c.report('offzero', { word, mark: word, late: n.off > 0 });
    if (!d.charged) c.fail();   // 錯過 0 已經算過一次失手，補點不重複扣
    c.btnSay(c.pick(n.off > 0 ? ['太晚了！', '年都過了', '你在等什麼'] : ['還沒！', '不是現在', '你有在聽嗎']));
    d.msg = word + '！數到 0 再點'; d.msgT = 1.3;
    return false;
  },
  update(c, dt) {
    const d = c.data;
    if (c.state !== 'pressed') this.count(c);
    d.msgT -= dt;
    if (c.state === 'ready' && c.playing) c.setHint(c.holding ? '放開，等倒數到 0' : d.now.zero && c.tell ? '就是現在！' : d.msgT > 0 ? d.msg : '等倒數到 0 再點');
    const target = c.state === 'pressed' ? 1 : 1 - .3 * c.p;
    c.off.s += (target - c.off.s) * Math.min(1, dt * 6);
    if (c.p > .5 && c.holding && !c.data.said) {
      c.data.said = true;
      c.btnSay(c.pick(['不要看我…', '好、好近…', '（害羞）', '等、等一下']));
    }
    if (c.state === 'idle') c.data.said = false;
  },
  endings: [
    ['firework', '煙火排出「新年快樂」，「樂」那一發沒亮。'],
    ['button', '煙火很漂亮，可是大家都在看手機裡的煙火。'],
    ['rocket', '煙火飛歪了，隔壁大樓的人在陽台鼓掌。'],
    ['heart', '重數了好幾次，主持人最後是用氣音喊的。', '錯過一次 0，再按到', c => c.data.round > 1],
  ],
  onPress(c) {
    c.sfx.firework();
    c.burst(40);
    return { html: c.ending().html };
  },
  css: `
[data-scene=newyear] #btnWrap{width:25vmin;height:18vmin;top:51%}
[data-scene=newyear] #btn .label{margin-bottom:2.2vmin;font-size:5.4vmin}
/* 數字是這關的重點，用車站告示牌的樣子 */
[data-scene=newyear] #big:not(:empty){color:#f2b632;width:max-content;padding:0 5vmin;background:#17323d;box-shadow:0 0 0 .7vmin #fff6e2,1.4vmin 1.4vmin 0 .7vmin #e8462f}
@media (max-height:480px) and (min-aspect-ratio:4/3){[data-scene=newyear] #big:not(:empty){font-size:11vmin!important;padding:0 3vmin}}
`,
});
})();
