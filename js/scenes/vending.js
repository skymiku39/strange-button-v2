// 自動販賣機：五顆飲料鈕裡有一顆是它裝的。破綻是會偷看你；被你按錯一次之後，它得意忘形，連品名都亂寫。
// 按到真的飲料就算失手，它會趁亂換位置。
PIN.register({
  id: 'vending',
  music: { bpm: 116, wave: 'square', root: 220, bass: [0, null, null, 0, -5, null, null, -5, -2, null, null, -2, -7, null, -5, null], lead: [null, 7, null, null, 10, null, 7, null, null, 5, null, null, 9, null, 5, null], hat: true, amb: [110, .3] },
  title: '自動販賣機',
  subtitle: '五顆按鈕，有一顆不是飲料。',
  steps: [['look', '看誰在偷看'], ['drag', '按住拖過去'], ['tap', '放開再點']],
  step: c => c.holding ? 1 : 0,
  cue: c => c.holding ? 'drag' : c.state === 'idle' && !c.data.seen ? 'look' : '',   // 還沒偷看之前先別急著按
  cueDy: -15,   // 指令牌不要擋住飲料
  during: c => c.holding ? '拖到剛剛偷看你的那顆' : c.data.seen ? '看到了嗎？按住拖到那一顆' : '',
  tip: '先別伸手。有一顆會偷看你，看到了再按住拖過去',
  live: { who: '手', place: '一台自動販賣機', open: '這台販賣機多了一顆鈕，沒人記得是什麼時候裝的',
    news: { idle: ['{s} 秒了，後面的人說他只是要買水', '{s} 秒，投進去的十元自己掉出來'], release: ['差 {c} 公分，機器把錢退出來了', '{c} 公分，後面的人嘖了一聲'] }, once: ['一眼就看到它在偷看，太明顯了', '一次就按對，後面排隊的催他快點走'] },
  at: 51,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, 0, 24],
  buttonArt: A => ({
    box: [-60, -42, 120, 86], svg: A.box(-56, -30, 112, 70, A.C.ink, 4) + A.box(-56, -36, 112, 66, A.C.paper, 4),
  }),
  props(A) {
    const C = A.C;
    let bricks = '';
    for (let j = 0; j < 34; j++) { bricks += A.line(`M-1000 ${-1000 + j * 40} H1000`, 3, C.ink); for (let i = 0; i < 21; i++) bricks += A.line(`M${-1000 + i * 100 + (j % 2) * 50} ${-1000 + j * 40} v40`, 3, C.ink); }
    return A.back(A.box(-1000, -1000, 2000, 2000, C.sea) + bricks + A.path('M-560 -400 L-300 360 H-900 L-600 -400Z', C.yellow, 'opacity=".32"') + A.box(-1000, 220, 2000, 800, C.ink) + A.box(-1000, 216, 2000, 10, C.teal)
      + A.box(-606, -400, 12, 760, C.night) + A.path('M-650 -400 H-510 L-540 -436 H-620Z', C.red)
      + A.shaded('M-376 -250 H376 V1000 H-376Z', C.red, 320) + A.box(-376, -250, 752, 12, C.paper) + A.text(-250, -200, 34, '冰涼飲料', C.paper, 'letter-spacing="6"') + A.text(262, -200, 26, '24 小時', C.yellow)
      + A.box(-344, -184, 688, 132, C.night) + A.box(-344, -62, 688, 10, C.yellow)
      + A.box(-160, 74, 320, 66, C.night, 4) + A.path('M-150 80 H150 L138 122 H-138Z', C.ink) + A.text(0, 112, 22, '取物口', C.sand) + A.shaded(A.rrect(222, 64, 86, 96, 6), C.yellow, 280) + A.box(259, 82, 11, 38, C.ink, 5) + A.text(265, 148, 18, '投幣'))
      + '<div class="vd-cans"></div><div class="vd-row"></div>';
  },
  aim: true,
  secret: true,   // 直播與提示不能洩漏它在哪一邊
  holdTime: 1.8,
  missHint: '是這顆嗎？左右拖動換一顆',
  hint: '先別按，看哪一顆在偷看你',
  patience: { missDrain: 0 },
  bonus: { label: '它只偷看一次就抓到', check: c => c.data.peeks <= 1 },
  chant: '就是它！',
  lines: {
    early: ['選好了沒', '不要縮回來啊'],
    angry: ['我去便利商店買好了', '後面有人在瞪你'],
    bored: ['好渴…', '選一個有這麼難嗎', '我只是要一瓶水', '後面還有很多人欸', '（舔嘴唇）'],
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
    d.over = 0; d.peek = 0; d.next = 1.2; d.swap = false; d.seen = false; d.peeks = 0;
    c.$('.vd-cans').innerHTML = d.drinks.map((n, i) => {
      const A = window.Art, C = A.C, f = [C.red, C.teal, C.yellow, C.paper, C.wood][i];
      return '<span>' + A.put([0, 0, 80, 120], A.shaded(A.rrect(12, 8, 56, 104, 8), f, 46) + A.box(16, 2, 48, 9, C.sand, 3) + A.box(12, 42, 56, 34, i === 3 ? C.yellow : C.paper) + A.text(40, 67, 24, n[0])) + '</span>';
    }).join('');
    this.lay(c);
  },
  // 依目前的位置重排：它佔掉其中一格，其他格是真的飲料鈕
  lay(c) {
    const d = c.data;
    c.$('.vd-row').innerHTML = d.drinks.map((n, i) => `<b class="${i === d.slot ? 'gone' : ''}">${n}</b>`).join('');
    c.$('#btn .label').textContent = !c.fails ? d.drinks[d.slot] : c.pick(['普通飲料', '不是按鈕', '真的是茶', '按別顆吧', '水（大概）']);
  },
  update(c, dt) {
    const d = c.data, gap = 17 * c.vmin();
    c.off.x = (d.slot - 2) * gap;
    if (c.state === 'pressed' || !c.playing) return;
    if (d.swap && c.state === 'idle') {
      d.swap = d.seen = false;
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
    else if ((d.next -= dt) <= 0 && !near) { d.peek = c.hard ? .45 : .8; d.seen = true; d.peeks++; d.next = c.rnd(2.4, 3.6); }
    btn.classList.toggle('peek', d.peek > 0 || c.state === 'ready');
    // 停在真的飲料鈕上太久，就會按下去
    let hit = -1;
    if (c.holding && c.state === 'reaching' && !c.onTarget && c.p > .85) {
      for (let i = 0; i < 5; i++) if (i !== d.slot && c.L.aligned(c.armX, c.btnX + (i - d.slot) * gap, c.btnW, .4)) hit = i;
    }
    d.over = hit >= 0 ? d.over + dt : 0;
    if (d.over > .8) {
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
  endings: [
    ['drink', '匡啷。掉出來一瓶沒看過的牌子，過期三年。'],
    ['paper', '匡啷。錢退你了，還多退五塊。你左右看了一下。'],
    ['question', '它說它躲在這裡是因為裡面有冷氣。'],
    ['can', '你抱著一堆飲料，問後面的人要不要，沒人要。', '買錯三瓶以上，再找到它', c => c.fails >= 3],
  ],
  onPress(c) {
    c.sfx.drop();
    c.$('#btn').classList.add('peek');
    return { html: c.ending().html };
  },
  css: `
[data-scene=vending] #btnWrap,.vd-row b{width:14vmin;height:9vmin}
[data-scene=vending] #btnWrap{top:51%}
[data-scene=vending] #btn{align-items:center}
[data-scene=vending] #btn .label,.vd-row b{color:#17323d;font-size:2.9vmin;font-weight:900;letter-spacing:0;white-space:nowrap}
[data-scene=vending] #btn .label{margin:0 0 .8vmin}
[data-scene=vending] #btn.peek .label{opacity:0}
[data-scene=vending] .eye{transform:scaleY(0)}
[data-scene=vending] #btn.peek .eye{transform:none}
.vd-cans{position:absolute;left:0;top:-22.4vmin;transform:translateX(-50%);display:flex;gap:7vmin}
.vd-cans span{position:relative;width:10vmin;height:15vmin}
.vd-row{position:absolute;left:0;top:0;transform:translate(-50%,-50%);display:flex;gap:3vmin}
.vd-row b{flex:none;display:flex;align-items:center;justify-content:center;padding-bottom:.8vmin;background:linear-gradient(#fff6e2 0 0) .0vmin 0/100% 8.25vmin no-repeat,#17323d;box-sizing:border-box}
.vd-row b.gone{visibility:hidden}
.vd-row b.hit{transform:translateY(.6vmin);filter:brightness(.75)}
`,
});
