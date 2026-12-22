// 電梯關門：手快碰到時，「關」按鈕會跳到旁邊。遠處一直有人邊跑邊喊等一下。
PIN.register({
  id: 'elevator',
  color: '#9aa4ae',
  music: { bpm: 92, root: 196, bass: [0, null, null, 7, null, null, 4, null, 2, null, null, 9, null, null, 5, null], lead: [16, null, 14, null, 12, null, 11, null, 9, null, 12, null, 11, null, 7, null], hat: true },
  title: '電梯關門',
  subtitle: '電梯裡的人都在等你按「關」。',
  live: { who: '手', place: '七樓電梯' },
  bg: 'linear-gradient(90deg,#7d838b,#c3c8ce 18%,#a9aeb4 50%,#c3c8ce 82%,#7d838b)',
  props: `<div class="el-door l"></div><div class="el-door r"></div><div class="el-runner">🏃</div>
    <div class="el-floor">▲ 7F</div><div class="el-note">請勿逗弄<br>按鈕</div><div class="el-rail"></div>
    <div class="el-panel"><div class="el-grid"><i>◀▶</i><i>🔔</i><i>3</i><i>5</i><i>B1</i><i>12</i></div></div>`,
  button: { label: '▶◀' },
  aim: true,
  bonus: { label: '20 秒內關門', check: c => c.t < 20 },
  chant: '關！',
  crowd: { hues: [210, 220, 0, 30], sat: 15, light: 40 },
  lines: {
    bored: ['快關門啦', '我要遲到了', '為什麼不關…', '（瘋狂看手錶）', '按那個啦', '好擠…'],
    hope: ['對對對', '那顆！', '關——'],
    sad: ['啊～～～', '欸——！', '它跑掉了啦', '你在幹嘛'],
    ready: ['關！', '快關！', '現在！'],
    cheer: ['終於！！', '關了！', '呼——'],
  },
  init(c) {
    const d = c.data;
    d.tx = 0; d.ty = 0; d.dodges = 0; d.maxD = 2 + (Math.random() < .5 ? 1 : 0); d.cool = 0; d.runT = c.rnd(3, 5);
  },
  update(c, dt) {
    const d = c.data;
    d.cool -= dt;
    const near = (c.state === 'reaching' && c.holding && c.onTarget && c.p > .7) || (c.state === 'ready' && c.readyT > .5);
    if (near && d.cool <= 0 && d.dodges < d.maxD) {
      d.dodges++; d.cool = 1;
      const v = c.vmin();
      let nx;
      do { nx = c.pick([-1, 1]) * c.rnd(9, 17) * v; } while (Math.abs(nx - d.tx) < 6 * v);
      d.tx = nx; d.ty = c.rnd(-4, 6) * v;
      c.btnSay(c.pick(['嘿！', '不要～', '這邊啦', '抓不到～']));
      c.sfx.boing();
      c.report('dodge');
    }
    c.off.x += (d.tx - c.off.x) * Math.min(1, dt * 14);
    c.off.y += (d.ty - c.off.y) * Math.min(1, dt * 14);

    d.runT -= dt;
    if (c.state !== 'pressed' && d.runT <= 0) {
      d.runT = c.rnd(5, 8);
      const r = c.$('.el-runner');
      r.classList.remove('go'); void r.offsetWidth; r.classList.add('go');
      setTimeout(() => c.bubbleEl(r, c.pick(['等一下～！', '等等我！！', '不要關——！'])), 700);
    }
  },
  onPress(c) {
    c.sfx.door();
    const text = c.pick([
      '門關上了。剛剛跑過來的阿伯，用臉擋住了門。',
      '門關上了。電梯開始往……旁邊移動。',
      '門關上了。電梯裡多了一個你沒見過的人。',
    ]);
    return { html: `<div class="big-emoji">🛗</div><b>${text}</b>` };
  },
  css: `
[data-scene=elevator] #btnWrap{width:14vmin;height:14vmin;top:40%}
[data-scene=elevator] #btn{background:radial-gradient(circle at 40% 35%,#f4f6f8,#b9c0c7 60%,#8a9199);border-radius:50%;
  box-shadow:0 .8vmin 0 #5f656c,0 0 0 1vmin #6f757c,0 0 calc(1vmin + var(--glow)*7vmin) calc(var(--glow)*2vmin) rgba(255,200,80,.8)}
[data-scene=elevator] #btn .label{color:#2b2f34;text-shadow:none;font-size:3.2vmin;margin-bottom:8%}
[data-scene=elevator] .eye{top:38%;width:5vmin;height:5vmin;margin:-2.5vmin 0 0 -2.5vmin}
[data-scene=elevator] .pupil{width:2.2vmin;height:2.2vmin;margin:-1.1vmin}
.el-door{position:absolute;top:0;bottom:0;width:22%;background:linear-gradient(90deg,#9aa0a7,#d6dadf 50%,#9aa0a7);box-shadow:0 0 2vmin rgba(0,0,0,.3)}
.el-door.l{left:0}.el-door.r{right:0}
.el-panel{position:absolute;left:50%;top:calc(40% - 11vmin);width:30vmin;height:50vmin;transform:translateX(-50%);
  background:linear-gradient(#5d636a,#40454b);border-radius:2vmin;box-shadow:inset 0 0 0 .6vmin #2c3035}
.el-rail{position:absolute;left:22%;right:22%;top:62%;height:2vmin;border-radius:1vmin;background:linear-gradient(#f0f2f4,#7d838b);box-shadow:0 .8vmin 1vmin rgba(0,0,0,.25)}
.el-note{position:absolute;left:calc(50% + 19vmin);top:32%;padding:1.6vmin 1.8vmin;background:#fff8dc;color:#5a4a1c;font-size:2.4vmin;font-weight:900;line-height:1.5;text-align:center;transform:rotate(3deg);box-shadow:0 .4vmin .8vmin rgba(0,0,0,.3)}
.el-floor{position:absolute;left:calc(50% - 27vmin);top:23%;transform:translateX(-50%);white-space:nowrap;font:900 5vmin/1 monospace;color:#ff6b3d;background:#120a08;padding:.6vmin 2vmin;border-radius:1vmin}
.el-grid{position:absolute;left:0;right:0;bottom:3vmin;display:grid;grid-template-columns:1fr 1fr;gap:2vmin;padding:0 4vmin}
.el-grid i{font-style:normal;display:flex;align-items:center;justify-content:center;height:7vmin;border-radius:50%;
  background:radial-gradient(circle at 40% 35%,#e9ecef,#a8afb6);color:#333;font-weight:900;font-size:2.6vmin}
.el-runner{position:absolute;right:-12vmin;bottom:36%;font-size:8vmin;opacity:0;z-index:2}
.el-runner.go{animation:elrun 3s linear}
@keyframes elrun{0%{opacity:1;transform:translateX(0)}70%{opacity:1;transform:translateX(-26vw)}100%{opacity:0;transform:translateX(-24vw)}}
`,
});
