// 鴿子廣場：一顆麵包形狀的按鈕，鴿子們在等。按鈕怕癢，手一靠近就扭來扭去。
PIN.register({
  id: 'pigeon',
  title: '鴿子廣場',
  subtitle: '廣場上的鴿子，都在等那顆麵包被按下去。',
  bg: 'linear-gradient(#f9e7bf 0%,#f3d79e 56%,#cdbca3 56%,#b8a68c 100%)',
  props: '<div class="pg-sun"></div><div class="pg-tiles"></div><div class="pg-bench"></div>',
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
.pg-tiles{position:absolute;left:0;right:0;top:56%;bottom:0;
  background:repeating-linear-gradient(90deg,transparent 0 8vmin,rgba(0,0,0,.06) 8vmin 8.4vmin),
             repeating-linear-gradient(0deg,transparent 0 6vmin,rgba(0,0,0,.06) 6vmin 6.4vmin)}
.pg-bench{position:absolute;left:50%;top:calc(46% + 7vmin);width:50vmin;height:5vmin;transform:translateX(-50%);
  background:#7b5232;border-radius:1vmin;box-shadow:0 1vmin 0 #5a3a22,-18vmin 8vmin 0 -1.6vmin #4a3020,18vmin 8vmin 0 -1.6vmin #4a3020}
`,
});
