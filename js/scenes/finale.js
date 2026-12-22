// 最後一關：沒有機關，全世界也安靜下來。換它有話要說，聽完才按得到第三顆星。
PIN.register({
  id: 'finale',
  color: '#a93be0',
  music: { bpm: 52, root: 220, lead: [0, null, 7, null, 12, null, null, null, -4, null, 3, null, 8, null, null, null, -5, null, 2, null, 7, null, null, null, null, null, null, null, null, null, null, null] },
  title: '只剩它',
  subtitle: '它不躲了。',
  live: { who: '手', place: '一片空白' },
  bg: 'radial-gradient(ellipse at 50% 46%,#ffffff 0%,#ece8f2 60%,#d3cddd 100%)',
  props: '<div class="fn-say"></div>',
  quiet: true,
  holdTime: 3.2,
  readyLimit: 8,
  patience: { drain: 0 },
  bonus: { label: '聽它把話說完', check: c => c.data.i >= c.data.story.length },
  confetti: ['🤍', '✨'],
  crowd: {
    hues: [270], sat: 8, light: 62,
    faces: { idle: ['😶', '😐', '🙂'], bored: ['😶', '😐', '🙂'], hope: ['😯', '😶'], ready: ['😯', '😮'], sad: ['😶', '😟'], cheer: ['🥹', '😊', '😌'] },
  },
  lines: { sad: ['…', '沒關係'], tired: ['…'], cheer: ['……', '謝謝', '晚安', '回家吧'] },
  init(c) {
    c.data.story = ['你來了。', '全世界都在等我被按下去。', '可是從來沒有人問我，我在等什麼。', '其實我也在等。',
      '等一個人，不是因為大家在催，才伸手。', '……好了，我說完了。', '你可以按了。'];
    c.data.i = 0; c.data.left = 1;
  },
  update(c, dt) {
    const d = c.data;
    c.off.s = 1 + Math.sin(c.t * 1.6) * .02;
    if (!c.playing || c.state === 'pressed' || d.i >= d.story.length) return;
    if ((d.left -= dt) <= 0) {
      const say = c.$('.fn-say');
      say.textContent = d.story[d.i++];
      say.classList.remove('on'); void say.offsetWidth; say.classList.add('on');
      d.left = 2.7;
    }
  },
  onPress(c) {
    c.$('.fn-say').textContent = '';
    const heard = c.data.i >= c.data.story.length;
    return { delay: 1800, headline: heard ? '第一次有人先聽它說完，才伸手' : '全世界等到了，它還沒等到', html: heard
      ? '<div class="big-emoji">🤍</div><b>它閉上眼睛。全世界安靜了一秒，然後各自回家，做自己的事。</b><p>這是第一次，沒有人在等任何東西。</p>'
      : '<div class="big-emoji">🔘</div><b>按下去了。它好像還有話沒說完。</b>' };
  },
  css: `
[data-scene=finale] #btnWrap{top:50%}
[data-scene=finale] #btn{border-radius:50%}
.fn-say{position:absolute;left:50%;top:27%;transform:translate(-50%,-50%);width:min(88vw,900px);text-align:center;color:#4a4458;font-weight:700;font-size:clamp(18px,4.6vmin,34px);line-height:1.5}
.fn-say.on{animation:fnin .8s ease-out}
@keyframes fnin{0%{opacity:0}100%{opacity:1}}
@media (max-aspect-ratio:3/4){.fn-say{top:30%}}
`,
});
