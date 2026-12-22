// 跨年倒數：倒數卡在「1～～～」。按鈕很害羞，手越靠近它縮得越小。
PIN.register({
  id: 'newyear',
  title: '跨年倒數',
  subtitle: '全世界一起倒數，只差最後一秒。',
  bg: 'radial-gradient(ellipse at 50% 110%,#3b2a63 0%,#151230 45%,#07061a 100%)',
  props: '<div class="ny-stars"></div><div class="ny-city"></div><div class="ny-box">新年快樂</div>',
  button: { label: '點火' },
  bonus: { label: '15 秒內點火', check: c => c.t < 15 },
  chant: '點！',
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
    sad: ['啊～～～', '欸——！', '今年過不完了', '又縮回去了'],
    ready: ['點！', '點火！', '現在！'],
    cheer: ['新年快樂！！', '耶——！', '好漂亮！'],
  },
  update(c, dt) {
    c.setBig(c.L.stretchCountdown(c.t, { from: 10, step: .45, rate: 3 }));
    const target = c.state === 'pressed' ? 1 : 1 - .45 * c.p;
    c.off.s += (target - c.off.s) * Math.min(1, dt * 6);
    if (c.p > .5 && c.holding && !c.data.said) {
      c.data.said = true;
      c.btnSay(c.pick(['不要看我…', '好、好近…', '（害羞）', '等、等一下']));
    }
    if (c.state === 'idle') c.data.said = false;
  },
  onPress(c) {
    c.burst(['🎆', '🎇', '✨', '🌟'], 30);
    const text = c.t > 15
      ? '煙火在天空拼出三個字：「你　好　慢」'
      : c.pick(['煙火在天空拼出：「新年快樂？」', '煙火炸開，變成一顆巨大的按鈕形狀。', '煙火飛上去之後……就沒有下來了。']);
    return { html: `<div class="big-emoji">🎆</div><b>${text}</b>` };
  },
  css: `
[data-scene=newyear] #btnWrap{width:18vmin;height:13vmin;top:52%}
[data-scene=newyear] #btn{background:linear-gradient(#ff6060,#b3171d);border-radius:50% / 32%;
  box-shadow:0 1.2vmin 0 #6d0c10,0 0 calc(2vmin + var(--glow)*9vmin) calc(var(--glow)*3vmin) rgba(255,90,90,.6)}
[data-scene=newyear] .eye{top:38%;width:6vmin;height:6vmin;margin:-3vmin 0 0 -3vmin}
[data-scene=newyear] #big{color:#ffe28a}
.ny-stars{position:absolute;inset:0;background-image:
  radial-gradient(2px 2px at 12% 18%,#fff,transparent),radial-gradient(2px 2px at 28% 8%,#fff,transparent),
  radial-gradient(1.5px 1.5px at 44% 30%,#fff,transparent),radial-gradient(2px 2px at 63% 12%,#fff,transparent),
  radial-gradient(1.5px 1.5px at 78% 26%,#fff,transparent),radial-gradient(2px 2px at 90% 9%,#fff,transparent),
  radial-gradient(1.5px 1.5px at 6% 40%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 42%,#fff,transparent)}
.ny-city{position:absolute;left:0;right:0;bottom:0;height:45%;
  background:radial-gradient(1px 2px at 50% 50%,#ffd56b 60%,transparent 70%) 0 0/2.5vmin 3vmin,#100d27;
  clip-path:polygon(0 55%,8% 55%,8% 30%,14% 30%,14% 50%,22% 50%,22% 15%,27% 15%,27% 45%,35% 45%,35% 35%,40% 35%,40% 70%,
    60% 70%,60% 25%,65% 25%,65% 42%,72% 42%,72% 10%,76% 10%,76% 46%,85% 46%,85% 30%,92% 30%,92% 52%,100% 52%,100% 100%,0 100%)}
.ny-box{position:absolute;left:50%;top:calc(52% + 6vmin);width:30vmin;height:15vmin;transform:translateX(-50%);
  background:repeating-linear-gradient(90deg,#9b6a3a 0 4vmin,#8a5c30 4vmin 4.4vmin);border-radius:1vmin;
  display:flex;align-items:center;justify-content:center;font-size:3.4vmin;font-weight:900;color:#ffe28a;letter-spacing:.3em;
  box-shadow:0 1vmin 0 #4d3219}
`,
});
