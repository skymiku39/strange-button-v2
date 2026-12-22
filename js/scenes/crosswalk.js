// 過馬路：行人按鈕自己先過馬路了。它很守規矩，紅燈會停，綠燈才走。
PIN.register({
  id: 'crosswalk',
  color: '#f0bc2c',
  music: { bpm: 112, root: 196, bass: [0, null, 7, null, 0, null, 7, null, -3, null, 4, null, -5, null, 2, null], lead: [12, null, null, 9, null, null, 7, null, null, 9, null, 4, null, null, 2, null], hat: true, amb: [350, .06] },
  title: '過馬路',
  subtitle: '大家在等綠燈。按鈕自己先走了。',
  tip: '它很守規矩：紅燈會停下來',
  live: { who: '手', place: '一條斑馬線' },
  bg: 'linear-gradient(#bfe0ee 0 34%,#a9b08f 34% 40%,#4a4d55 40% 74%,#a7a295 74%)',
  props: `<div class="cw-cloud"></div><div class="cw-cloud b"></div><div class="cw-city"></div><div class="cw-zebra"></div>
    <div class="cw-pole l"><b></b></div><div class="cw-pole"><b class="empty"></b></div>
    <div class="cw-car">🚕</div><div class="cw-car r">🚌</div>
    <div class="cw-light"><i class="r"></i><i class="g"></i><span></span></div>`,
  button: { label: '等候' },
  aim: true,
  holdTime: 1.8,
  bonus: { label: '在紅燈時按下去', check: c => c.data.red },
  chant: '按！',
  lines: {
    bored: ['還沒綠燈嗎', '我的冰淇淋融化了', '它走得比我還遠', '（看手錶）', '我小孩都長大了'],
    hope: ['追上去！', '它在那邊！', '等紅燈！'],
    miss: ['它走掉了！', '在旁邊！', '等它停下來！'],
    sad: ['啊～～～', '欸——！', '跟丟了啦'],
    ready: ['按！', '趁現在！', '不要讓它走！'],
    cheer: ['綠燈了！！', '可以走了！', '終於！！'],
  },
  init(c) { Object.assign(c.data, { red: false, left: 3.2, dir: c.pick([-1, 1]), x: 0 }); },
  update(c, dt) {
    const d = c.data;
    const light = c.$('.cw-light'), btn = c.$('#btn');
    if (c.playing && c.state !== 'pressed') {
      if ((d.left -= dt) <= 0) {
        d.red = !d.red;
        d.left = d.red ? 3 : c.rnd(2.6, 3.8);
        c.btnSay(d.red ? c.pick(['紅燈，停。', '要遵守規則', '（立正）']) : c.pick(['綠燈，走。', '借過～', '左看右看']));
        if (!d.red && Math.random() < .4) d.dir *= -1;
      }
      if (!d.red) {
        d.x += d.dir * 15 * dt;               // 單位是 vmin
        if (Math.abs(d.x) > 32) { d.x = 32 * Math.sign(d.x); d.dir = -Math.sign(d.x); }
      }
    }
    const walk = !d.red && c.playing && c.state !== 'pressed';
    btn.classList.toggle('walk', walk);
    light.classList.toggle('red', d.red);
    light.lastElementChild.textContent = Math.max(1, Math.ceil(d.left));
    c.off.x = d.x * c.vmin();
    c.off.y = walk ? -Math.abs(Math.sin(c.t * 9)) * 1.2 * c.vmin() : 0;
    c.off.r = walk ? Math.sin(c.t * 9) * 5 : 0;
  },
  onPress(c) {
    const text = c.data.red
      ? c.pick(['綠燈亮了。它說：「我剛剛就是在等你按。」', '所有方向同時變成綠燈。大家站在路中間互相禮讓，到現在還沒走完。'])
      : c.pick(['它在路中間被按下去，斑馬線往旁邊移了一格。', '紅綠燈亮起第四種顏色。沒有人知道該不該走。']);
    return { html: `<div class="big-emoji">🚦</div><b>${text}</b>` };
  },
  css: `
[data-scene=crosswalk] #btnWrap{width:16vmin;height:16vmin;top:48%}
[data-scene=crosswalk] #btn{background:linear-gradient(#ffd84a,#e0a412);border-radius:3vmin;
  box-shadow:0 1vmin 0 #8f6606,0 0 calc(1vmin + var(--glow)*7vmin) calc(var(--glow)*2vmin) rgba(255,230,120,.8)}
[data-scene=crosswalk] #btn .label{color:#4a3400;text-shadow:none;font-size:3vmin;margin-bottom:8%}
[data-scene=crosswalk] #btn::before,[data-scene=crosswalk] #btn::after{content:"";position:absolute;top:100%;width:1.8vmin;height:5vmin;background:#33302c;border-radius:0 0 1vmin 1vmin;transform-origin:top}
[data-scene=crosswalk] #btn::before{left:28%}
[data-scene=crosswalk] #btn::after{right:28%}
[data-scene=crosswalk] #btn.walk::before{animation:cwleg .35s ease-in-out infinite alternate}
[data-scene=crosswalk] #btn.walk::after{animation:cwleg .35s ease-in-out infinite alternate-reverse}
@keyframes cwleg{0%{transform:rotate(28deg)}100%{transform:rotate(-28deg)}}
.cw-city{position:absolute;left:0;right:0;top:14%;height:20%;background:#8fa9b5;
  clip-path:polygon(0 60%,9% 60%,9% 20%,19% 20%,19% 50%,30% 50%,30% 5%,38% 5%,38% 65%,52% 65%,52% 30%,63% 30%,63% 55%,74% 55%,74% 10%,84% 10%,84% 45%,100% 45%,100% 100%,0 100%)}
.cw-zebra{position:absolute;left:50%;top:45%;width:96vmin;height:24%;transform:translateX(-50%);background:repeating-linear-gradient(90deg,#f2efe6 0 7vmin,transparent 7vmin 13vmin)}
.cw-pole{position:absolute;right:7%;top:30%;height:36%;width:2vmin;background:#6d727a}
.cw-pole.l{right:auto;left:7%}
.cw-pole b{position:absolute;left:50%;top:40%;width:9vmin;height:9vmin;transform:translateX(-50%);background:linear-gradient(#ffd84a,#e0a412);border-radius:1.6vmin;box-shadow:0 .6vmin 0 #8f6606}
.cw-pole b::after{content:"";position:absolute;inset:2.4vmin;border-radius:50%;background:#c4161c}
.cw-pole b.empty{background:#3b3f46;box-shadow:inset 0 0 0 .5vmin #6d727a}
.cw-pole b.empty::after{content:"外出中";inset:0;background:none;color:#fff;font-size:2.2vmin;display:flex;align-items:center;justify-content:center}
.cw-cloud{position:absolute;left:30%;top:9%;width:18vmin;height:5vmin;border-radius:5vmin;background:#fff;opacity:.85;box-shadow:4vmin -2.4vmin 0 .4vmin #fff;animation:cwcloud 14s ease-in-out infinite alternate}
.cw-cloud.b{left:66%;top:15%;scale:.7}
@keyframes cwcloud{to{transform:translateX(9vmin)}}
.cw-car{position:absolute;left:calc(50% - 78vmin);top:58%;font-size:14vmin;line-height:1;transform:scaleX(-1)}
.cw-car.r{left:auto;right:calc(50% - 78vmin);top:44%;transform:none}
@media (max-aspect-ratio:3/4){.cw-car{display:none}}
.cw-light{position:absolute;left:4%;top:calc(30% - 8vmin);display:flex;align-items:center;gap:1.4vmin;background:#1d2026;padding:1.2vmin 1.8vmin;border-radius:1.4vmin}
.cw-light i{width:5vmin;height:5vmin;border-radius:50%;background:#3a2020}
.cw-light i.g{background:#35e07a;box-shadow:0 0 2vmin #35e07a}
.cw-light.red i.r{background:#ff4a3d;box-shadow:0 0 2vmin #ff4a3d}
.cw-light.red i.g{background:#1d3a28;box-shadow:none}
.cw-light span{font:900 4.4vmin/1 monospace;color:#ffd84a;min-width:3vmin;text-align:center}
`,
});
