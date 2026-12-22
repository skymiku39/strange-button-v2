// 大合照：「3、2、1～～～～」一直拉長，大家的笑臉慢慢撐不住。按下去會洗出一張照片。
PIN.register({
  id: 'photo',
  title: '大合照',
  subtitle: '大家都擺好姿勢了，就等你按快門。',
  bg: 'linear-gradient(#9fd3f0 0%,#cfeaf7 52%,#8cc56b 52%,#6aa84f 100%)',
  props: '<div class="ph-tripod"></div><div class="ph-cam"><div class="ph-lens"></div><div class="ph-strap"></div></div>',
  crowd: { ownFaces: true },
  bonus: { label: '八成以上的人在笑', check: c => c.data.ratio >= .8 },
  chant: '茄子！',
  lines: {
    bored: ['臉好僵…', '笑不出來了', '（嘴角抽筋）', '快按啦～', '我眼睛好乾', '還要笑多久', '1～～～是要多久'],
    hope: ['要拍了！', '笑——', '茄子～', '不要動！'],
    sad: ['啊～～～', '欸——！', '我剛剛笑最好的', '又縮回去了'],
    ready: ['拍！', '快門！', '茄子——！'],
    cheer: ['讓我看！', '我有閉眼嗎', '再一張！', '我要修圖'],
  },
  setupPerson(pp, c) {
    pp.data.st = c.rnd(1, 1.4);
    pp.data.decay = c.rnd(.05, .11);
    pp.data.blink = 0;
    pp.data.f = '';
  },
  update(c, dt) {
    c.setBig(c.L.stretchCountdown(c.t, { step: .8, rate: 3 }));
    const pressed = c.state === 'pressed';
    const decaying = c.t > 1.6 && !pressed;
    for (const pp of c.people) {
      const d = pp.data;
      if (decaying) d.st -= d.decay * dt;
      let f;
      if (d.blink > 0 && !pressed) { d.blink -= dt; f = '😌'; }
      else {
        if (!pressed && Math.random() < dt * .06) d.blink = .2;
        f = c.L.smileFace(d.st);
      }
      if (f !== d.f) { d.f = f; pp.face.textContent = f; }
    }
  },
  onPress(c) {
    const rows = [[], [], []];
    c.people.forEach(pp => rows[pp.row].push({ x: parseFloat(pp.el.style.left), f: pp.data.f }));
    rows.forEach(r => r.sort((a, b) => a.x - b.x));
    const all = rows.flat();
    const score = c.L.photoScore(all.map(o => o.f));
    c.data.ratio = score.ratio;

    const twists = [
      { text: '照片裡多了一個人……拍照的時候，那裡明明沒有人。', apply: a => { c.pick(a).f = '👻'; } },
      { text: '後排多了一隻眼睛。是那顆按鈕。', apply: a => { c.pick(rows[0].length ? rows[0] : a).f = '👁️'; } },
      { text: '大家的臉好像……換了位置？', apply: a => { const fs = c.L.shuffle(a.map(o => o.f), Math.random); a.forEach((o, i) => { o.f = fs[i]; }); } },
      { text: '有一個人從頭到尾都沒在看鏡頭。', apply: a => { c.pick(a).f = '🫥'; } },
      { text: '照片的角落，有一隻手正伸向一顆按鈕。', apply: a => { a[a.length - 1].f = '👇'; } },
    ];
    const tw = c.pick(twists);
    tw.apply(all);

    const r = score.ratio;
    const rating = r > .8 ? '完美的合照！' : r > .55 ? '還可以，有幾個人笑得很勉強。' : r > .3 ? '大家的臉都僵了。' : '這張不能放上網。';
    const d = new Date();
    const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    const pic = rows.map((row, i) => {
      const fs = Math.min(i === 2 ? 30 : i === 1 ? 25 : 20, 400 / Math.max(1, row.length));
      return `<div class="ph-row" style="font-size:${fs}px">${row.map(o => `<span>${o.f}</span>`).join('')}</div>`;
    }).join('');
    return {
      delay: 1100,
      html: `<div class="ph-polaroid"><div class="ph-pic">${pic}</div><div class="ph-cap">${date}　大合照</div></div>
        <b>笑容 ${score.good} / ${score.total}　${rating}</b><p>${tw.text}</p>`,
    };
  },
  css: `
[data-scene=photo] #btnWrap{width:13vmin;height:8vmin;top:38%}
[data-scene=photo] #btn{background:linear-gradient(#ff7a6b,#c0392b);border-radius:3vmin 3vmin 1vmin 1vmin;
  box-shadow:0 .8vmin 0 #7a1f17,0 0 calc(1vmin + var(--glow)*7vmin) calc(var(--glow)*2vmin) rgba(255,140,120,.7)}
[data-scene=photo] .eye{width:4.6vmin;height:4.6vmin;margin:-2.3vmin 0 0 -2.3vmin;top:50%}
[data-scene=photo] .pupil{width:2vmin;height:2vmin;margin:-1vmin}
.ph-cam{position:absolute;left:50%;top:calc(38% + 3vmin);width:44vmin;height:26vmin;transform:translateX(-50%);
  background:linear-gradient(#45454f,#22222a);border-radius:3vmin;box-shadow:0 1vmin 0 #111}
.ph-lens{position:absolute;left:50%;top:50%;width:16vmin;height:16vmin;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(circle at 40% 35%,#7d93bd,#1a2233 55%,#05070c);box-shadow:0 0 0 1.6vmin #2c2c34,0 0 0 2.2vmin #5a5a64}
.ph-strap{position:absolute;left:3vmin;top:3vmin;width:6vmin;height:3vmin;border-radius:1vmin;background:#f2c94c}
.ph-tripod{position:absolute;left:50%;top:calc(38% + 28vmin);width:30vmin;height:24vmin;transform:translateX(-50%);
  background:linear-gradient(110deg,transparent 47%,#2a2a30 47% 50%,transparent 50%),
             linear-gradient(70deg,transparent 50%,#2a2a30 50% 53%,transparent 53%),
             linear-gradient(90deg,transparent 48.5%,#2a2a30 48.5% 51.5%,transparent 51.5%)}
.ph-polaroid{background:#fff;padding:12px 12px 4px;border-radius:4px;box-shadow:0 6px 18px rgba(0,0,0,.25);transform:rotate(-2deg);margin:0 auto 12px;max-width:440px}
.ph-pic{background:linear-gradient(#bfe3f5,#9fcf80);padding:10px 4px 6px;overflow:hidden}
.ph-row{display:flex;justify-content:center;line-height:1;white-space:nowrap}
.ph-row+.ph-row{margin-top:-2px}
.ph-cap{font-size:13px;color:#777;padding:8px 0 4px;letter-spacing:.1em}
`,
});
