// 微波爐：全世界的貓都在等那最後一秒。伸過去的是貓掌，伸到一半會停下來舔一舔。
PIN.register({
  id: 'microwave',
  title: '微波爐的最後一秒',
  subtitle: '全世界的貓，都在等這一秒。',
  bg: 'linear-gradient(#2b2433 0%,#3b3140 58%,#6b5641 58%,#54432f 100%)',
  props: '<div class="mw"><div class="mw-win"><div class="mw-food">❓</div></div><div class="mw-side"><div class="mw-disp">0:01</div></div></div>',
  button: { label: '開' },
  bonus: { label: '12 秒內打開', check: c => c.t < 12 },
  tool: { tip: '🐾', kind: 'paw' },
  voicePitch: 2.2,
  chant: '喵！',
  confetti: ['🐟', '✨', '🐾'],
  crowd: {
    hues: [28, 32, 36, 0], sat: 50, light: 52,
    faces: {
      idle: ['🐱', '😺'], bored: ['😾', '😿', '🐱'], hope: ['😺', '😸'],
      ready: ['😼', '🙀'], sad: ['😿', '😾'], cheer: ['😹', '😻', '😸'],
    },
  },
  lines: {
    bored: ['喵～', '（尾巴拍地板）', '喵嗚……', '那一秒怎麼這麼久', '（伸懶腰）', '喵？'],
    hope: ['喵？', '喵喵…', '（耳朵豎起來）'],
    sad: ['喵～～～～', '嗚喵！', '喵嗚……'],
    tired: ['喵～～～', '（翻白眼）', '嗚喵…'],
    ready: ['喵！', '喵喵喵！'],
    cheer: ['喵——！！', '喵喵喵喵！', '（呼嚕呼嚕）'],
  },
  init(c) {
    const d = c.data;
    d.stops = [.45].concat(Math.random() < .6 ? [.8] : []);
    d.next = 0; d.lick = 0;
  },
  update(c, dt) {
    const d = c.data;
    const disp = c.$('.mw-disp');
    if (disp) disp.style.opacity = c.state === 'pressed' ? 1 : (Math.floor(c.t * 2) % 2 ? 1 : .35);
    if (c.state === 'idle') d.next = 0;
    if (d.lick > 0) { d.lick -= dt; c.speed = 0; return; }
    if (c.state === 'reaching' && c.holding && d.next < d.stops.length && c.p >= d.stops[d.next]) {
      d.next++;
      d.lick = 1.2;
      c.speed = 0;
      c.toolSay(c.pick(['（舔舔）', '（理毛）', '（舔舔舔）']));
    }
  },
  onPress(c) {
    c.sfx.ding();
    const r = c.pick([
      { e: '🔘', t: '叮！裡面是一顆更小的按鈕。' },
      { e: '🐟', t: '叮！裡面是一條魚。全世界的貓都滿意了。' },
      { e: '🫙', t: '叮！裡面空空的。所有的貓一起轉頭看你。' },
    ]);
    const food = c.$('.mw-food');
    if (food) food.textContent = r.e;
    const disp = c.$('.mw-disp');
    if (disp) disp.textContent = '0:00';
    return { html: `<div class="big-emoji">${r.e}</div><b>${r.t}</b>` };
  },
  css: `
.mw{position:absolute;left:50%;top:44%;width:58vmin;height:34vmin;transform:translate(-50%,-50%);
  background:linear-gradient(#e9e4dc,#c9c2b6);border-radius:2.4vmin;box-shadow:0 1.4vmin 0 #8d8578;display:flex;padding:2.4vmin;gap:2.4vmin}
.mw-win{flex:1;border-radius:1.4vmin;background:radial-gradient(ellipse at 50% 60%,#ffd27a,#c07a2a 60%,#5b3a14);
  display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 .8vmin #3b2a1a}
.mw-food{font-size:11vmin;animation:mwspin 3s linear infinite}
@keyframes mwspin{to{transform:rotateY(360deg)}}
.mw-side{width:15vmin;position:relative}
.mw-disp{font:900 4.6vmin/1 monospace;color:#7dff9a;background:#0d1a10;border-radius:1vmin;padding:1vmin 0;text-align:center}
[data-scene=microwave] #btnWrap{left:calc(50% + 19.4vmin);top:calc(44% + 6vmin);width:11vmin;height:11vmin}
[data-scene=microwave] #btn{background:radial-gradient(circle at 40% 35%,#ffffff,#d4cdc1 60%,#9c9487);border-radius:50%;
  box-shadow:0 .7vmin 0 #6f685d,0 0 calc(1vmin + var(--glow)*6vmin) calc(var(--glow)*2vmin) rgba(255,220,120,.8)}
[data-scene=microwave] #btn .label{color:#4a4339;text-shadow:none;font-size:2.6vmin;margin-bottom:6%}
[data-scene=microwave] .eye{top:40%;width:4.4vmin;height:4.4vmin;margin:-2.2vmin 0 0 -2.2vmin}
[data-scene=microwave] .pupil{width:2vmin;height:2vmin;margin:-1vmin}
#arm.tool-paw .sleeve{background:repeating-linear-gradient(0deg,#e9973f 0 14px,#c9762a 14px 22px);border-radius:0 0 40% 40%;box-shadow:none}
`,
});
