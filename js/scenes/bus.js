// 公車下車鈴：按鈕睡著了。一二三木頭人：它閉眼時才能伸手，睜眼時手還在動就會被抓到。
// 這一關放開不算失手，手會停在半空慢慢往回縮（creep）。
PIN.register({
  id: 'bus',
  music: { bpm: 100, root: 174.6, bass: [0, null, null, null, null, null, -5, null, null, null, null, null], lead: [12, null, 7, null, 9, null, 7, null, 4, null, null, null], amb: [160, .45] },
  title: '公車下車鈴',
  subtitle: '全車的人都要下車。可是鈴睡著了。',
  steps: [['hold', '閉眼時按住'], ['up', '睜眼就放開'], ['tap', '碰到點一下']],
  cue: c => c.state === 'ready' || c.data.mode === 'sleep' ? '' : !c.tell && c.data.mode === 'stir' ? 'look' : c.holding ? 'up' : 'wait',   // 過關後再玩：發抖就是訊號，不喊放開
  step: c => c.data.mode === 'sleep' ? 0 : 1,
  during(c) {
    const m = c.data.mode;
    if (!c.tell && m !== 'awake') return c.holding ? '看它的樣子，自己決定' : '';
    if (m === 'sleep') return c.holding ? '它睡著了，繼續按住' : '它睡著了，現在按住！';
    if (m === 'stir') return c.holding ? '它要醒了，快放開！' : '它要醒了，先不要按';
    return c.holding ? '快放開！它醒了' : '它醒著，等它閉眼再按';
  },
  tip: '像一二三木頭人：它閉眼才按住，睜眼就放開。手會停在原地',
  live: { who: '手', place: '一輛停不下來的公車', open: '公車過站三次了，下車鈴在睡覺',
    news: { idle: ['{s} 秒了，公車又過一站', '{s} 秒，有人打電話叫家人別等吃飯'], release: ['差 {c} 公分，司機從後照鏡看了一眼', '{c} 公分，全車的人又坐下了'] }, once: ['按到了，司機照樣開過站', '按到鈴了，它翻個身繼續睡'] },
  at: 47,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, -10, 26],
  buttonArt: A => ({
    box: [-100, -142, 216, 242],
    svg: A.oval(0, 6, 88, 88, A.C.ink) + A.oval(0, 0, 86, 86, A.C.yellow) + A.shaded('M-70 0 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0', A.C.red, 26)
      + A.path('M-52 -50 C-30 -120 40 -140 92 -100 C70 -98 62 -84 58 -44 C24 -66 -20 -66 -52 -50Z', A.C.teal) + A.line('M-22 -86 C0 -96 24 -92 44 -76 M14 -116 C34 -114 50 -106 58 -92', 8, A.C.paper) + A.line('M-54 -46 C-20 -64 24 -64 60 -42', 15, A.C.paper) + A.oval(94, -96, 14, 14, A.C.paper),
  }),
  props(A) {
    const C = A.C, town = off => A.box(off, -10, 640, 90, C.teal) + [40, 200, 330, 500].map((x, i) => A.box(off + x + 24, -40, 9, 50, C.ink) + A.oval(off + x + 28, -62, 34 + i * 3, 38, C.sea)).join('') + A.box(off + 110, -80, 70, 80, C.wood) + A.path(`M${off + 100} -80 L${off + 145} -118 L${off + 190} -80Z`, C.red) + A.box(off + 410, -110, 60, 110, C.wood);
    const view = side => `<div class="bs-view ${side}">` + A.put([0, -160, 1280, 240], A.box(0, -160, 1280, 240, C.sand) + A.oval(330, -100, 34, 34, C.red) + A.oval(970, -100, 34, 34, C.red) + town(0) + town(640), 'bs-land') + '</div>';
    const bell = x => A.oval(x, 40, 42, 42, C.ink) + A.oval(x, 36, 40, 40, C.yellow) + A.oval(x, 36, 31, 31, C.red) + A.text(x, 44, 21, '下車', C.paper);
    const pole = x => A.shaded(`M${x - 9} -288 H${x + 9} V1000 H${x - 9}Z`, C.yellow, x + 2);
    const seat = x => A.shaded(A.rrect(x, 122, 118, 170, 16), C.sea, x + 80) + A.box(x + 14, 136, 90, 26, C.paper, 6);
    return A.back(A.box(-1000, -1000, 2000, 2000, C.cream) + A.box(-1000, -1000, 2000, 690, C.red) + A.box(-1000, -318, 2000, 10, C.ink) + A.box(-1000, 96, 2000, 900, C.wood) + A.box(-1000, 92, 2000, 10, C.ink))
      + view('l') + view('r')
      + A.back(A.box(-1000, -288, 2000, 15, C.yellow) + Array.from({ length: 16 }, (_, i) => seat(-990 + i * 126)).join('') + pole(-286) + pole(0) + pole(286) + bell(-286) + bell(286))
      + [-430, -330, -170, -80, 90, 180, 340, 440].map((x, i) => A.put([x - 26, -280, 52, 104], A.line(`M${x} -276 V-226`, 7) + `<circle cx="${x}" cy="-204" r="19" fill="none" stroke="${C.paper}" stroke-width="9"/>`, 'bs-strap')).join('');
  },
  button: { label: '下車' },
  creep: true,
  holdTime: 3,
  retractTime: 9,
  hint: '它閉眼時按住，睜眼就放開',
  bonus: { label: '15 秒內按到', check: c => c.t < 15 },
  chant: '（小聲）按！',
  lines: {
    early: ['你也睡著了嗎', '再伸一下就到了'],
    angry: ['我要跟客服講', '我用走的都到了'],
    bored: ['我坐過站了', '這是第幾站了', '司機都不停的嗎', '（抱緊包包）', '我家在後面…'],
    hope: ['噓——', '小聲一點', '（踮腳尖）', '慢慢來…'],
    sad: ['啊～～～', '吵醒它了！', '你太大聲了', '又過一站了'],
    tired: ['啊～～～', '都碰到了欸'],
    ready: ['（小聲）按！', '（小聲）快！'],
    cheer: ['叮咚——！！', '終於可以下車了！', '借過借過！'],
  },
  init(c) {
    Object.assign(c.data, { mode: 'sleep', left: 1.7, caught: false, z: .6 });
    c.$('.eye').classList.add('closed');
  },
  update(c, dt) {
    const d = c.data;
    if (c.state === 'pressed' || !c.playing) return;
    const eye = c.$('.eye');
    d.left -= dt;
    if (d.mode === 'sleep') {
      c.off.s = 1 + Math.sin(c.t * 2.2) * .03;   // 睡著時的呼吸
      if ((d.z -= dt) <= 0) { d.z = 1.3; c.btnSay(c.pick(['Zzz…', '呼嚕…', '呼——'])); }
      if (d.left <= 0) { d.mode = 'stir'; d.left = c.hard ? .5 : .7; c.btnSay('嗯……？'); }
    } else if (d.mode === 'stir') {
      c.off.r = Math.sin(c.t * 40) * 4;          // 醒來前會抖一下，這是放開的提示
      if (d.left <= 0) { d.mode = 'awake'; d.left = c.rnd(1.1, 1.6); d.caught = false; c.off.r = 0; eye.classList.remove('closed'); }
    } else {
      if (c.holding && c.state === 'reaching' && !d.caught && d.left < .95) {
        d.caught = true;
        c.btnSay(c.pick(['誰！？', '我看到你了', '你在幹嘛？']));
        c.report('caught');
        c.nudge(-.3, null);
        c.fail();
        c.lock();
        c.setHint('被抓到了！它閉上眼睛再伸手');
      }
      if (d.left <= 0) { d.mode = 'sleep'; d.left = c.rnd(1.7, 2.8); d.z = .3; eye.classList.add('closed'); }
    }
  },
  endings: [
    ['sleep', '叮咚。它眼睛都沒睜開，說：「下車記得刷卡。」'],
    ['bus', '叮咚。大家都下車了，你發現你家是上一站。'],
    ['walk', '叮咚。司機說：「前門下車喔，後門壞了。」'],
    ['lamp', '叮咚。它被你吵到睡不著，開始跟你聊它的工作。', '吵醒它兩次以上，再按到', c => c.fails >= 2],
  ],
  onPress(c) {
    c.sfx.ding();
    return { html: c.ending().html };
  },
  css: `
[data-scene=bus] #btnWrap{width:18vmin;height:18vmin;top:47%}
[data-scene=bus] #btn .label{margin-bottom:2vmin;font-size:3.8vmin}
.bs-view{position:absolute;top:-27vmin;width:42vmin;height:30vmin;overflow:hidden;border:1.2vmin solid #17323d;border-radius:2vmin;box-sizing:border-box}
.bs-view.l{right:12vmin}.bs-view.r{left:12vmin}
.riso .bs-view .bs-land{top:0!important;height:100%!important;animation:bsgo 5s linear infinite}
@keyframes bsgo{to{transform:translateX(-80vmin)}}
.riso .bs-strap{transform-origin:50% 0;animation:bssway 1.7s ease-in-out infinite alternate}
@keyframes bssway{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
`,
});
