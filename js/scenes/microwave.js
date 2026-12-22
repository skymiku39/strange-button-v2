// 微波爐：全世界的貓都在等那最後一秒。伸過去的是貓掌，伸到一半會停下來舔一舔。
// 「開」是一隻老鼠：貓掌靠近就躲進洞裡，要按住守在洞口等它出來；碰到之後也只有一下下可以按。
PIN.register({
  id: 'microwave',
  color: '#918a9b',
  music: { bpm: 104, root: 196, bass: [0, null, null, 0, null, null, -2, null, -4, null, null, -4, null, -5, null, null], lead: [null, null, 12, null, 11, null, 12, null, null, null, 8, null, 7, null, 6, null], amb: [130, .3] },
  title: '微波爐的最後一秒',
  subtitle: '全世界的貓都在等。可是「開」是一隻老鼠。',
  tip: '它躲進洞裡時不要放開，守著；它一出來就快按',
  readyLimit: 9,   // 等太久會先躲回去，不會用到
  live: { who: '貓掌', place: '一台微波爐' },
  bg: 'linear-gradient(#2b2433 0%,#3b3140 58%,#6b5641 58%,#54432f 100%)',
  props: '<div class="mw-tile"></div><div class="mw-shelf"><i>🐟</i><i>🥫</i><i>🫖</i><i>🪴</i></div><div class="mw"><div class="mw-win"><div class="mw-food">❓</div></div><div class="mw-side"><div class="mw-disp">0:01</div><div class="mw-keys"><b>解凍</b><b>加熱</b><b>爆米花</b><i class="mw-hole"></i></div></div></div>',
  button: { label: '開' },
  bonus: { label: '12 秒內抓到它', check: c => c.t < 12 },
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
      if (c.state === 'ready' && c.readyT > 1.8) {
        hide(c.rnd(1.2, 1.8));
        c.btnSay('吱！！');
        c.report('hide');
        c.nudge(-.25, null);
        c.chorus('sad', 4);
        c.setHint(c.holding ? '又躲回去了……按住守著' : '又躲回去了！再長按一次');
      }
    }
    const peeking = d.mode === 'hide' && d.peek < 0 && d.peek > -.4;
    const want = d.mode === 'hide' ? (peeking ? .45 : .12) : 1;
    d.size += (want - d.size) * Math.min(1, dt * 14);
    c.off.s = d.size;
    c.off.r = d.mode !== 'hide' && c.p > .3 ? Math.sin(c.t * 45) * 3 : 0;   // 怕到發抖
  },
  onPress(c) {
    c.sfx.ding();
    const r = c.pick([
      { e: '🔘', t: '叮！裡面是一顆更小的按鈕，也有老鼠耳朵。' },
      { e: '🧀', t: '叮！裡面是一塊起司。原來它在幫自己熱宵夜。' },
      { e: '🫙', t: '叮！裡面空空的。它已經先吃完了。所有的貓一起轉頭看它。' },
    ]);
    const food = c.$('.mw-food');
    if (food) food.textContent = r.e;
    const disp = c.$('.mw-disp');
    if (disp) disp.textContent = '0:00';
    return { html: `<div class="big-emoji">${r.e}</div><b>${r.t}</b>` };
  },
  css: `
.mw-tile{position:absolute;left:0;right:0;top:0;height:58%;background:repeating-linear-gradient(90deg,transparent 0 11vmin,rgba(255,255,255,.05) 11vmin 11.5vmin),repeating-linear-gradient(0deg,transparent 0 11vmin,rgba(255,255,255,.05) 11vmin 11.5vmin)}
.mw-shelf{position:absolute;left:calc(50% - 34vmin);top:12%;width:34vmin;display:flex;justify-content:space-around;font-size:7vmin;line-height:1.05;border-bottom:1.4vmin solid #7a5a3c}
.mw-shelf i{font-style:normal}
.mw{position:absolute;left:50%;top:44%;width:70vmin;height:38vmin;transform:translate(-50%,-50%);
  background:linear-gradient(#e9e4dc,#c9c2b6);border-radius:2.4vmin;box-shadow:0 1.4vmin 0 #8d8578;display:flex;padding:2.4vmin;gap:2.4vmin}
.mw-win{flex:1;border-radius:1.4vmin;background:radial-gradient(ellipse at 50% 60%,#ffd27a,#c07a2a 60%,#5b3a14);
  display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 .8vmin #3b2a1a}
.mw-food{font-size:11vmin;animation:mwspin 3s linear infinite}
@keyframes mwspin{to{transform:rotateY(360deg)}}
.mw-side{width:25vmin;position:relative}
.mw-keys{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:1fr 1fr;gap:1.4vmin;justify-items:center}
.mw-keys b,.mw-hole{width:11vmin;height:11vmin;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2.4vmin}
.mw-keys b{background:radial-gradient(circle at 40% 35%,#fff,#d4cdc1 60%,#9c9487);box-shadow:0 .7vmin 0 #6f685d;color:#4a4339}
.mw-hole{background:radial-gradient(circle at 50% 40%,#0c0805 55%,#3b2a1a)}
.mw-disp{font:900 4.6vmin/1 monospace;color:#7dff9a;background:#0d1a10;border-radius:1vmin;padding:1vmin 0;text-align:center}
[data-scene=microwave] #btnWrap{left:calc(50% + 26.3vmin);top:calc(44% + 11.1vmin);width:11vmin;height:11vmin}
[data-scene=microwave] #btn{background:radial-gradient(circle at 40% 35%,#c9c4cf,#918a9b 60%,#625b6d);border-radius:50%;
  box-shadow:0 .7vmin 0 #453f4e,0 0 calc(1vmin + var(--glow)*6vmin) calc(var(--glow)*2vmin) rgba(255,220,120,.8)}
[data-scene=microwave] #btn::before{content:"";position:absolute;left:-1.4vmin;top:-2.4vmin;width:5.4vmin;height:5.4vmin;border-radius:50%;background:radial-gradient(circle,#f3b6c0 45%,#918a9b 50%);
  box-shadow:8.4vmin 0 0 -.1vmin #918a9b}
[data-scene=microwave] #btn::after{content:"";position:absolute;left:92%;top:62%;width:7vmin;height:5vmin;border:.8vmin solid transparent;border-bottom-color:#e39aa8;border-radius:50%}
[data-scene=microwave] #btn .label{color:#fff;text-shadow:none;font-size:2.6vmin;margin-bottom:6%}
[data-scene=microwave] .eye{top:40%;width:4.4vmin;height:4.4vmin;margin:-2.2vmin 0 0 -2.2vmin}
[data-scene=microwave] .pupil{width:2vmin;height:2vmin;margin:-1vmin}
#arm.tool-paw .sleeve{background:repeating-linear-gradient(0deg,#e9973f 0 14px,#c9762a 14px 22px);border-radius:0 0 40% 40%;box-shadow:none}
`,
});
