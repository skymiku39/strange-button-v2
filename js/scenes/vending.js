// 自動販賣機：五顆飲料鈕裡有一顆是它裝的。破綻是品名怪怪的，而且會偷看你。
// 按到真的飲料就算失手，它會趁亂換位置。
PIN.register({
  id: 'vending',
  color: '#d9333d',
  music: { bpm: 116, root: 220, bass: [0, null, null, 0, -5, null, null, -5, -2, null, null, -2, -7, null, -5, null], lead: [null, 7, null, null, 10, null, 7, null, null, 5, null, null, 9, null, 5, null], hat: true, amb: [110, .3] },
  title: '自動販賣機',
  subtitle: '五顆按鈕，有一顆不是飲料。',
  tip: '左右拖動選一顆。它裝得很像，但是忍不住會偷看你',
  live: { who: '手', place: '一台自動販賣機' },
  bg: 'linear-gradient(#20304a 0 66%,#39424f 66%,#2a313b 100%)',
  props: `<div class="vd-lamp"></div><div class="vd-wall"></div><div class="vd"><div class="vd-top">冰涼飲料</div><div class="vd-cans"></div><div class="vd-row"></div><div class="vd-slot"></div><div class="vd-coin"></div></div>`,
  aim: true,
  secret: true,   // 直播與提示不能洩漏它在哪一邊
  holdTime: 1.8,
  hint: '長按伸手，左右拖動選一顆',
  patience: { missDrain: 0 },
  bonus: { label: '15 秒內找到它', check: c => c.t < 15 },
  chant: '就是它！',
  lines: {
    bored: ['好渴…', '選一個有這麼難嗎', '我只是要一瓶水', '後面還有八十億人', '（舔嘴唇）'],
    hope: ['是那顆嗎？', '選它選它', '我覺得是旁邊那顆', '有一顆在看我'],
    miss: ['是這顆嗎？', '看起來很普通', '嗯……'],
    sad: ['啊～～～', '那真的是飲料！', '誰要喝那個', '它剛剛換位置了！'],
    ready: ['就是它！', '抓到了！', '按！'],
    cheer: ['抓到了！！', '我就說是它！', '所以我的飲料呢？'],
  },
  init(c) {
    const d = c.data;
    d.drinks = c.L.shuffle(['紅茶', '綠茶', '可樂', '咖啡', '汽水', '豆漿', '果汁'], Math.random).slice(0, 5);
    d.slot = c.pick([0, 1, 3, 4]);
    d.over = 0; d.peek = 0; d.next = 2.2; d.swap = false;
    c.$('.vd-cans').innerHTML = d.drinks.map((_, i) => `<i style="--h:${i * 67 + 10}"></i>`).join('');
    this.lay(c);
  },
  // 依目前的位置重排：它佔掉其中一格，其他格是真的飲料鈕
  lay(c) {
    const d = c.data;
    c.$('.vd-row').innerHTML = d.drinks.map((n, i) => `<b class="${i === d.slot ? 'gone' : ''}">${n}</b>`).join('');
    c.$('#btn .label').textContent = c.pick(['普通飲料', '不是按鈕', '真的是茶', '按別顆吧', '水（大概）']);
  },
  update(c, dt) {
    const d = c.data, gap = 17 * c.vmin();
    c.off.x = (d.slot - 2) * gap;
    if (c.state === 'pressed' || !c.playing) return;
    if (d.swap && c.state === 'idle') {
      d.swap = false;
      const old = d.slot;
      do { d.slot = c.rnd(0, 5) | 0; } while (d.slot === old);
      this.lay(c);
      c.off.x = (d.slot - 2) * gap;
      d.next = 1.5;
    }
    // 偷看：手靠近它那一格時不敢看
    const btn = c.$('#btn');
    const near = Math.abs(c.armX - c.btnX) < gap * .6 && c.p > .3;
    if (d.peek > 0) { d.peek -= dt; if (near) d.peek = 0; }
    else if ((d.next -= dt) <= 0 && !near) { d.peek = .8; d.next = c.rnd(1.8, 3.2); }
    btn.classList.toggle('peek', d.peek > 0 || c.state === 'ready');
    // 停在真的飲料鈕上太久，就會按下去
    let hit = -1;
    if (c.holding && c.state === 'reaching' && !c.onTarget && c.p > .85) {
      for (let i = 0; i < 5; i++) if (i !== d.slot && c.L.aligned(c.armX, c.btnX + (i - d.slot) * gap, c.btnW, .4)) hit = i;
    }
    d.over = hit >= 0 ? d.over + dt : 0;
    if (d.over > .45) {
      d.over = 0; d.swap = true;
      const b = c.$('.vd-row').children[hit];
      b.classList.add('hit');
      c.bubbleEl(b, `咚！${d.drinks[hit]}`);
      c.sfx.click();
      c.report('wrong', { what: d.drinks[hit], mark: `那是${d.drinks[hit]}` });
      c.fail();
      c.lock();
      c.setHint('那是真的飲料！它趁亂換位置了');
    }
  },
  onPress(c) {
    c.sfx.drop();
    c.$('#btn').classList.add('peek');
    const text = c.pick([
      '匡啷。掉出來一瓶「不是按鈕」，成分：按鈕。',
      '匡啷。掉出來的是你剛剛投的硬幣，還有一張道歉信。',
      '匡啷。它說：「我只是想知道當飲料是什麼感覺。」',
    ]);
    return { html: `<div class="big-emoji">🥤</div><b>${text}</b>` };
  },
  css: `
[data-scene=vending] #btnWrap,.vd-row b{width:14vmin;height:9vmin}
[data-scene=vending] #btnWrap{top:51%}
[data-scene=vending] #btn,.vd-row b{background:linear-gradient(#fdfdfd,#cfd6df);border-radius:1.6vmin;box-shadow:0 .8vmin 0 #8b95a3}
[data-scene=vending] #btn{align-items:center}
[data-scene=vending] #btn .label,.vd-row b{color:#26303d;font-size:2.9vmin;font-weight:900;text-shadow:none;letter-spacing:0;white-space:nowrap}
[data-scene=vending] #btn .label{margin:0}
[data-scene=vending] #btn.peek .label{opacity:0}
[data-scene=vending] .eye{top:50%;width:6vmin;height:6vmin;margin:-3vmin 0 0 -3vmin;transform:scaleY(0)}
[data-scene=vending] #btn.peek .eye{transform:none}
[data-scene=vending] .pupil{width:2.6vmin;height:2.6vmin;margin:-1.3vmin}
.vd{position:absolute;left:50%;top:21%;bottom:0;width:94vmin;transform:translateX(-50%);background:linear-gradient(90deg,#b3202a,#e2404a 20%,#d9333d 80%,#8f141d);border-radius:2.4vmin 2.4vmin 0 0}
.vd-wall{position:absolute;left:0;right:0;top:0;height:66%;background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 .5vmin,transparent .5vmin 6vmin),repeating-linear-gradient(90deg,rgba(0,0,0,.1) 0 .5vmin,transparent .5vmin 14vmin)}
.vd-lamp{position:absolute;left:0;top:0;width:60vmin;height:80%;background:radial-gradient(ellipse at 20% 0,rgba(255,220,140,.4),transparent 65%)}
.vd-coin{position:absolute;right:6vmin;top:calc(30vh + 8vmin);width:10vmin;height:12vmin;border-radius:1vmin;background:linear-gradient(#c9ced6,#8b95a3)}
.vd-coin::before{content:"";position:absolute;left:4.4vmin;top:2vmin;width:1.2vmin;height:5vmin;border-radius:1vmin;background:#1a0d10}
.vd-top{position:absolute;left:0;right:0;top:1.6vmin;padding-left:6vmin;text-align:left;font-weight:900;font-size:3.4vmin;color:#fff;letter-spacing:.4em}
.vd-cans{position:absolute;left:4.5vmin;right:4.5vmin;top:7.5vmin;height:calc(30vh - 13vmin);background:#101a29;border-radius:1vmin;display:flex;justify-content:center;align-items:flex-end;gap:10vmin;padding-bottom:1vmin}
.vd-cans i::after{content:"";display:block;margin:35% auto 0;width:60%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.55)}
.vd-cans i{width:7vmin;height:min(12vmin,80%);border-radius:1.2vmin;background:linear-gradient(90deg,hsl(var(--h) 65% 38%),hsl(var(--h) 75% 62%) 40%,hsl(var(--h) 65% 38%))}
.vd-row{position:absolute;left:50%;top:30vh;transform:translate(-50%,-50%);display:flex;gap:3vmin}
.vd-row b{flex:none;display:flex;align-items:center;justify-content:center}
.vd-row b.gone{visibility:hidden}
.vd-row b.hit{transform:translateY(.6vmin);filter:brightness(.7)}
.vd-slot{position:absolute;left:50%;top:calc(30vh + 9vmin);width:40vmin;height:8vmin;transform:translateX(-50%);background:#1a0d10;border-radius:1vmin;box-shadow:inset 0 1vmin 0 #5c0d13}
`,
});
