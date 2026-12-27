// 夾娃娃機：爪子自己左右移動，玩家只決定什麼時候長按放下去（不能拖動）。
// 按鈕戴著耳朵假裝是娃娃，很想被夾走；沒夾到時會自己往爪子那邊跳一步。
(function () {
  const TOYS = [['小熊', -262], ['兔子', -150], ['小雞', -34], ['青蛙', 84], ['小豬', 198], ['小熊', 306]];
  PIN.register({
    id: 'claw',
    music: { bpm: 128, wave: 'square', root: 220, bass: [0, null, 7, null, 0, null, 7, null, 5, null, 9, null, 7, null, 4, null], lead: [12, null, null, 16, null, null, 19, null, null, 16, null, null, 14, null, 11, null], hat: true },
    voice: { pitch: 1.3, shift: 1.12 },   // 這一關是誰在叫
    early: '爪子還沒到底！按久一點',
    title: '夾娃娃機',
    subtitle: '最後一枚十元硬幣。它戴上耳朵，假裝自己是娃娃。',
    steps: [['look', '等爪子到上方'], ['hold', '按住放下爪子'], ['tap', '放開再點']],
    cue: c => c.state === 'idle' && !c.tell ? 'look' : c.state !== 'idle' || Math.abs(Math.sin(c.data.ph + .25) * c.data.far - c.data.x) < 6 ? '' : 'wait',   // 提早 0.2 秒喊，留時間反應
    step: c => c.holding ? 1 : 0,
    during: c => c.holding ? '繼續按住，爪子放下去了' : c.state !== 'idle' || !c.tell || c.t < 2.5 ? '' : Math.abs(Math.sin(c.data.ph + .25) * c.data.far - c.data.x) < 6 ? '就是現在，按住！' : '等爪子移到它上面',
    tip: '爪子會自己左右移動。到它正上方時按住，爪子就會放下去',
    live: { who: '爪子', place: '捷運站旁的娃娃機店', open: '娃娃機裡混進一顆按鈕，它說它是熊',
    news: { idle: ['{s} 秒了，店員來擦了一次玻璃', '{s} 秒，爪子自己晃到快睡著'], release: ['剩 {c} 公分爪子就上去了，十塊沒了', '差 {c} 公分，隔壁機台夾到了'] }, once: ['十塊錢就夾到，旁邊的人投了三百', '一次就夾到，老闆出來看是誰'] },
    bg: '#e8462f',
    at: 58,          // 場景錨點與按鈕中心的高度（%）
    tool: 'claw',
    rest: 36,        // 爪子平常停在按鈕上方幾 vmin（直式畫面才不會停在介面後面）
    eye: [2, -6, 23],
    buttonArt(A) {
      const C = A.C, ear = s => A.oval(s * 56, -58, 25, 25, C.wood) + A.oval(s * 56, -56, 13, 13, C.sand);
      return {
        box: [-98, -90, 196, 172],
        svg: ear(-1) + ear(1) + A.move(0, 58, .84, A.path('M-104 0 C-108 -96 -62 -134 0 -134 C62 -134 108 -96 104 0 C104 26 -104 26 -104 0Z', C.red) + A.path('M34 -128 C92 -110 108 -60 104 0 C104 14 70 18 40 19 C84 -30 74 -92 34 -128Z', 'url(#dk)') + A.path('M-70 -88 C-56 -112 -34 -120 -18 -120 L-30 -106 C-48 -102 -58 -90 -64 -78Z', C.paper))
          + A.line('M-52 -46 Q0 -72 52 -46', 7, C.wood) + A.line('M-58 38 L-42 54 M-42 38 L-58 54', 5, C.paper) + A.path('M58 30 L92 22 L96 52 L62 58Z', C.paper) + A.text(78, 47, 17, '按', C.red),
      };
    },
    // 一隻娃娃：身體、頭、耳朵，閉著眼睛睡
    toy(A, kind, x, y, k) {
      const C = A.C, col = { 小熊: C.wood, 兔子: C.paper, 小雞: C.yellow, 青蛙: C.teal, 小豬: '#e98b5b' }[kind];
      const ears = {
        小熊: A.oval(-32, -78, 17, 17, col) + A.oval(32, -78, 17, 17, col),
        兔子: A.oval(-18, -106, 13, 36, col) + A.oval(18, -106, 13, 36, col) + A.oval(-18, -104, 5, 24, C.red) + A.oval(18, -104, 5, 24, C.red),
        小雞: A.path('M-8 -92 L0 -114 L10 -92Z', C.red),
        青蛙: A.oval(-24, -84, 16, 16, col) + A.oval(24, -84, 16, 16, col),
        小豬: A.path('M-42 -70 L-36 -100 L-12 -86Z M42 -70 L36 -100 L12 -86Z', col),
      }[kind];
      const nose = { 小雞: A.path('M-10 -44 H10 L0 -30Z', C.red), 小豬: A.oval(0, -38, 15, 11, C.red) + A.oval(-5, -38, 2.5, 4, C.ink) + A.oval(5, -38, 2.5, 4, C.ink), 青蛙: A.line('M-20 -38 Q0 -24 20 -38', 4) }[kind] || A.oval(0, -42, 6, 5, C.ink);
      return A.move(x, y, k, A.shaded('M-46 60 C-52 0 -30 -20 0 -20 C30 -20 52 0 46 60Z', col, 16) + ears + A.shaded('M-46 -52 C-46 -104 46 -104 46 -52 C46 -10 -46 -10 -46 -52Z', col, 20) + A.line('M-26 -54 q7 7 14 0 M12 -54 q7 7 14 0', 4) + nose);
    },
    props(A) {
      const C = A.C;
      let dotsBg = '', bulbs = '';
      for (let j = 0; j < 4; j++) for (let i = -5; i <= 5; i++) dotsBg += A.move(i * 74 + (j % 2) * 37, -300 + j * 84, .5, A.path('M0 -22 L6 -6 L22 -6 L9 4 L14 20 L0 10 L-14 20 L-9 4 L-22 -6 L-6 -6Z', j % 2 ? C.cream : C.yellow));
      for (let i = -9; i <= 9; i++) bulbs += A.oval(i * 44, -388, 10, 10, i % 2 ? C.yellow : C.paper);
      const side = x => A.shaded(`M${x - 250} -420 H${x + 250} V420 H${x - 250}Z`, x < 0 ? C.yellow : C.sea, x + 150) + A.box(x - 210, -350, 420, 480, C.night) + this.toy(A, '兔子', x - 110, 70, 1.05) + this.toy(A, '青蛙', x + 10, 70, 1.05) + this.toy(A, '小雞', x + 120, 70, 1.05) + A.line(`M${x} -350 V-190`, 7, C.sand) + A.path(`M${x - 34} -190 H${x + 34} L${x + 44} -140 L${x + 30} -168 H${x - 30} L${x - 44} -140Z`, C.sand);
      return A.back(A.box(-1000, -1000, 2000, 2000, C.red) + A.box(-1000, 420, 2000, 600, C.wood) + side(-700) + side(700)
        + A.box(-430, -1000, 860, 1500, C.ink) + A.box(-410, -420, 820, 64, C.red) + bulbs + A.box(-392, -356, 784, 500, C.sea) + dotsBg + A.box(-392, -356, 784, 20, C.sand)
        + TOYS.map(([kind, x], i) => this.toy(A, kind, x, 66 - (i % 2) * 14, 1.12)).join('')
        + A.box(-430, 144, 860, 330, C.red) + A.box(-430, 144, 860, 14, C.paper));
    },
    // 前排娃娃與玻璃反光，擋住按鈕的下半身
    front(A) {
      const C = A.C;
      return A.put([-440, 20, 880, 380], [['小豬', -330], ['小雞', -214], ['小熊', -96], ['兔子', 22], ['小豬', 140], ['青蛙', 256], ['小雞', 350]].map(([k, x], i) => A.clip('cw' + i, A.box(-440, 20, 880, 128, '#fff'), this.toy(A, k, x, 166 + (i % 2) * 8, 1))).join('')
        + A.box(-430, 144, 860, 18, C.paper) + A.box(-70, 186, 140, 96, C.ink, 8) + A.text(0, 246, 34, '取物口', C.paper) + A.oval(-200, 226, 34, 34, C.yellow) + A.oval(-200, 226, 18, 18, C.ink) + A.box(150, 196, 110, 66, C.paper, 6) + A.text(205, 240, 30, '10 元', C.red));
    },
    button: { label: '' },
    aim: true,
    auto: true,      // 手自己走，不能拖動
    secret: true,
    holdTime: 1.25,
    retractTime: .9,
    hint: '等爪子移到它正上方，再按住',
    bonus: { label: '在它換位置之前夾到', check: c => !c.data.moved },
    chant: '夾！',
    lines: {
      early: ['爪子上去了', '按久一點啦'],
      angry: ['換我了吧', '我後面還要趕捷運'],
      bored: ['我已經投了三百塊', '爪子很鬆', '（搖機台）', '右邊那台比較好夾', '就是現在……過了'],
      hope: ['下去了下去了', '有機會！', '不要晃'],
      sad: ['啊～～～', '又掉了！', '爪子太鬆了啦', '再換十塊！'],
      ready: ['碰到了！！', '夾！', '夾住它'],
      cheer: ['夾到了！！', '老闆在哭', '一次入魂！', '它好像很開心'],
    },
    init(c) {
      const d = c.data;
      d.far = Math.min(32, c.stage.clientWidth / 2 / c.vmin() - 12);
      d.ph = c.rnd(0, 6.28); d.claw = 0; d.hop = 0; d.wait = 4; d.moved = 0;
      d.x = d.to = c.pick([-1, 1]) * c.rnd(.25, .75) * d.far;
      c.off.x = d.x * c.vmin();
    },
    update(c, dt) {
      const d = c.data, v = c.vmin();
      if (c.state === 'idle') { d.ph += dt * (1.75 + Math.min(.45, c.t * .03) + (c.hard ? .5 : 0)); d.claw = Math.sin(d.ph) * d.far; }   // 越等越快
      c.steer(d.claw * v);
      // 等太久它自己換位置：跳到另一邊去
      if (c.playing && c.state === 'idle' && d.hop <= 0 && (d.wait -= dt) <= 0) {
        d.wait = c.hard ? 2.4 : 3.4; d.moved++;
        d.from = d.x; d.to = -Math.sign(d.x || 1) * c.rnd(.2, .8) * d.far; d.hop = 1;
        c.btnSay(c.pick(['這邊好像比較好夾', '借過借過', '那隻熊在擠我']));
        c.sfx.boing();
      }
      // 往爪子那邊跳一步
      if (d.hop > 0) { d.hop = Math.max(0, d.hop - dt * 2.2); d.x = d.to + (d.from - d.to) * d.hop; }
      c.off.x = d.x * v;
      c.off.y = c.state === 'pressed' ? 0 : -Math.sin(d.hop * Math.PI) * 9 * v;
      c.off.r = c.state === 'idle' ? Math.sin(c.t * 5) * 3 : 0;   // 忍不住扭來扭去
      if (c.playing && c.state === 'reaching' && c.holding && !c.onTarget && c.p >= .85) {
        const at = d.claw * 8, toy = TOYS.reduce((a, b) => Math.abs(b[1] - at) < Math.abs(a[1] - at) ? b : a)[0];
        c.report('grab', { what: toy });
        c.sfx.boing();
        c.fail(); c.lock();
        c.setHint(`${toy}又掉了！放開再試`);
        c.btnSay(c.pick(['這邊這邊！', '我才是娃娃', '選我！']));
        d.from = d.x; d.to = d.x + (d.claw - d.x) * .4; d.hop = 1;
      }
    },
    endings: [
      ['heart', '夾到了！它把耳朵拿下來還給小熊，說謝謝借我。'],
      ['paper', '夾到了！標籤寫：三歲以下不適用，手洗。'],
      ['star', '夾到了！旁邊的小孩在哭，他本來要夾這隻。'],
      ['pie', '夾到了！老闆說你早講，我直接拿給你。', '夾錯三次以上，再夾到它', c => c.fails >= 3],
    ],
    onPress(c) {
      c.sfx.ding();
      return { html: c.ending().html };
    },
    css: `
[data-scene=claw] #btnWrap{width:21vmin;height:18vmin;top:58%}
`,
  });
})();
