// 夜市的三個杯子：按鈕躲進杯子，杯子換位，玩家看清楚之後把手移過去。
// 按鈕其實怕你找不到，等太久會自己掀杯子偷看。
(function () {
  const SLOT = 31, SWAP = .52;   // 兩個杯子的距離（vmin）、換一次位置的秒數
  const WHERE = ['左邊', '中間', '右邊'];
  PIN.register({
    id: 'cups',
    music: { bpm: 116, root: 196, bass: [0, null, null, 0, null, null, 5, null, 0, null, null, 0, null, null, 7, null], lead: [null, null, 12, null, 15, null, null, null, 12, null, null, 10, null, 7, null, null], hat: true },
    voice: { pitch: .85, shift: .85 },   // 這一關是誰在叫
    early: '還沒碰到杯子！按久一點',
    title: '三個杯子',
    subtitle: '十塊錢猜一次。按鈕躲在其中一個杯子裡。',
    steps: [['look', '看它躲哪杯'], ['drag', '按住移過去'], ['tap', '放開再點']],
    cue: c => c.state === 'ready' ? '' : c.data.mode === 'found' ? c.holding && !c.aligned ? c.btnX > c.armX ? 'right' : 'left' : '' : c.data.mode !== 'pick' ? 'look' : c.holding ? 'drag' : '',
    cueDy: -10,   // 指令牌不要擋住杯子
    step: c => c.data.mode === 'pick' || c.data.mode === 'found' ? 1 : 0,
    during: c => !c.holding ? '' : c.data.mode === 'pick' ? '左右拖動，移到你猜的杯子' : c.data.mode === 'found' ? c.aligned ? '找到了！繼續按住' : c.btnX > c.armX ? '找到了！往右拖回來' : '找到了！往左拖回來' : '還沒換完，先看清楚！',
    tip: '先看清楚按鈕躲進哪一個杯子，換完位置再伸手',
    live: { who: '手', place: '夜市的猜杯子攤位', open: '夜市老闆說猜中送大獎，獎品蓋著布',
    news: { idle: ['{s} 秒了，老闆問要不要先買一包糖葫蘆', '{s} 秒，旁邊撈金魚的都過來看'], release: ['差 {c} 公分，老闆說沒掀不算', '{c} 公分，後面有人小聲說不是那個'] }, once: ['一次就猜中，老闆臉很臭', '十塊錢就中了，老闆說等一下，再一次'] },
    bg: '#0f2530',
    at: 57,          // 場景錨點與按鈕中心的高度（%）
    eye: [2, -18, 21],
    buttonArt(A) {
      const C = A.C;
      return {
        box: [-84, -86, 168, 160],
        svg: A.move(0, 40, .72, A.path('M-104 0 C-108 -96 -62 -134 0 -134 C62 -134 108 -96 104 0 C104 26 -104 26 -104 0Z', C.red) + A.path('M34 -128 C92 -110 108 -60 104 0 C104 14 70 18 40 19 C84 -30 74 -92 34 -128Z', 'url(#dk)') + A.path('M-70 -88 C-56 -112 -34 -120 -18 -120 L-30 -106 C-48 -102 -58 -90 -64 -78Z', C.paper))
          + A.path('M-78 26 C-40 46 40 46 78 26 L80 48 C40 68 -40 68 -80 48Z', C.yellow) + A.path('M-14 40 L0 58 L14 40Z', C.ink),
      };
    },
    props(A) {
      const C = A.C;
      let stars = '', bulbs = '', awn = '', cloth = '';
      for (let i = 0; i < 60; i++) stars += A.oval(A.rnd(-1000, 1000), A.rnd(-1000, -330), 2.5, 2.5, C.cream);
      for (let i = -13; i < 13; i++) awn += A.path(`M${i * 78} -352 h78 V-262 a39 30 0 0 1 -78 0Z`, i % 2 ? C.red : C.paper);
      for (let i = -12; i <= 12; i++) bulbs += A.line(`M${i * 84} -236 V-214`, 4) + A.oval(i * 84, -200, 13, 15, i % 3 ? C.yellow : C.paper);
      for (let i = -14; i < 14; i++) cloth += A.path(`M${i * 72} 116 h72 V178 l-36 34 l-36 -34Z`, i % 2 ? C.teal : C.cream);
      const lantern = (x, y, s) => A.line(`M${x} ${y - 90} V${y}`, 4) + A.shaded(`M${x - 34} ${y} C${x - 58} ${y + 28} ${x - 58} ${y + 62} ${x - 34} ${y + 90} H${x + 34} C${x + 58} ${y + 62} ${x + 58} ${y + 28} ${x + 34} ${y}Z`, C.red, x + 16) + A.box(x - 32, y - 8, 64, 12, C.yellow) + A.box(x - 32, y + 86, 64, 12, C.yellow) + A.text(x, y + 60, 40, s, C.yellow);
      return A.back(A.box(-1000, -1000, 2000, 2000, C.night) + stars + A.oval(-420, -470, 52, 52, C.yellow) + A.oval(-398, -484, 46, 46, C.night)
        + A.skyline(-1000, -60, [[130, 250], [90, 180], [150, 300], [110, 210], [140, 270], [100, 190], [150, 240], [130, 310], [90, 200], [150, 260], [110, 180], [140, 290], [120, 220], [150, 260], [140, 210], [130, 250]], C.sea, C.yellow)
        + A.box(-1000, -262, 2000, 360, C.wood) + `<rect x="-1000" y="-262" width="2000" height="360" fill="url(#dk)" opacity=".28"/>` + awn + A.box(-1000, -364, 2000, 16, C.ink) + bulbs
        + lantern(-330, -178, '猜') + lantern(330, -178, '杯')
        + A.box(-600, -170, 170, 128, C.paper, 6) + A.text(-515, -118, 34, '猜一次', C.ink) + A.text(-515, -68, 38, '10 元', C.red)
        + A.box(430, -90, 190, 12, C.ink) + A.iconAt('fish', 470, -128, 70) + A.iconAt('gem', 546, -126, 62)
        + A.box(-1000, 44, 2000, 74, C.yellow) + A.box(-1000, 44, 2000, 9, C.paper) + A.box(-1000, 116, 2000, 900, C.red) + cloth);
    },
    // 杯子在按鈕前面、手後面
    front(A) {
      const C = A.C, cup = A.put([-112, -174, 224, 250], A.move(0, -34, 1, A.shaded('M-66 -122 H66 L96 96 H-96Z', C.teal, 34) + A.path('M-74 -66 H74 L81 -18 H-81Z', C.yellow) + A.path('M34 -66 H74 L81 -18 H34Z', 'url(#dk)') + A.box(-72, -130, 144, 16, C.ink, 7) + A.box(-104, 86, 208, 18, C.ink, 9) + A.line('M-46 -106 L-60 -78 M-66 2 L-74 66', 8, C.paper)));
      return `<div class="cu-cup mv">${cup}</div>`.repeat(3);
    },
    button: { label: '' },
    aim: true,
    secret: true,    // 播報和提示不能洩漏是哪一個
    holdTime: 1.7,
    hint: '先看清楚它躲在哪裡',
    bonus: { label: '不等它偷看就找到', check: c => !c.data.peeked },
    chant: '按下去！',
    lines: {
      early: ['手怎麼縮回去了', '先掀再說啊'],
      angry: ['我珍奶喝完了', '老闆要收攤了喔'],
      bored: ['我記得是左邊', '我也忘了', '（吃臭豆腐）', '老闆手好快', '要不要買一杯珍奶', '是中間啦'],
      hope: ['就是那個！', '確定嗎', '我覺得是旁邊', '（屏住呼吸）'],
      miss: ['是這個嗎', '翻翻看！'],
      sad: ['啊～～～', '空的！', '十塊錢沒了', '我就說是旁邊'],
      ready: ['在這裡！！', '按！', '快按，不要讓它再躲'],
      cheer: ['猜中了！！', '老闆關門！', '再來一次！', '給它一杯珍奶'],
    },
    init(c) {
      const d = c.data;
      d.far = Math.min(SLOT, c.stage.clientWidth / 2 / c.vmin() - 15);
      d.cups = [...c.stage.querySelectorAll('.cu-cup')];
      d.x = [-1, 0, 1];                 // 每個杯子目前在哪（-1 左、0 中、1 右）
      d.y = [0, 0, 0]; d.up = [1, 1, 1];   // up：1 掀開、0 蓋住
      d.hit = 1;                        // 按鈕在第幾個杯子
      d.mode = 'show'; d.left = 1.8; d.swaps = c.hard ? 7 : 5; d.sec = SWAP * (c.hard ? .78 : 1); d.over = 0; d.wait = 0; d.peek = 0; d.open = -1;
      this.lay(c);
    },
    lay(c) {
      const d = c.data, v = c.vmin();
      d.cups.forEach((el, i) => {
        const u = d.up[i], side = d.x[i] > .5 ? 1 : d.x[i] < -.5 ? -1 : 1;
        // 蓋住前整排舉高；猜的時候往旁邊翻開
        const flip = d.open === i || d.mode === 'found';
        const pop = i === d.hit ? d.peek : 0;
        el.style.transform = `translate(${d.x[i] * d.far + (flip ? side * u * 22 : pop * 2)}vmin,${d.y[i] - (flip ? -u * 1 : u * 22) - pop * 5}vmin) rotate(${flip ? side * u * 74 : pop * 9}deg)`;
        el.style.zIndex = d.y[i] > 0 ? 2 : 1;
      });
      c.off.x = d.x[d.hit] * d.far * v;
      c.off.y = d.y[d.hit] * v;
    },
    swap(c) {
      const d = c.data, a = c.rnd(0, 3) | 0, b = (a + 1 + (c.rnd(0, 2) | 0)) % 3;
      // 隔一次一定換到有按鈕的那個，不然等於沒洗
      const pair = d.swaps % 2 && a !== d.hit && b !== d.hit ? [d.hit, b] : [a, b];
      d.pair = pair; d.from = pair.map(i => d.x[i]); d.left = d.sec; d.swaps--;
      c.sfx.tick();
    },
    update(c, dt) {
      const d = c.data;
      if (c.state === 'pressed' || !c.playing) { this.lay(c); return; }
      const ease = (i, to, k) => { d.up[i] += (to - d.up[i]) * Math.min(1, dt * k); };
      this.hint = d.mode === 'pick' ? '長按伸手，移到你猜的杯子' : d.mode === 'found' ? '它在這裡！長按伸手' : '先看清楚它躲在哪裡';
      d.left -= dt;
      if (d.mode === 'show') {                           // 給大家看清楚在哪，再一起蓋下去
        if (d.left < .45) [0, 1, 2].forEach(i => ease(i, 0, 11));
        if (d.left <= 0) { d.up = [0, 0, 0]; d.open = -1; d.mode = 'mix'; c.sfx.click(); this.swap(c); }
      } else if (d.mode === 'mix') {
        const k = Math.min(1, 1 - d.left / d.sec), e = k * k * (3 - 2 * k), [a, b] = d.pair;
        d.x[a] = d.from[0] + (d.from[1] - d.from[0]) * e; d.x[b] = d.from[1] + (d.from[0] - d.from[1]) * e;
        d.y[a] = Math.sin(e * Math.PI) * 7; d.y[b] = -Math.sin(e * Math.PI) * 6;
        if (k >= 1) {
          d.x[a] = d.from[1]; d.x[b] = d.from[0]; d.y = [0, 0, 0];
          if (d.swaps > 0) this.swap(c);
          else { d.mode = 'pick'; d.wait = 0; c.setHint('換好了！移到你猜的杯子'); }
        }
      } else if (d.mode === 'pick') {
        d.wait += dt;
        // 等太久，按鈕自己掀杯子偷看
        if (d.wait > 5.5 && !c.holding) { d.wait = 2.5; d.peekT = .9; d.peeked = true; c.btnSay(c.pick(['噓……我在這裡', '（偷看）', '你是不是忘了'])); c.report('peekout'); }
        d.peekT = Math.max(0, (d.peekT || 0) - dt);
        const near = c.state === 'reaching' && c.holding && c.p > .8 ? [0, 1, 2].findIndex(i => Math.abs(c.armX - c.stage.clientWidth / 2 - d.x[i] * d.far * c.vmin()) < 11 * c.vmin()) : -1;
        if (near >= 0 && near === d.at) d.over += dt; else { d.over = 0; d.at = near; }
        if (near >= 0 && d.over > .4) {
          d.open = near; d.over = 0; d.peekT = 0;
          c.sfx.boing();
          if (near === d.hit) { d.mode = 'found'; d.fix = .3; d.fixTo = (c.armX - c.stage.clientWidth / 2) / c.vmin() / d.far; c.btnSay(c.pick(['被你找到了！', '你怎麼知道', '終於！'])); c.setHint('找到了！繼續按住……'); }
          else {
            d.mode = 'wrong'; d.left = 1.1;
            c.report('empty', { where: WHERE[Math.round(d.x[near]) + 1] });
            c.fail(); c.lock();
            c.setHint('空的！放開，看清楚它在哪');
          }
        }
      } else if (d.mode === 'wrong') {                   // 翻開空杯，再公布答案，重新洗
        ease(d.open, 1, 12);
        if (d.left < .75) { d.mode = 'reveal'; }
      } else if (d.mode === 'reveal') {
        ease(d.hit, .55, 10);
        if (d.left < 0) { d.mode = 'close'; d.left = .35; }
      } else if (d.mode === 'close') {
        [0, 1, 2].forEach(i => ease(i, 0, 12));
        if (d.left <= 0) { d.up = [0, 0, 0]; d.open = -1; d.mode = 'mix'; d.swaps = 3; d.sec = SWAP; c.setHint('看清楚……'); this.swap(c); }
      } else if (d.mode === 'found') {
        ease(d.hit, 1, 12);
        if ((d.fix -= dt) > 0) d.x[d.hit] += (d.fixTo - d.x[d.hit]) * Math.min(1, dt * 14);   // 按鈕自己挪到指尖下面
      }
      if (d.mode !== 'pick' && d.mode !== 'found') c.busy();
      d.peek += ((d.peekT > 0 ? 1 : 0) - d.peek) * Math.min(1, dt * 12);
      // 還沒洗完，或還沒翻開杯子，手先停住
      if (c.holding && c.state === 'reaching') {
        if (d.mode !== 'pick' && d.mode !== 'found' && c.p > .07) { c.speed = 0; if (!d.told) { d.told = true; c.setHint('還沒換完，先看清楚！'); } }
        else if (d.mode === 'pick' && c.p > .84) { c.speed = 0; if (d.at < 0 && !d.told) { d.told = true; c.setHint('移到杯子正上方'); } }
        else if (d.mode === 'found' && d.fix > 0) c.speed = 0;
      } else d.told = false;
      this.lay(c);
    },
    endings: [
      ['jar', '猜中了！獎品是一個塑膠杯，就桌上那種。'],
      ['gem', '猜中了！老闆說獎品發完了，給你一包面紙。'],
      ['fish', '猜中了！它說杯子裡都是珍奶味。'],
      ['drink', '猜中了！你花了三十塊，贏到一個十塊的杯子。', '猜錯兩次以上，再猜中', c => c.fails >= 2],
    ],
    onPress(c) {
      c.sfx.ding();
      return { html: c.ending().html };
    },
    css: `
[data-scene=cups] #btnWrap{width:17vmin;height:15vmin;top:57%}
.cu-cup{will-change:transform;position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0}
`,
  });
})();
