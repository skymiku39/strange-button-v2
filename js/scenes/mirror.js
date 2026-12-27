// 鏡子：整個畫面是理髮廳的鏡子，手往右拖，鏡子裡的手往左走。按鈕坐在有輪子的理髮椅上滑來滑去。
PIN.register({
  id: 'mirror',
  music: { bpm: 108, wave: 'sine', root: 174.6, bass: [0, null, null, 7, null, null, 4, null, 5, null, null, 0, null, null, 7, null], lead: [null, 16, null, null, 14, null, null, null, null, 12, null, null, 11, null, 7, null], hat: true },
  voice: { pitch: 1.1, wave: 'triangle' },   // 這一關是誰在叫
  title: '鏡子裡',
  subtitle: '你看到的是鏡子。按鈕正在剪頭髮，但是它沒有頭髮。',
  steps: [['drag', '反方向拖'], ['up', '碰到就放開'], ['tap', '再點一下']],
  cue: c => c.state === 'reaching' && c.holding && !c.aligned && !(c.data.lost > 2.5) ? 'drag' : '',   // 走反一陣子才直接講方向
  during: c => !c.holding ? '' : c.aligned ? '對準了！繼續按住' : !(c.data.lost > 2.5) ? '拖拖看，方向是相反的' : c.btnX > c.armX ? '按鈕在右邊，要往左拖' : '按鈕在左邊，要往右拖',
  cueFar: 18,
  tip: '鏡子裡左右相反：想往右，就往左拖',
  live: { who: '鏡子裡的手', place: '街角的理髮廳', open: '理髮廳來了一位客人，沒有頭髮',
    news: { idle: ['{s} 秒了，設計師把同一撮頭髮剪了四次', '{s} 秒，等的客人看完三本雜誌'], release: ['差 {c} 公分，設計師問你要染嗎', '{c} 公分，鏡子裡的人也愣住了'] }, once: ['一次就走對，連設計師都嚇到', '他平常左右不分，這次剛好對了'] },
  at: 50,          // 場景錨點與按鈕中心的高度（%）
  eye: [4, -34, 25],
  buttonArt(A) {
    const C = A.C;
    return {
      box: [-132, -120, 264, 330], thumb: [-120, -112, 240, 200],
      svg: A.box(-10, 80, 20, 84, C.ink) + A.box(-76, 158, 152, 14, C.ink, 6) + [-64, 0, 64].map(x => A.oval(x, 186, 13, 13, C.ink) + A.oval(x, 186, 5, 5, C.paper)).join('')
        + A.shaded(A.rrect(-122, -6, 244, 94, 26), C.sea, 70) + A.box(-130, 14, 34, 22, C.ink, 8) + A.box(96, 14, 34, 22, C.ink, 8)
        + A.move(0, 38, .92, A.path('M-104 0 C-108 -96 -62 -134 0 -134 C62 -134 108 -96 104 0 C104 26 -104 26 -104 0Z', C.red) + A.path('M34 -128 C92 -110 108 -60 104 0 C104 14 70 18 40 19 C84 -30 74 -92 34 -128Z', 'url(#dk)') + A.path('M-70 -88 C-56 -112 -34 -120 -18 -120 L-30 -106 C-48 -102 -58 -90 -64 -78Z', C.paper))
        + A.shaded('M-70 8 C-40 22 40 22 70 8 C96 40 104 78 112 116 C60 134 -60 134 -112 116 C-104 78 -96 40 -70 8Z', C.paper, 62) + A.line('M-46 18 C-60 54 -66 88 -70 124 M0 22 V128 M46 18 C60 54 66 88 70 124', 9, C.teal) + A.box(-62, 2, 124, 15, C.yellow, 7),
    };
  },
  props(A) {
    const C = A.C;
    let tiles = '';
    for (let i = -16; i <= 16; i++) tiles += A.line(`M${i * 62} -1000 V200`, 3, C.teal);
    for (let j = -16; j <= 3; j++) tiles += A.line(`M-1000 ${j * 62} H1000`, 3, C.teal);
    let floor = '';
    for (let r = 0; r < 9; r++) for (let i = -18; i < 18; i++) if ((i + r) % 2) floor += A.path(`M${i * (52 + r * 16)} ${196 + r * 30 + r * r * 5} h${52 + r * 16} l${(i + 1) * 16} ${35 + r * 10} h${-(68 + r * 16)}Z`, C.ink);
    const pole = x => A.box(x - 22, -250, 44, 380, C.ink, 6) + A.box(x - 18, -226, 36, 332, C.paper) + A.clip('po' + (x > 0 ? 'r' : 'l'), `<rect x="${x - 18}" y="-226" width="36" height="332"/>`, Array.from({ length: 9 }, (_, i) => `<path d="M${x - 18} ${-226 + i * 44} l36 -26 v18 l-36 26z" fill="${i % 2 ? C.sea : C.red}"/>`).join('')) + A.oval(x, -262, 26, 24, C.yellow);
    const bottle = (x, h, c) => A.box(x - 13, -98 - h, 26, h, c, 5) + A.box(x - 6, -112 - h, 12, 16, C.ink, 2);
    // 字是反的：這整個畫面都是鏡子
    const flip = (x, y, s) => `<g transform="translate(${x} ${y}) scale(-1 1)">${s}</g>`;
    return A.back(A.box(-1000, -1000, 2000, 2000, C.sand) + tiles + A.box(-1000, 190, 2000, 820, C.paper) + floor + A.box(-1000, 184, 2000, 12, C.ink)
      + A.shaded('M-190 -330 H190 V-236 H-190Z', C.red, 170) + flip(0, -264, A.text(0, 0, 50, '理髮廳', C.paper, 'letter-spacing="10"'))
      + pole(-330) + pole(330)
      + A.box(-292, -98, 150, 12, C.wood) + bottle(-268, 50, C.teal) + bottle(-232, 66, C.yellow) + bottle(-198, 44, C.red) + bottle(-166, 58, C.sea)
      + A.box(142, -98, 150, 12, C.wood) + A.iconAt('plant', 178, -138, 74) + bottle(232, 60, C.red) + bottle(266, 46, C.yellow)
      + A.box(-520, -210, 120, 160, C.ink) + A.box(-526, -218, 120, 160, C.yellow) + flip(-466, -170, A.text(0, 0, 24, '剪髮 100', C.ink) + A.text(0, 42, 24, '洗頭 50', C.ink) + A.text(0, 84, 20, '按鈕免費', C.red))
      + A.oval(470, -150, 58, 58, C.ink) + A.oval(470, -154, 50, 50, C.paper) + A.line('M470 -154 V-188 M470 -154 L446 -142', 6))
      + '<div class="mr-glass"></div>';
  },
  aim: true,
  mirror: true,    // 拖動與方向鍵都左右相反
  holdTime: 2,
  hint: '按住伸手，拖動方向是相反的！',
  bonus: { label: '沒有往反邊跑掉', check: c => !c.data.back },
  chant: '按下去！',
  lines: {
    early: ['手怎麼不見了', '再過來一點'],
    angry: ['我預約兩點的', '後面還有三個人'],
    bored: ['剪好了沒', '你的手在哪一邊', '（翻雜誌）', '我只要修一點點', '它明明沒有頭髮'],
    hope: ['另一邊另一邊', '反過來！', '你的右邊是它的左邊'],
    miss: ['反了反了', '往另一邊！', '是鏡子啦'],
    sad: ['啊～～～', '又走反了！', '我頭好暈'],
    ready: ['對準了！', '按！', '不要動剪刀'],
    cheer: ['按到了！！', '好帥！', '旁邊再修一點', '收工！'],
  },
  init(c) {
    const d = c.data;
    d.side = c.pick([-1, 1]); d.away = 0; d.armed = true;
    c.off.x = this.x(c);
  },
  // 椅子慢慢左右滑，直式畫面收窄一點
  x(c) { const w = Math.min(34 * c.vmin(), c.stage.clientWidth / 2 - 16 * c.vmin()); return c.data.side * w * Math.cos(c.t * (c.hard ? .85 : .62)); },
  update(c, dt) {
    if (c.holding && !c.aligned && c.playing) c.data.lost = (c.data.lost || 0) + dt;
    const d = c.data;
    if (c.state === 'pressed') return;
    // 手碰到它，椅子就停住
    if (c.state !== 'ready') { if (d.stop) { d.stop = false; d.shift = this.x(c) + (d.slide || 0) - c.off.x; } d.shift = (d.shift || 0) * .97; 
      // 快碰到時，椅子被踢了一下，往反方向滑走一次
      if (!d.kicked && c.playing && c.holding && c.aligned && c.p > .66) {
        d.kicked = true; d.slideTo = -Math.sign(c.off.x || 1) * 19 * c.vmin();
        c.nudge(-.12, null); c.sfx.boing();
        c.btnSay(c.pick(['啊，誰踢我椅子', '輪子沒鎖！', '等一下等一下']));
      }
      d.slide = (d.slide || 0) + ((d.slideTo || 0) - (d.slide || 0)) * Math.min(1, dt * 5);
      const far = c.stage.clientWidth / 2 - 14 * c.vmin();
      c.off.x = Math.max(-far, Math.min(far, this.x(c) - d.shift + d.slide));
    }
    else d.stop = true;
    c.off.r = c.state === 'ready' ? 0 : Math.sin(c.t * 1.1 + 1) * 1.5;
    // 玩家自己往反方向拖遠了：每次伸手播報一次（椅子滑走的不算）
    const move = c.armX - (d.arm === undefined ? c.armX : d.arm);
    d.arm = c.armX;
    if (!c.holding) { d.armed = true; d.away = 0; return; }
    d.away = Math.max(0, d.away - move * Math.sign(c.btnX - c.armX));
    if (d.armed && d.away > 13 * c.vmin()) {
      d.armed = false; d.back = true;
      c.report('wrongway', { side: c.armX < c.btnX ? '左' : '右' });
      c.btnSay(c.pick(['你要去哪裡', '反了喔', '那邊是牆壁']));
    }
  },
  endings: [
    ['scissors', '喀嚓。剪好了，跟剛剛一模一樣。收你六百。'],
    ['walk', '喀嚓。它說後面可以再短一點。它沒有後面。'],
    ['button', '喀嚓。設計師問要不要加洗，它說好。'],
    ['question', '喀嚓。剪歪了。設計師說回家洗一洗就好。', '在鏡子裡迷路超過 12 秒', c => c.t > 12],
  ],
  onPress(c) {
    c.sfx.clap();
    return { html: c.ending().html };
  },
  css: `
[data-scene=mirror] #btnWrap{width:23vmin;height:19vmin;top:50%}
/* 鏡面反光 */
.mr-glass{position:absolute;left:-150vmax;top:-150vmax;width:300vmax;height:300vmax;pointer-events:none;
  background:repeating-linear-gradient(118deg,transparent 0 46vmin,rgba(255,246,226,.2) 46vmin 53vmin,transparent 53vmin 56vmin,rgba(255,246,226,.2) 56vmin 58vmin,transparent 58vmin 120vmin)}
`,
});
