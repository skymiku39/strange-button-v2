// 火箭發射：發射鈕是一顆滷蛋，要用筷子去按。按住越久筷子抖得越厲害，抖過頭蛋就滑走。
// 放開可以喘口氣（creep：手停在半空慢慢縮），所以要一段一段伸。
PIN.register({
  id: 'rocket',
  music: { bpm: 126, wave: 'sine', root: 146.8, bass: [0, null, 0, 0, null, 0, null, 0, -4, null, -4, -4, null, -2, null, -2], lead: [12, 15, 19, 15, 12, 15, 19, 15, 8, 12, 15, 12, 10, 14, 17, 14], hat: true, amb: [90, .4] },
  voice: { pitch: .95, shift: .9, wave: 'square' },   // 這一關是誰在叫
  title: '火箭發射',
  subtitle: '發射鈕壞了，工程師先用一顆滷蛋代替。',
  steps: [['hold', '按住伸筷子'], ['up', '太抖就放開'], ['tap', '碰到點一下']],
  cue: c => c.state === 'ready' ? '' : c.holding ? c.data.shake > .55 ? c.tell ? 'up' : 'look' : '' : c.data.shake > .15 && c.p > .05 ? 'wait' : '',
  step: c => c.data.shake > .55 || (!c.holding && c.data.shake > .15) ? 1 : 0,
  during(c) {
    const s = c.data.shake;
    if (c.holding && !c.tell) return '看筷子抖多大，自己決定';
    if (c.holding) return s > .55 ? '太抖了，快放開！' : '按住伸過去，太抖就放開';
    return c.p > .05 ? s > .15 ? '等它穩下來……' : '穩了，再按住！' : '';
  },
  tip: '下面的長條是抖動，滿了就滑掉。抖太大就放開喘口氣，再繼續',
  live: { who: '筷子', place: '火箭發射中心', open: '火箭要飛了，手套不見，先用筷子',
    news: { idle: ['{s} 秒了，太空人在裡面吃起便當', '{s} 秒，有人在找備用滷蛋'], release: ['差 {c} 公分，滷汁滴在鍵盤上', '{c} 公分，太空人問可以先下來嗎'] }, once: ['滷蛋真的可以用，工程師自己也嚇到', '筷子一次都沒滑，他平常應該很會夾花生'] },
  tool: 'chopsticks',
  crowd: 'mission',
  at: 50,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, -10, 22],
  buttonArt: A => ({
    box: [-70, -80, 140, 160],
    svg: A.shaded('M0 -70 C42 -68 62 -14 58 20 C52 74 -52 74 -58 20 C-62 -14 -42 -68 0 -70Z', '#8a4a35', 18) + A.path('M-38 -20 C-36 -42 -26 -54 -12 -58 L-16 -48 C-26 -42 -30 -32 -30 -18Z', A.C.paper),
  }),
  props(A) {
    const C = A.C, key = (x, t, c) => A.box(x - 36, 98, 72, 50, C.ink, 5) + A.box(x - 36, 92, 72, 50, c, 5) + A.text(x, 125, 21, t, c === C.yellow ? C.ink : C.paper);
    const chart = (y, d) => A.box(112, y, 266, 74, C.night) + A.line(d, 6, C.yellow) + `<rect x="112" y="${y}" width="266" height="74" fill="none" stroke="${C.ink}" stroke-width="8"/>`;
    return A.back(A.box(-1000, -1000, 2000, 2000, C.teal) + Array.from({ length: 13 }, (_, i) => A.line(`M${-960 + i * 160} -1000 V60`, 5, C.sea)).join('') + A.line('M-1000 -350 H1000 M-1000 20 H1000', 5, C.sea) + A.box(-1000, 150, 2000, 900, C.sea) + A.box(-1000, 146, 2000, 10, C.ink))
      + '<div class="rk-window">' + A.put([0, 0, 200, 280], A.box(0, 0, 200, 280, C.ink) + Array.from({ length: 16 }, () => A.oval(A.rnd(8, 192), A.rnd(8, 200), 2.5, 2.5, C.paper)).join('') + A.oval(150, 56, 24, 24, C.yellow) + A.box(0, 232, 200, 60, C.wood) + A.box(36, 120, 14, 116, C.red) + A.line('M36 140 L50 160 L36 180 L50 200 L36 220', 4, C.paper))
      + '<div class="rk-rocket">' + A.icon('rocket') + '</div></div>'
      + A.back(`<rect x="-392" y="-292" width="200" height="280" fill="none" stroke="${C.ink}" stroke-width="16"/><rect x="-392" y="-292" width="200" height="280" fill="none" stroke="${C.paper}" stroke-width="5"/>`
        + chart(-170, 'M118 -110 L160 -118 L190 -140 L226 -124 L262 -156 L300 -120 L340 -134 L372 -150') + chart(-80, 'M118 -44 H200 L214 -72 L228 -18 L242 -44 H372')
        + A.shaded('M-344 70 H344 L380 1000 H-380Z', C.red, 260) + A.box(-356, 58, 712, 16, C.paper) + key(-286, '燃料', C.yellow) + key(-196, '氧氣', C.teal) + key(196, '導航', C.yellow) + key(286, '咖啡', C.ink)
        + A.oval(0, 128, 92, 13, C.ink) + A.shaded('M-142 36 H142 C132 104 74 128 0 128 C-74 128 -132 104 -142 36Z', C.paper, 60) + A.path('M-140 58 H140 L134 74 H-134Z', C.sea) + A.oval(0, 37, 142, 17, C.ink) + A.oval(0, 38, 130, 12, C.wood));
  },
  button: { label: '發射' },
  bonus: { label: '筷子沒有抖過頭', check: c => !(c.data.worst > .9) },
  creep: true,
  gauge: c => c.state === 'ready' ? 1 : c.data.shake, gaugeAll: true,   // 引導牌的長條改成抖動量：滿了就滑掉
  holdTime: 2.6,
  retractTime: 9,
  hint: '按住伸筷子，太抖就放開',
  cueLeft: true,   // 右邊是倒數
  chant: '發射！',
  lines: {
    early: ['筷子給我好了', '蛋還在等你'],
    angry: ['我要下班了', '燃料一秒很貴欸'],
    bored: ['咖啡都冷了', '預算要爆了', '我們在等什麼？', '（假裝很忙）', '誰把滷蛋裝上去的', '用筷子是誰的主意', '我午餐少一顆蛋'],
    hope: ['穩住…', '夾好…', '（全場屏息）'],
    sad: ['啊～～～', '欸——！', '蛋滑走了', '撿起來還能用嗎'],
    ready: ['發射！', '按！', '現在！'],
    cheer: ['發射成功！！', '飛了飛了！', '耶——！'],
  },
  init(c) { Object.assign(c.data, { shake: 0, roll: 0, dir: 1, warned: false }); },
  update(c, dt) {
    c.setBig(c.L.stretchCountdown(c.t, { prefix: 'T-', step: .9, rate: 3, max: 4 }));
    if (c.state === 'pressed') { c.off.x = c.off.r = 0; return; }
    const d = c.data;
    const working = c.holding && c.state === 'reaching';
    // 按住約 1.5 秒會抖到滑掉（滑過一次以後放寬到 1.8 秒），放開半秒左右就穩了
    d.shake = c.playing ? Math.max(0, Math.min(1, d.shake + (working ? dt / (c.hard ? 1.1 : c.fails ? 1.8 : 1.5) : -dt / .55))) : 0;
    d.worst = Math.max(d.worst || 0, d.shake);
    c.jitter = 1 + d.shake * d.shake * 20;
    if (d.shake > .6 && !d.warned) { d.warned = true; c.toolSay(c.pick(['抖抖抖…', '手好痠', '要滑了！'])); }
    if (d.shake < .3) d.warned = false;
    if (d.shake >= 1) {
      d.shake = 0; d.roll = 1; d.dir = -d.dir;
      c.report('slip', { mark: '蛋滑走了！' });
      c.nudge(-.3, null);
      c.fail();
      c.lock();
      c.toolSay('啊，滑掉了！');
      c.sfx.click();
      c.setHint('蛋滑走了！放開，再慢慢伸');
    }
    // 蛋在碗裡：抖的時候跟著晃，滑走時滾到碗邊再滾回來
    d.roll = Math.max(0, d.roll - dt / .9);
    const out = Math.sin(Math.PI * d.roll);
    c.off.x = (out * 9 * d.dir + Math.sin(c.t * 34) * d.shake * d.shake * 1.1) * c.vmin();
    c.off.r = out * 70 * d.dir + Math.sin(c.t * 27) * d.shake * 7;
  },
  endings: [
    ['pot', '發射成功！控制台滴到滷汁，現在換冷氣不能關。'],
    ['egg', '火箭升空了。太空人打開便當：「我的蛋呢？」'],
    ['rocket', '發射成功！那顆滷蛋後來還是有人把它吃了。'],
    ['bomb', '發射成功！方向歪歪的。先鼓掌再說。', '滷蛋滑掉以後，再發射', c => c.fails >= 1],
  ],
  onPress(c) {
    const r = c.$('.rk-rocket');
    if (r) r.classList.add('launch');
    c.sfx.launch();
    // 飛出窗外，從大家頭上飛過去
    const big = document.createElement('div');
    big.className = 'fx rk-big'; big.innerHTML = window.Art.icon('rocket');
    c.stage.appendChild(big);
    return { delay: 1900, html: c.ending().html };
  },
  css: `
[data-scene=rocket] #btnWrap{width:15vmin;height:17vmin;top:50%}
[data-scene=rocket] #btn .label{font-size:3.8vmin;margin-bottom:2.6vmin}
/* 放在旁邊，不要擋住筷子 */
[data-scene=rocket] #big:not(:empty){color:#f2b632;font-family:monospace;left:calc(50% + 30.6vmin);top:calc(50% - 29vmin);font-size:5vmin!important;white-space:nowrap;width:33.4vmin;padding:1vmin 0;background:#17323d;box-shadow:0 0 0 .5vmin #fff6e2}
.rk-window{position:absolute;left:-49vmin;top:-36.5vmin;width:25vmin;height:35vmin;overflow:hidden}
.rk-rocket{position:absolute;left:12.5vmin;bottom:5.4vmin;width:0;height:18vmin;transition:transform 1.4s ease-in}
.riso .rk-rocket img{width:18vmin;left:-6vmin;top:0}
.rk-big{position:absolute;left:50%;top:100%;margin-left:-22vmin;z-index:12;pointer-events:none;animation:rkbig 1.5s .45s cubic-bezier(.5,0,.8,.6) both}
.riso .rk-big .icon{width:44vmin;height:44vmin;margin:0}
@keyframes rkbig{0%{transform:none}100%{transform:translate(12vmin,calc(-100vh - 60vmin)) rotate(6deg)}}
.rk-rocket.launch{transform:translateY(-44vmin)}
`,
});
