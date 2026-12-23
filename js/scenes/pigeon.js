// 鴿子廣場：一顆麵包形狀的按鈕，鴿子們在等。按鈕怕癢，手一靠近就扭來扭去。
PIN.register({
  id: 'pigeon',
  music: { bpm: 132, root: 196, bass: [0, null, null, null, null, null, -5, null, null, null, null, null], lead: [null, null, 7, null, 4, null, null, null, 5, null, 2, null, 12, null, 11, null, 9, null, 7, null, null, null, null, null], wave: 'square' },
  title: '鴿子廣場',
  subtitle: '廣場上的鴿子，都在等那顆麵包被按下去。',
  tip: '這關開始要瞄準：按住不放，左右拖到按鈕正上方',
  live: { who: '手', place: '鴿子廣場' },
  crowd: 'pigeon',
  at: 46,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, 0, 23],
  buttonArt: A => ({
    box: [-100, -72, 200, 142],
    svg: A.shaded('M-86 34 C-102 -36 -54 -62 0 -62 C54 -62 102 -36 86 34 C80 62 -80 62 -86 34Z', '#e0964e', 40) + A.path('M-70 -14 C-58 -38 -38 -48 -18 -50 L-26 -40 C-44 -36 -56 -24 -62 -8Z', A.C.paper)
      + A.line('M-46 -34 q10 10 6 24 M38 -44 q12 12 8 26 M56 -26 q8 8 6 20', 6, '#8a3b2a'),
  }),
  props(A) {
    const C = A.C, tree = (x, k) => A.move(x, 80, k, A.box(-9, -90, 18, 96, C.wood) + A.shaded('M-78 -110 C-90 -180 -30 -214 0 -200 C40 -222 92 -170 76 -112 C60 -70 -60 -70 -78 -110Z', C.teal, 10));
    const house = (x, w, h, c, roof) => A.box(x, 80 - h, w, h, c) + (roof ? A.path(`M${x - 8} ${80 - h} L${x + w / 2} ${80 - h - roof} L${x + w + 8} ${80 - h}Z`, C.red) : '') + [0, 1, 2].map(i => A.box(x + w * (.16 + i * .28), 80 - h + 22, w * .13, 24, C.ink)).join('');
    let tiles = '';
    for (let i = -20; i <= 20; i++) tiles += A.line(`M${i * 60} 84 L${i * 150} 1000`, 3, C.sand);
    [110, 150, 210, 300, 430, 620].forEach(y => { tiles += A.line(`M-1000 ${y} H1000`, 3, C.sand); });
    return A.back(A.box(-1000, -1000, 2000, 2000, C.yellow) + A.rayFan('#f6c95c', 22) + A.oval(230, -190, 74, 74, C.red) + A.clip('su', '<circle cx="230" cy="-190" r="74"/>', '<rect x="240" y="-270" width="90" height="170" fill="url(#dk)"/>')
      + house(-900, 170, 190, C.sand) + house(-720, 120, 150, C.paper, 50) + house(-590, 150, 210, C.wood) + house(-430, 110, 130, C.paper, 56) + house(-310, 140, 90, C.sand) + house(180, 130, 110, C.paper, 50) + house(320, 160, 170, C.wood) + house(490, 110, 230, C.sand, 90) + house(610, 170, 140, C.paper) + house(790, 200, 190, C.wood, 50)
      + tree(-370, 1) + tree(-520, .8) + tree(430, .9) + A.box(-1000, 78, 2000, 940, C.cream) + tiles + A.box(-1000, 76, 2000, 8, C.ink)
      + A.oval(275, 96, 100, 18, C.ink) + A.shaded('M178 66 H372 L350 98 H200Z', C.paper, 300) + A.oval(275, 66, 96, 13, C.teal) + A.line('M275 60 V-14 M275 -10 C252 -30 230 -6 226 52 M275 -10 C298 -30 320 -6 324 52', 7, C.paper)
      + A.shaded('M-200 58 H200 V84 H-200Z', C.wood, 120) + A.shaded('M-216 96 H216 V116 H-216Z', C.wood, 130) + A.box(-170, 84, 18, 92, C.ink) + A.box(152, 84, 18, 92, C.ink));
  },
  voicePitch: 1.7,
  aim: true,
  bonus: { label: '耐心還剩七成以上', check: c => c.patience >= 70 },
  chant: '咕！',
  lines: {
    bored: ['咕…', '咕咕？', '（啄地板）', '咕～～', '咕咕咕……', '（歪頭）'],
    hope: ['咕？', '咕咕！', '（伸長脖子）'],
    sad: ['咕～～～', '咕咕！？', '咕……'],
    tired: ['咕～～～', '（拍翅膀）'],
    ready: ['咕！', '咕咕咕！'],
    cheer: ['咕咕咕咕！！', '（狂拍翅膀）'],
  },
  init(c) { Object.assign(c.data, { gig: 0, x: c.pick([-1, 1]) * 18, wob: 0 }); c.off.x = c.data.x * c.vmin(); },   // 不在正中央，才學得到拖動
  update(c, dt) {
    const d = c.data;
    if (c.p > .55 && c.state !== 'pressed') {
      const k = (c.p - .55) / .45;
      c.off.r = Math.sin(c.t * 28) * 9 * k;
      d.wob = Math.sin(c.t * 11) * 1.5 * k;
      d.gig -= dt;
      if (d.gig <= 0) {
        d.gig = 1.6;
        c.btnSay(c.pick(['嘻嘻嘻', '好癢！', '哈哈哈不要']));
        c.sfx.giggle();
      }
    } else {
      c.off.r *= .8; d.wob *= .8;
    }
    c.off.x = (d.x + d.wob) * c.vmin();
  },
  onPress(c) {
    c.sfx.flap();
    const text = c.pick([
      '麵包按鈕被按扁了。鴿子們滿意地離開，留下了……你知道的。',
      '所有鴿子同時起飛，在天空排成一顆按鈕的形狀。',
      '鴿子們向你鞠躬，然後把按鈕抬走了。',
    ]);
    return { html: `${window.Art.pic('dove')}<b>${text}</b>` };
  },
  css: `
[data-scene=pigeon] #btnWrap{width:22vmin;height:15vmin;top:46%}
`,
});
