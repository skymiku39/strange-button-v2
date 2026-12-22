// 鴿子廣場：一顆麵包形狀的按鈕，鴿子們在等。按鈕怕癢，手一靠近就扭來扭去。
PIN.register({
  id: 'pigeon',
  color: '#dca55c',
  music: { bpm: 132, root: 196, bass: [0, null, null, null, null, null, -5, null, null, null, null, null], lead: [null, null, 7, null, 4, null, null, null, 5, null, 2, null, 12, null, 11, null, 9, null, 7, null, null, null, null, null], wave: 'square' },
  title: '鴿子廣場',
  subtitle: '廣場上的鴿子，都在等那顆麵包被按下去。',
  live: { who: '手', place: '鴿子廣場' },
  bg: 'linear-gradient(#f9e7bf 0%,#f3d79e 56%,#cdbca3 56%,#b8a68c 100%)',
  props: '<div class="pg-sun"></div><div class="pg-town"></div><div class="pg-tree"></div><div class="pg-tree r"></div><div class="pg-fountain"></div><div class="pg-tiles"></div><div class="pg-bench"></div>',
  voicePitch: 1.7,
  aim: true,
  bonus: { label: '耐心還剩七成以上', check: c => c.patience >= 70 },
  chant: '咕！',
  confetti: ['🪶', '🍞', '✨'],
  crowd: {
    body: false,
    faces: {
      idle: ['🐦', '🕊️'], bored: ['🐦', '🕊️'], hope: ['🐦', '🕊️'],
      ready: ['🐦', '🕊️'], sad: ['🐦', '🕊️'], cheer: ['🕊️', '🐦'],
    },
  },
  lines: {
    bored: ['咕…', '咕咕？', '（啄地板）', '咕～～', '咕咕咕……', '（歪頭）'],
    hope: ['咕？', '咕咕！', '（伸長脖子）'],
    sad: ['咕～～～', '咕咕！？', '咕……'],
    tired: ['咕～～～', '（拍翅膀）'],
    ready: ['咕！', '咕咕咕！'],
    cheer: ['咕咕咕咕！！', '（狂拍翅膀）'],
  },
  init(c) { c.data.gig = 0; },
  update(c, dt) {
    const d = c.data;
    if (c.p > .55 && c.state !== 'pressed') {
      const k = (c.p - .55) / .45;
      c.off.r = Math.sin(c.t * 28) * 9 * k;
      c.off.x = Math.sin(c.t * 11) * 1.5 * c.vmin() * k;
      d.gig -= dt;
      if (d.gig <= 0) {
        d.gig = 1.6;
        c.btnSay(c.pick(['嘻嘻嘻', '好癢！', '哈哈哈不要']));
        c.sfx.giggle();
      }
    } else {
      c.off.r *= .8; c.off.x *= .8;
    }
  },
  onPress(c) {
    c.sfx.flap();
    const text = c.pick([
      '麵包按鈕被按扁了。鴿子們滿意地離開，留下了……你知道的。',
      '所有鴿子同時起飛，在天空排成一顆按鈕的形狀。',
      '鴿子們向你鞠躬，然後把按鈕抬走了。',
    ]);
    return { html: `<div class="big-emoji">🕊️</div><b>${text}</b>` };
  },
  css: `
[data-scene=pigeon] #btnWrap{width:22vmin;height:15vmin;top:46%}
[data-scene=pigeon] #btn{background:radial-gradient(ellipse at 50% 30%,#fbe2ad,#dca55c 60%,#a8692b);
  border-radius:48% 48% 34% 34% / 62% 62% 38% 38%;
  box-shadow:0 1vmin 0 #7a4a1c,0 0 calc(1vmin + var(--glow)*7vmin) calc(var(--glow)*2vmin) rgba(255,220,140,.8)}
[data-scene=pigeon] .eye{top:44%}
.pg-sun{position:absolute;right:10%;top:10%;width:16vmin;height:16vmin;border-radius:50%;background:#fff3c4;box-shadow:0 0 6vmin #ffe9a0}
.pg-town{position:absolute;left:0;right:0;top:32%;height:24%;background:#dfb98a;
  clip-path:polygon(0 40%,8% 40%,12% 15%,16% 40%,27% 40%,27% 62%,41% 62%,41% 50%,58% 50%,58% 66%,68% 66%,68% 32%,74% 32%,77% 0,80% 32%,88% 32%,88% 52%,100% 52%,100% 100%,0 100%)}
.pg-tree{position:absolute;left:9%;top:calc(56% - 24vmin);width:18vmin;height:16vmin;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a9bf6a,#7c9a48)}
.pg-tree::after{content:"";position:absolute;left:46%;top:94%;width:2vmin;height:10vmin;background:#7b5232}
.pg-tree.r{left:auto;right:9%;transform:scale(.85);transform-origin:50% 160%}
.pg-fountain{position:absolute;right:calc(50% - 48vmin);top:calc(56% - 4vmin);width:20vmin;height:5vmin;border-radius:0 0 5vmin 5vmin;background:linear-gradient(#8fd0e6 30%,#bfb29c 30%)}
.pg-fountain::before{content:"";position:absolute;left:50%;bottom:100%;width:9vmin;height:9vmin;transform:translateX(-50%);border:.8vmin solid #c8ecf7;border-bottom:0;border-radius:50% 50% 0 0;box-shadow:inset 0 0 0 1.6vmin rgba(200,236,247,.35)}
@media (max-aspect-ratio:3/4){.pg-tree{display:none}}
.pg-tiles{position:absolute;left:0;right:0;top:56%;bottom:0;
  background:repeating-linear-gradient(90deg,transparent 0 8vmin,rgba(0,0,0,.06) 8vmin 8.4vmin),
             repeating-linear-gradient(0deg,transparent 0 6vmin,rgba(0,0,0,.06) 6vmin 6.4vmin)}
.pg-bench{position:absolute;left:50%;top:calc(46% + 7vmin);width:50vmin;height:5vmin;transform:translateX(-50%);
  background:#7b5232;border-radius:1vmin;box-shadow:0 1vmin 0 #5a3a22,-18vmin 8vmin 0 -1.6vmin #4a3020,18vmin 8vmin 0 -1.6vmin #4a3020}
`,
});
