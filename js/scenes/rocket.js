// 火箭發射：要用筷子去按。筷子會抖，偶爾還會滑掉。
PIN.register({
  id: 'rocket',
  title: '火箭發射',
  subtitle: '全人類的希望，交給一雙筷子。',
  bg: 'linear-gradient(#0d1e19 0%,#14302a 62%,#0a1512 62%,#08100e 100%)',
  props: '<div class="rk-window"><div class="rk-rocket">🚀</div></div><div class="rk-screens"><i></i><i></i><i></i></div><div class="rk-console"></div>',
  button: { label: '發射' },
  bonus: { label: '筷子滑掉不超過一次', check: c => c.data.slips <= 1 },
  tool: { tip: '🥢', kind: 'chopsticks' },
  holdTime: 2.6,
  chant: '發射！',
  crowd: {
    hues: [180, 190, 200], sat: 5, light: 88,
    faces: {
      idle: ['🙂', '😐', '🤓', '👽'], bored: ['😩', '🥱', '😒', '👽'], hope: ['😮', '👀', '🤓', '👽'],
      ready: ['🤩', '😤', '👽'], sad: ['😫', '😭', '👽'], cheer: ['🥳', '🤯', '👽'],
    },
  },
  lines: {
    bored: ['咖啡都冷了', '預算要爆了', '我們在等什麼？', '（假裝很忙）', 'T 減多少了', '用筷子是誰的主意'],
    hope: ['穩住…', '夾好…', '（全場屏息）'],
    sad: ['啊～～～', '欸——！', '又滑掉了', '重來…'],
    ready: ['發射！', '按！', '現在！'],
    cheer: ['發射成功！！', '人類的一大步！', '耶——！'],
  },
  init(c) { c.data.slipCd = 1.5; c.data.slips = 0; },
  update(c, dt) {
    c.setBig(c.L.stretchCountdown(c.t, { prefix: 'T-', step: .9, rate: 3 }));
    if (c.state === 'pressed') return;
    c.jitter = 4 + c.p * 9;
    const d = c.data;
    d.slipCd -= dt;
    const risky = (c.state === 'reaching' && c.holding && c.p > .45) || c.state === 'ready';
    if (risky && d.slipCd <= 0 && Math.random() < dt * .5) {
      d.slipCd = 1.4;
      d.slips++;
      c.nudge(-.3);
      c.toolSay(c.pick(['滑掉了！', '夾不住！', '啊筷子…']));
      c.sfx.click();
      c.chorus('sad', 3);
    }
  },
  onPress(c) {
    const r = c.$('.rk-rocket');
    if (r) r.classList.add('launch');
    const text = c.pick([
      '發射成功！目的地：隔壁鄰居家。',
      '火箭飛走了，發射台還留在原地發抖。',
      '火箭沒動。是地球被推開了一公尺。',
    ]);
    return { delay: 1300, html: `<div class="big-emoji">🚀</div><b>${text}</b>` };
  },
  css: `
[data-scene=rocket] #btnWrap{width:19vmin;height:15vmin;top:50%}
[data-scene=rocket] #btn{background:radial-gradient(circle at 40% 30%,#ff8a80,#e01e1e 55%,#7d0707);border-radius:50% 50% 12% 12% / 70% 70% 12% 12%;
  box-shadow:0 1.2vmin 0 #4a0505,0 0 calc(2vmin + var(--glow)*9vmin) calc(var(--glow)*3vmin) rgba(255,60,60,.7)}
[data-scene=rocket] .eye{top:40%}
[data-scene=rocket] #big{color:#7dffb0;font-family:monospace}
#arm.tool-chopsticks .tip{transform:translateX(-50%) rotate(-45deg)}
#arm.tool-chopsticks .sleeve{background:#eef2f3;box-shadow:inset 0 -10px 0 #c9d1d4}
.rk-window{position:absolute;left:6%;top:12%;width:22vmin;height:34vmin;border-radius:2vmin;overflow:hidden;
  background:linear-gradient(#1b3b6b,#4a7fb5);box-shadow:0 0 0 1.2vmin #2a3d38}
.rk-rocket{position:absolute;left:50%;bottom:2vmin;font-size:12vmin;transform:translateX(-50%) rotate(-45deg);transition:transform 1.4s ease-in}
.rk-rocket.launch{transform:translate(-50%,-60vmin) rotate(-45deg)}
.rk-screens{position:absolute;right:6%;top:14%;display:flex;flex-direction:column;gap:2vmin}
.rk-screens i{display:block;width:20vmin;height:9vmin;border-radius:1vmin;background:repeating-linear-gradient(0deg,#0b2a1f 0 3px,#0f3a2a 3px 6px);
  box-shadow:0 0 0 .6vmin #253a33,inset 0 0 2vmin rgba(125,255,176,.35)}
.rk-console{position:absolute;left:50%;top:calc(50% + 5vmin);width:46vmin;height:12vmin;transform:translateX(-50%);
  background:linear-gradient(#3a4a45,#222d2a);border-radius:2vmin 2vmin 0 0}
`,
});
