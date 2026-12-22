// 火箭發射：發射鈕是一顆滷蛋，要用筷子去按。按住越久筷子抖得越厲害，抖過頭蛋就滑走。
// 放開可以喘口氣（creep：手停在半空慢慢縮），所以要一段一段伸。
PIN.register({
  id: 'rocket',
  color: '#9a5826',
  music: { bpm: 126, root: 146.8, bass: [0, null, 0, 0, null, 0, null, 0, -4, null, -4, -4, null, -2, null, -2], lead: [12, 15, 19, 15, 12, 15, 19, 15, 8, 12, 15, 12, 10, 14, 17, 14], hat: true, amb: [90, .4] },
  title: '火箭發射',
  subtitle: '全人類的希望，是一顆滷蛋。',
  tip: '一直按住筷子會越來越抖。抖太大就放開喘口氣，再繼續',
  live: { who: '筷子', place: '火箭發射中心' },
  bg: 'linear-gradient(#0d1e19 0%,#14302a 62%,#0a1512 62%,#08100e 100%)',
  props: '<div class="rk-window"><div class="rk-rocket">🚀</div></div><div class="rk-screens"><i></i><i></i><i></i></div><div class="rk-console"><b style="--k:#d9a13b">燃料</b><b style="--k:#4c9fd8">氧氣</b><b style="--k:#5fae62">導航</b><b style="--k:#b06fc4">咖啡</b></div><div class="rk-bowl"></div>',
  button: { label: '發射' },
  bonus: { label: '12 秒內發射', check: c => c.t < 12 },
  tool: { tip: '🥢', kind: 'chopsticks' },
  creep: true,
  holdTime: 2.6,
  retractTime: 9,
  hint: '長按伸筷子，太抖就放開',
  chant: '發射！',
  crowd: {
    hues: [180, 190, 200], sat: 5, light: 88,
    faces: {
      idle: ['🙂', '😐', '🤓', '👽'], bored: ['😩', '🥱', '😒', '👽'], hope: ['😮', '👀', '🤓', '👽'],
      ready: ['🤩', '😤', '👽'], sad: ['😫', '😭', '👽'], cheer: ['🥳', '🤯', '👽'],
    },
  },
  lines: {
    bored: ['咖啡都冷了', '預算要爆了', '我們在等什麼？', '（假裝很忙）', '誰把滷蛋裝上去的', '用筷子是誰的主意', '我午餐少一顆蛋'],
    hope: ['穩住…', '夾好…', '（全場屏息）'],
    sad: ['啊～～～', '欸——！', '蛋滑走了', '撿起來還能用嗎'],
    ready: ['發射！', '按！', '現在！'],
    cheer: ['發射成功！！', '人類的一大步！', '耶——！'],
  },
  init(c) { Object.assign(c.data, { shake: 0, roll: 0, dir: 1, warned: false }); },
  update(c, dt) {
    c.setBig(c.L.stretchCountdown(c.t, { prefix: 'T-', step: .9, rate: 3, max: 4 }));
    if (c.state === 'pressed') { c.off.x = c.off.r = 0; return; }
    const d = c.data;
    const working = c.holding && c.state === 'reaching';
    // 按住約 1.4 秒會抖到滑掉，放開半秒左右就穩了
    d.shake = c.playing ? Math.max(0, Math.min(1, d.shake + (working ? dt / 1.4 : -dt / .55))) : 0;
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
  onPress(c) {
    const r = c.$('.rk-rocket');
    if (r) r.classList.add('launch');
    c.sfx.launch();
    const text = c.pick([
      '發射成功！全世界都聞到滷汁的味道。',
      '火箭升空了。太空人打開便當，發現少了一顆蛋。',
      '發射成功！滷蛋說：「其實我只是午餐。」',
    ]);
    return { delay: 1300, html: `<div class="big-emoji">🚀</div><b>${text}</b>` };
  },
  css: `
[data-scene=rocket] #btnWrap{width:15vmin;height:17vmin;top:50%}
[data-scene=rocket] #btn{background:radial-gradient(ellipse 22% 14% at 30% 20%,#fff3dc 40%,transparent 100%),radial-gradient(circle at 42% 32%,#d99a5b,#9a5826 55%,#5a2e10);border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;
  box-shadow:0 0 calc(1vmin + var(--glow)*8vmin) calc(var(--glow)*2.4vmin) rgba(255,180,90,.7)}
[data-scene=rocket] #btn .label{font-size:3.4vmin;margin-bottom:24%}
[data-scene=rocket] .eye{top:42%;width:6vmin;height:6vmin;margin:-3vmin 0 0 -3vmin}
.rk-bowl{position:absolute;left:50%;top:calc(50% + 4.6vmin);width:34vmin;height:9vmin;transform:translateX(-50%);border-radius:1vmin 1vmin 9vmin 9vmin;
  background:linear-gradient(#5a2e10 0 1.2vmin,#f4f1ea 1.2vmin 2.6vmin,#3f6fb5 2.6vmin 3.6vmin,#f4f1ea 3.6vmin,#cfcabd)}
.rk-console b{width:9vmin;height:6vmin;border-radius:1vmin;background:var(--k);box-shadow:0 .7vmin 0 rgba(0,0,0,.45);color:#fff;font-size:2.4vmin;display:flex;align-items:center;justify-content:center}
.rk-console b:nth-child(2){margin-right:auto}
/* 放在旁邊，不要擋住筷子 */
[data-scene=rocket] #big:not(:empty){color:#7dffb0;font-family:monospace;left:calc(50% - 26vmin);font-size:6.4vmin!important;white-space:nowrap;width:max-content;padding:0 4vmin;border-radius:2vmin;background:#071410;box-shadow:0 0 0 .5vmin #2f7a56}
#arm.tool-chopsticks .tip{transform:translateX(-50%) rotate(-45deg)}
#arm.tool-chopsticks .sleeve{background:#eef2f3;box-shadow:inset 0 -10px 0 #c9d1d4}
.rk-window{position:absolute;left:6%;top:12%;width:22vmin;height:34vmin;border-radius:2vmin;overflow:hidden;
  background:radial-gradient(1px 1px at 30% 20%,#fff 60%,transparent),radial-gradient(1.5px 1.5px at 70% 12%,#fff 60%,transparent),radial-gradient(1px 1px at 82% 38%,#fff 60%,transparent),linear-gradient(#10264d,#4a7fb5 84%,#5f6d5c 84%);box-shadow:0 0 0 1.2vmin #2a3d38}
.rk-rocket{position:absolute;left:50%;bottom:2vmin;font-size:12vmin;transform:translateX(-50%) rotate(-45deg);transition:transform 1.4s ease-in}
.rk-rocket.launch{transform:translate(-50%,-60vmin) rotate(-45deg)}
.rk-screens{position:absolute;right:6%;top:14%;display:flex;flex-direction:column;gap:2vmin}
.rk-screens i{display:block;width:20vmin;height:9vmin;border-radius:1vmin;background:repeating-linear-gradient(0deg,#0b2a1f 0 3px,#0f3a2a 3px 6px);
  box-shadow:0 0 0 .6vmin #253a33,inset 0 0 2vmin rgba(125,255,176,.35)}
.rk-screens i{position:relative;overflow:hidden}
.rk-screens i::after{content:"";position:absolute;inset:0;width:200%;background:linear-gradient(115deg,transparent 46%,#7dffb0 47% 50%,transparent 51%) 0 0/10vmin 100%;opacity:.7;animation:rkscan 2s linear infinite}
.rk-screens i:nth-child(2)::after{animation-duration:3.1s}
@keyframes rkscan{to{transform:translateX(-10vmin)}}
.rk-console{position:absolute;left:50%;top:calc(50% + 7vmin);width:86vmin;height:15vmin;transform:translateX(-50%);box-sizing:border-box;padding:0 3vmin;display:flex;align-items:center;gap:2vmin;
  background:linear-gradient(#3a4a45,#222d2a);border-radius:2vmin 2vmin 0 0}
`,
});
