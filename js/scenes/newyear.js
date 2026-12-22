// 跨年倒數：要在數到 0 的那一刻點火。最後的「1～～～」每次拖的長度不一樣，不能用背的。
// 沒點到就重數一次。按鈕很害羞，手越靠近它縮得越小。
(function () {
const NY = { STEP: .7, HOLD: .6, GAP: 1.3 };   // 每個數字幾秒、0 停留幾秒（這段時間點都算準）、重數前停幾秒
PIN.register({
  id: 'newyear',
  color: '#d8322c',
  music: { root: 110, pad: [0, 7, 12, 16], amb: [700, .05] }   /* 沒有拍子，不要干擾倒數 */,
  title: '跨年倒數',
  subtitle: '全世界一起倒數。數到 0 的時候，煙火要剛好飛上去。',
  tip: '手先停在按鈕上，數到 0 的那一刻再點。最後的「1～～」會拖多久沒人知道',
  live: { who: '手', place: '跨年會場' },
  bg: 'radial-gradient(ellipse at 50% 110%,#3b2a63 0%,#151230 45%,#07061a 100%)',
  props: '<div class="ny-stars"></div><div class="ny-moon"></div><div class="ny-far"></div><div class="ny-city"></div><div class="ny-box">新年快樂</div>',
  button: { label: '點火' },
  readyLimit: 9,
  beat: true,     // 群眾跟著倒數喊數字，不喊口號
  bonus: { label: '第一次數到 0 就點火', check: c => c.data.round === 1 },
  confetti: ['🎆', '🎇', '✨'],
  crowd: {
    faces: {
      idle: ['🥳', '😃', '🤗', '😄'], bored: ['🥶', '😪', '🥱', '😩'], hope: ['😮', '👀'],
      ready: ['🤩', '😆', '😍'], sad: ['😫', '😭', '🥶'], cheer: ['🥳', '🤯', '😍'],
    },
  },
  lines: {
    bored: ['好冷…', '明年了沒', '我的飲料喝完了', '腳好冰', '倒數卡住了嗎', '一～～～～～'],
    hope: ['來了！', '要點了！', '（屏息）'],
    sad: ['啊～～～', '欸——！', '今年過不完了', '又要重數'],
    ready: ['還沒還沒…', '數到 0 喔', '等一下…'],
    cheer: ['新年快樂！！', '耶——！', '好漂亮！'],
  },
  init(c) { Object.assign(c.data, { round: 0, msgT: 0 }); this.recount(c); },
  // 重新開始數。第一次從 10 開始，之後從 5 開始
  recount(c) {
    const d = c.data;
    d.round++;
    d.start = c.t;
    d.opts = { from: d.round === 1 ? 10 : 5, step: NY.STEP, stretch: c.rnd(.3, 1.6), hold: NY.HOLD };
    d.num = null; d.passed = d.charged = false;
  },
  count(c) {
    const d = c.data, n = d.now = c.L.zeroCountdown(c.t - d.start, d.opts);
    c.setBig(n.passed ? '啊……' : n.text);
    if (!c.playing) return;
    if (n.passed) {
      if (!d.passed) {
        d.passed = true;
        // 手早就停在按鈕上卻沒點，算一次失手；剛好這時才碰到的不算
        d.charged = c.state === 'ready' && c.readyT > NY.HOLD;
        if (d.charged) {
          c.report('passed');
          c.fail();
          c.stay();   // 重新數，手也重新計時，不然等不到下一個 0 就累了
          d.msg = '錯過了！等下一次數到 0'; d.msgT = 1.6;
        } else { c.sfx.sad(); c.chorus('sad', 5); }
      }
      if (n.off > NY.HOLD + NY.GAP) this.recount(c);
    } else if (n.num !== d.num) {
      d.num = n.num;
      c.sfx.chant();
      for (let i = 0; i < 2; i++) c.bubbleEl(c.pick(c.people).el, n.zero ? '點！' : n.num + '！');
    }
  },
  // 回傳 true 才會真的按下去
  onTap(c) {
    const d = c.data, n = d.now;
    if (n.zero) return true;
    const word = `${n.off < 0 ? '早' : '晚'}了 ${Math.max(.1, Math.round(Math.abs(n.off) * 10) / 10)} 秒`;
    c.stay();
    c.report('offzero', { word, mark: word });
    if (!d.charged) c.fail();   // 錯過 0 已經算過一次失手，補點不重複扣
    c.btnSay(c.pick(['還沒！', '不是現在', '你有在聽嗎']));
    d.msg = word + '！數到 0 再點'; d.msgT = 1.3;
    return false;
  },
  update(c, dt) {
    const d = c.data;
    if (c.state !== 'pressed') this.count(c);
    d.msgT -= dt;
    if (c.state === 'ready' && c.playing) c.setHint(c.holding ? '放開，等倒數到 0' : d.now.zero ? '就是現在！' : d.msgT > 0 ? d.msg : '等倒數到 0 再點');
    const target = c.state === 'pressed' ? 1 : 1 - .45 * c.p;
    c.off.s += (target - c.off.s) * Math.min(1, dt * 6);
    if (c.p > .5 && c.holding && !c.data.said) {
      c.data.said = true;
      c.btnSay(c.pick(['不要看我…', '好、好近…', '（害羞）', '等、等一下']));
    }
    if (c.state === 'idle') c.data.said = false;
  },
  onPress(c) {
    c.sfx.firework();
    c.burst(['🎆', '🎇', '✨', '🌟'], 30);
    const text = c.data.round > 1
      ? `今年倒數了 ${c.data.round} 次。煙火在天空拼出三個字：「你　好　慢」`
      : c.pick(['煙火在天空拼出：「新年快樂？」', '煙火炸開，變成一顆巨大的按鈕形狀。', '煙火飛上去之後……就沒有下來了。']);
    return { html: `<div class="big-emoji">🎆</div><b>${text}</b>` };
  },
  css: `
[data-scene=newyear] #btnWrap{width:18vmin;height:13vmin;top:52%}
[data-scene=newyear] #btn{background:linear-gradient(#ff6060,#b3171d);border-radius:50% / 32%;
  box-shadow:0 1.2vmin 0 #6d0c10,0 0 calc(2vmin + var(--glow)*9vmin) calc(var(--glow)*3vmin) rgba(255,90,90,.6)}
[data-scene=newyear] .eye{top:38%;width:6vmin;height:6vmin;margin:-3vmin 0 0 -3vmin}
/* 手臂也是黃的，數字要有底板才看得清楚 */
[data-scene=newyear] #big:not(:empty){color:#ffe28a;width:max-content;padding:0 5vmin;border-radius:3vmin;background:#0d0a26;box-shadow:0 0 0 .5vmin #ffe28a}
.ny-stars{position:absolute;inset:0;background-image:
  radial-gradient(2px 2px at 12% 18%,#fff,transparent),radial-gradient(2px 2px at 28% 8%,#fff,transparent),
  radial-gradient(1.5px 1.5px at 44% 30%,#fff,transparent),radial-gradient(2px 2px at 63% 12%,#fff,transparent),
  radial-gradient(1.5px 1.5px at 78% 26%,#fff,transparent),radial-gradient(2px 2px at 90% 9%,#fff,transparent),
  radial-gradient(1.5px 1.5px at 6% 40%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 42%,#fff,transparent)}
.ny-city{position:absolute;left:0;right:0;bottom:0;height:45%;
  background:radial-gradient(1px 2px at 50% 50%,#ffd56b 60%,transparent 70%) 0 0/2.5vmin 3vmin,#100d27;
  clip-path:polygon(0 55%,8% 55%,8% 30%,14% 30%,14% 50%,22% 50%,22% 15%,27% 15%,27% 45%,35% 45%,35% 35%,40% 35%,40% 70%,
    60% 70%,60% 25%,65% 25%,65% 42%,72% 42%,72% 10%,76% 10%,76% 46%,85% 46%,85% 30%,92% 30%,92% 52%,100% 52%,100% 100%,0 100%)}
.ny-moon{position:absolute;right:16%;top:22%;width:11vmin;height:11vmin;border-radius:50%;background:radial-gradient(circle at 30% 38%,#e6dcae 9%,transparent 10%),radial-gradient(circle at 62% 60%,#e6dcae 13%,transparent 14%),#fff6d2;box-shadow:0 0 8vmin rgba(255,240,190,.45)}
.ny-far{position:absolute;left:0;right:0;bottom:0;height:52%;background:linear-gradient(#2c2355,#1a1538);
  clip-path:polygon(0 50%,5% 50%,5% 38%,11% 38%,11% 60%,18% 60%,18% 34%,24% 34%,24% 56%,31% 56%,31% 28%,34% 28%,34% 52%,44% 52%,44% 64%,57% 64%,57% 40%,62% 40%,62% 52%,69% 52%,69% 30%,74% 30%,74% 55%,81% 55%,81% 24%,86% 24%,86% 48%,95% 48%,95% 36%,100% 36%,100% 100%,0 100%)}
.ny-box{position:absolute;left:50%;top:calc(52% + 6vmin);width:30vmin;height:15vmin;transform:translateX(-50%);
  background:repeating-linear-gradient(90deg,#9b6a3a 0 4vmin,#8a5c30 4vmin 4.4vmin);border-radius:1vmin;
  display:flex;align-items:center;justify-content:center;font-size:3.4vmin;font-weight:900;color:#ffe28a;letter-spacing:.3em;
  box-shadow:0 1vmin 0 #4d3219}
`,
});
})();
