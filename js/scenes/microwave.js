// 微波爐：全世界的貓都在等那最後一秒。伸過去的是貓掌，伸到一半會停下來舔一舔。
// 「開」是一隻老鼠：貓掌靠近就躲進洞裡，要按住守在洞口等它出來；碰到之後也只有一下下可以按。
PIN.register({
  id: 'microwave',
  music: { bpm: 104, root: 196, bass: [0, null, null, 0, null, null, -2, null, -4, null, null, -4, null, -5, null, null], lead: [null, null, 12, null, 11, null, 12, null, null, null, 8, null, 7, null, 6, null], amb: [130, .3] },
  title: '微波爐的最後一秒',
  subtitle: '全世界的貓都在等。可是「開」是一隻老鼠。',
  steps: [['hold', '按住守著'], ['up', '碰到就放開'], ['tap', '馬上點一下']],
  during: c => !c.holding ? '' : c.data.mode === 'hide' ? '它躲起來了，按住守著' : c.data.lick > 0 ? '貓在舔毛，繼續按住' : '繼續按住，把貓掌伸過去',
  cueAt: c => c.tall ? c.btnY - 62 * c.vmin() : 0,   // 直拿時放在層架上面，不要擋住微波爐的窗
  tip: '老鼠躲進洞裡時手指繼續按住，等它出來',
  readyLimit: 9,   // 等太久會先躲回去，不會用到
  live: { who: '貓掌', place: '一台微波爐', open: '微波爐剩一秒，全家的貓都到齊了',
    news: { idle: ['{s} 秒了，貓把杯子推到桌邊', '{s} 秒，貓群一起看向攝影機'], release: ['剩 {c} 公分，貓掌收回去洗臉', '剩 {c} 公分，牠忽然想到要睡覺'] }, once: ['貓掌一拍就開，老鼠跳到冰箱後面', '一次就拍到，貓轉頭去睡覺了'] },
  tool: 'paw',
  crowd: 'cat',
  at: 44,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, -8, 19],
  buttonArt: A => ({
    box: [-58, -66, 128, 116],
    svg: A.line('M36 30 C64 34 62 12 74 22', 6, A.C.red) + A.oval(-30, -38, 21, 21, '#b9ae97') + A.oval(-30, -38, 12, 12, A.C.red) + A.oval(32, -38, 21, 21, '#b9ae97') + A.oval(32, -38, 12, 12, A.C.red)
      + A.shaded('M-42 0 C-42 -56 42 -56 42 0 C42 54 -42 54 -42 0Z', '#b9ae97', 14) + A.line('M-28 18 L-54 14 M-28 24 L-52 30', 3),
  }),
  props(A) {
    const C = A.C, key = (x, y, t) => A.shaded(`M${x - 41} ${y} a41 41 0 1 0 82 0 a41 41 0 1 0 -82 0`, C.paper, x + 14) + A.text(x, y + 8, 22, t);
    let tiles = '';
    for (let i = -1000; i < 1000; i += 92) tiles += A.line(`M${i} -1000 V160`, 4, C.sea);
    for (let j = -968; j < 160; j += 92) tiles += A.line(`M-1000 ${j} H1000`, 4, C.sea);
    return A.back(A.box(-1000, -1000, 2000, 2000, C.teal) + tiles + A.box(-1000, 146, 2000, 900, C.wood) + A.box(-1000, 146, 2000, 14, C.ink) + A.box(-1000, 160, 2000, 22, C.yellow)
      + A.box(-286, -196, 292, 14, C.ink) + A.iconAt('fish', -240, -224, 66) + A.iconAt('can', -166, -230, 62) + A.iconAt('pot', -92, -224, 66) + A.iconAt('plant', -22, -230, 70)
      + A.shaded(A.rrect(-280, -152, 560, 304, 16), C.red, 236) + A.box(-258, 148, 60, 16, C.ink) + A.box(198, 148, 60, 16, C.ink)
      + A.box(-258, -130, 306, 260, C.ink, 8) + A.box(-242, -114, 274, 228, C.yellow, 4) + '<rect x="-242" y="-114" width="274" height="228" fill="url(#dr)" opacity=".7"/>' + A.oval(-105, 84, 104, 17, C.wood)
      + key(110, -1, '解凍') + key(210, -1, '加熱') + key(110, 89, '爆米花') + A.oval(210, 89, 44, 44, C.night) + A.oval(210, 94, 34, 34, C.ink))
      + `<div class="mw-food">${A.icon('question')}</div><div class="mw-disp">0:01</div>`;
  },
  button: { label: '開' },
  bonus: { label: '12 秒內抓到它', check: c => c.t < 12 },
  voicePitch: 2.2,
  chant: '喵！',
  lines: {
    angry: ['嘶——', '（把杯子推下桌）', '喵！！！！'],
    bored: ['喵～', '（尾巴拍地板）', '喵嗚……', '（盯著洞口）', '那一秒怎麼這麼久', '（伸懶腰）', '喵？'],
    hope: ['喵？', '喵喵…', '（耳朵豎起來）'],
    sad: ['喵～～～～', '嗚喵！', '喵嗚……'],
    tired: ['喵～～～', '（翻白眼）', '嗚喵…'],
    ready: ['喵！', '喵喵喵！'],
    cheer: ['喵——！！', '喵喵喵喵！', '（呼嚕呼嚕）'],
  },
  init(c) {
    const d = c.data;
    d.licked = false; d.lick = 0;
    d.mode = 'out'; d.left = 0; d.peek = 0; d.size = 1;
  },
  update(c, dt) {
    const d = c.data;
    const disp = c.$('.mw-disp');
    if (disp) disp.style.opacity = c.state === 'pressed' ? 1 : (Math.floor(c.t * 2) % 2 ? 1 : .35);
    this.mouse(c, dt);
    if (c.state === 'idle') d.licked = false;
    if (d.lick > 0) { d.lick -= dt; c.speed = 0; return; }
    if (c.state === 'reaching' && c.holding && !d.licked && c.p >= .4) {
      d.licked = true;
      d.lick = 1.2;
      c.speed = 0;
      c.report('pause', { cm: Math.round((1 - c.p) * 300) / 10 });
      c.toolSay(c.pick(['（舔舔）', '（理毛）', '（舔舔舔）']));
    }
  },
  // 老鼠：out 在外面、hide 躲在洞裡（偶爾探頭）、brave 以為安全了又跑出來
  mouse(c, dt) {
    const d = c.data;
    if (c.state === 'pressed' || !c.playing) { d.size = c.off.s = 1; c.off.r = 0; return; }
    const hide = secs => { d.mode = 'hide'; d.left = secs; d.peek = c.rnd(.5, .8); c.sfx.click(); };
    if (d.mode === 'out' && c.state === 'reaching' && c.holding && c.p >= .62) {
      hide(c.rnd(1.3, 2.2));
      c.btnSay('吱！');
      c.report('hide');
      c.setHint('它躲起來了……按住，守在洞口');
    } else if (d.mode === 'hide') {
      if (c.state === 'reaching' && c.holding) c.speed = 0;   // 貓掌守在洞口不動
      d.left -= dt; d.peek -= dt;
      if (d.left <= 0) {
        d.mode = 'brave';
        c.btnSay(c.pick(['走了嗎？', '吱？', '安全了？']));
        if (c.holding) c.setHint('出來了！');
      }
    } else if (d.mode === 'brave') {
      if (c.state === 'idle') d.mode = 'out';
      if (c.state === 'ready' && c.readyT > (c.hard ? 1 : 1.8)) {
        hide(c.rnd(1.2, 1.8));
        c.btnSay('吱！！');
        c.report('hide', { held: c.holding });
        c.nudge(-.25, null);
        if (!c.holding) c.lock();
        c.chorus('sad', 4);
        c.setHint(c.holding ? '又躲回去了……按住守著' : '又躲回去了！再按住一次');
      }
    }
    const peeking = d.mode === 'hide' && d.peek < 0 && d.peek > -.4;
    const want = d.mode === 'hide' ? (peeking ? .45 : .12) : 1;
    d.size += (want - d.size) * Math.min(1, dt * 14);
    c.off.s = d.size;
    c.off.r = d.mode !== 'hide' && c.p > .3 ? Math.sin(c.t * 45) * 3 : 0;   // 怕到發抖
  },
  endings: [
    ['button', '叮！門一開，裡面還有一隻小的。'],
    ['cheese', '叮！裡面是一塊起司。它在熱自己的宵夜。'],
    ['jar', '叮！裡面是空的。它嘴邊有渣。'],
    ['fish', '叮！是魚。熱過頭了，整間都是味道。', '守超過 15 秒才抓到', c => c.t > 15],
  ],
  onPress(c) {
    c.sfx.ding();
    const r = c.ending();
    const food = c.$('.mw-food');
    if (food) food.innerHTML = window.Art.icon(r.pic);
    const disp = c.$('.mw-disp');
    if (disp) disp.textContent = '0:00';
    return { html: r.html };
  },
  css: `
.mw-food{position:absolute;left:-13.1vmin;top:-.4vmin;width:0;height:0}
.riso .mw-food img{width:17vmin;left:-8.5vmin;top:-8.5vmin;animation:mwspin 3s linear infinite}
@keyframes mwspin{to{transform:rotateY(360deg)}}
.mw-disp{position:absolute;left:7.6vmin;top:-16.2vmin;width:25vmin;font:900 5vmin/1 monospace;color:#f2b632;background:#17323d;padding:1.1vmin 0;text-align:center}
[data-scene=microwave] #btnWrap{left:calc(50% + 26.3vmin);top:calc(44% + 11.1vmin);width:11vmin;height:11vmin}
[data-scene=microwave] #btn .label{color:#17323d;font-size:2.7vmin;margin-bottom:.9vmin}
`,
});
