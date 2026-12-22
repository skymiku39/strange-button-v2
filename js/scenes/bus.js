// 公車下車鈴：按鈕睡著了。一二三木頭人：它閉眼時才能伸手，睜眼時手還在動就會被抓到。
// 這一關放開不算失手，手會停在半空慢慢往回縮（creep）。
PIN.register({
  id: 'bus',
  color: '#f1a832',
  music: { bpm: 100, root: 174.6, bass: [0, null, null, null, null, null, -5, null, null, null, null, null], lead: [12, null, 7, null, 9, null, 7, null, 4, null, null, null], amb: [160, .45] },
  title: '公車下車鈴',
  subtitle: '全車的人都要下車。可是鈴睡著了。',
  tip: '它睜開眼睛時，放開不要動；閉上眼睛再繼續伸',
  live: { who: '手', place: '一輛停不下來的公車' },
  bg: 'linear-gradient(#e8e2d0 0 12%,#cfd8d6 12% 62%,#7c8c8a 62%,#5e6b6a 100%)',
  props: `<div class="bs-win"><i></i></div><div class="bs-win r"><i></i></div><div class="bs-rail"></div><div class="bs-straps">${'<i></i>'.repeat(6)}</div><div class="bs-seats"></div>
    <div class="bs-pole a"><b>下車</b></div><div class="bs-pole"></div><div class="bs-pole c"><b>下車</b></div>`,
  button: { label: '下車' },
  creep: true,
  holdTime: 3,
  retractTime: 9,
  hint: '長按伸手，它睜眼就放開',
  bonus: { label: '15 秒內按到', check: c => c.t < 15 },
  chant: '（小聲）按！',
  lines: {
    bored: ['我坐過站了', '這是第幾站了', '司機都不停的嗎', '（抱緊包包）', '我家在後面…'],
    hope: ['噓——', '小聲一點', '（踮腳尖）', '慢慢來…'],
    sad: ['啊～～～', '吵醒它了！', '你太大聲了', '又過一站了'],
    tired: ['啊～～～', '都碰到了欸'],
    ready: ['（小聲）按！', '（小聲）快！'],
    cheer: ['叮咚——！！', '終於可以下車了！', '借過借過！'],
  },
  init(c) {
    Object.assign(c.data, { mode: 'sleep', left: 2.4, caught: false, z: .6 });
    c.$('.eye').classList.add('closed');
  },
  update(c, dt) {
    const d = c.data;
    if (c.state === 'pressed' || !c.playing) return;
    const eye = c.$('.eye');
    d.left -= dt;
    if (d.mode === 'sleep') {
      c.off.s = 1 + Math.sin(c.t * 2.2) * .03;   // 睡著時的呼吸
      if ((d.z -= dt) <= 0) { d.z = 1.3; c.btnSay(c.pick(['Zzz…', '呼嚕…', '呼——'])); }
      if (d.left <= 0) { d.mode = 'stir'; d.left = .7; c.btnSay('嗯……？'); }
    } else if (d.mode === 'stir') {
      c.off.r = Math.sin(c.t * 40) * 4;          // 醒來前會抖一下，這是放開的提示
      if (d.left <= 0) { d.mode = 'awake'; d.left = c.rnd(1.1, 1.6); d.caught = false; c.off.r = 0; eye.classList.remove('closed'); }
    } else {
      if (c.holding && c.state === 'reaching' && !d.caught && d.left < .95) {
        d.caught = true;
        c.btnSay(c.pick(['誰！？', '我看到你了', '你在幹嘛？']));
        c.report('caught');
        c.nudge(-.3, null);
        c.fail();
        c.lock();
        c.setHint('被抓到了！它閉上眼睛再伸手');
      }
      if (d.left <= 0) { d.mode = 'sleep'; d.left = c.rnd(1.7, 2.8); d.z = .3; eye.classList.add('closed'); }
    }
  },
  onPress(c) {
    c.sfx.ding();
    const text = c.pick([
      '叮咚。它閉著眼睛說：「下一站，我家。」',
      '叮咚。公車停了，全車的人都下車了，只有它繼續睡。',
      '叮咚。它翻了個身，公車跟著轉了一個彎。',
    ]);
    return { html: `<div class="big-emoji">🚌</div><b>${text}</b>` };
  },
  css: `
[data-scene=bus] #btnWrap{width:18vmin;height:18vmin;top:47%}
[data-scene=bus] #btn{background:radial-gradient(circle at 38% 30%,#ff9c8c,#d8322c 55%,#8a1512);border-radius:50%;
  box-shadow:0 0 0 1.4vmin #f1c232,0 1.6vmin 0 1.2vmin #a67d10,0 0 calc(2vmin + var(--glow)*7vmin) calc(1.4vmin + var(--glow)*2vmin) rgba(255,210,90,.7)}
[data-scene=bus] #btn::before{content:"";position:absolute;left:46%;top:-7vmin;width:11vmin;height:9vmin;background:#5b7fc7;clip-path:polygon(0 100%,30% 25%,100% 0,72% 100%)}
[data-scene=bus] .eye{top:44%}
.bs-rail{position:absolute;left:0;right:0;top:11%;height:1.6vmin;background:#f1c232;box-shadow:0 .4vmin 0 #a67d10}
.bs-straps{position:absolute;left:18%;right:18%;top:12%;display:flex;justify-content:space-between}
.bs-straps i{width:4.6vmin;height:4.6vmin;margin-top:4vmin;border:.9vmin solid #f4efe6;border-radius:50%;position:relative;transform-origin:50% -4vmin;animation:bssway 1.7s ease-in-out infinite alternate}
.bs-straps i::before{content:"";position:absolute;left:50%;bottom:100%;width:.9vmin;height:4.4vmin;margin-left:-.45vmin;background:#4a5554}
@keyframes bssway{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
.bs-seats{position:absolute;left:0;right:0;top:62%;height:17%;background:repeating-linear-gradient(90deg,#2f6f8f 0 15vmin,#24566f 15vmin 16vmin,transparent 16vmin 19vmin);opacity:.9}
.bs-win{position:absolute;left:3%;top:20%;width:40%;height:30%;border-radius:2vmin;overflow:hidden;background:linear-gradient(#a8d8f0 60%,#8fb86a 60%);box-shadow:0 0 0 1.2vmin #5e6b6a}
.bs-win.r{left:57%}
.bs-win i{position:absolute;inset:0;width:200%;background:repeating-linear-gradient(90deg,transparent 0 14vmin,#6b8f57 14vmin 19vmin,transparent 19vmin 30vmin);
  clip-path:inset(35% 0 25% 0);animation:bsgo 1.6s linear infinite}
@keyframes bsgo{to{transform:translateX(-30vmin)}}
.bs-pole{position:absolute;left:50%;top:11%;bottom:0;width:2.4vmin;transform:translateX(-50%);background:linear-gradient(90deg,#f7d35c,#c7961a)}
.bs-pole.a{left:14%}.bs-pole.c{left:86%}
.bs-pole b{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:9vmin;height:9vmin;border-radius:50%;background:#d8322c;color:#fff;
  font-size:2.4vmin;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 .8vmin #f1c232}
`,
});
