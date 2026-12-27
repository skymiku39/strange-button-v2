// 老師說：按鈕是代課老師。它會一直喊「按！」，但只有喊「老師說，按！」的時候才能按。
// 考的不是手快，是忍得住。每一句停留的時間都差不多，不能只看它有沒有開口。
(function () {
  const SAY = 1.25, REAL = 1.5, GAP = .45;   // 假口令、真口令各停幾秒、兩句之間空幾秒
  const TRICKS = ['按！', '快按！', '同學說，按！', '老帥說，按！', '校長說，按！', '老師說，不要按！', '老師的狗說，按！', '老師說謊，按！', '他說老師說，按', '老師沒說，按！'];
  PIN.register({
    id: 'simon',
    music: { bpm: 96, root: 261.6, bass: [0, null, null, null, 7, null, null, null, 5, null, null, null, 7, null, null, null], lead: [null, null, 12, null, null, null, 16, null, null, null, 14, null, null, null, 11, null] },
    voice: { pitch: 1.55, shift: 1.25 },   // 這一關是誰在叫
    title: '老師說',
    subtitle: '今天的代課老師是一顆按鈕。你坐第一排。',
    steps: [['hold', '按住不放'], ['up', '碰到就放開'], ['tap', '老師說才點']],
    cue: c => c.state !== 'ready' ? '' : c.fails >= 2 && c.data.on && c.data.real ? 'tap' : 'look',   // 哪句是真的要自己看；失手兩次才直接講
    cueDy: 27,   // 指令牌讓開老師說的那句話
    tip: '手先停在按鈕上。字卡寫「老師說，按！」才可以點，別的都不算',
    live: { who: '手', place: '三年二班的教室', open: '三年二班上課中，老師說話要聽清楚',
    news: { idle: ['{s} 秒了，後排傳紙條傳了三輪', '{s} 秒，教室外面主任走過去了'], release: ['差 {c} 公分，老師在黑板上畫了一撇', '{c} 公分，隔壁同學幫他捏一把冷汗'] }, once: ['一次都沒被騙，老師準備好的梗沒用完', '一次就按對，隔壁同學想抄他的'] },
    at: 55,          // 場景錨點與按鈕中心的高度（%）
    eye: [4, -14, 25],
    buttonArt(A) {
      const C = A.C;
      return {
        box: [-116, -136, 232, 222],
        svg: A.move(0, 72, 1, A.path('M-104 0 C-108 -96 -62 -134 0 -134 C62 -134 108 -96 104 0 C104 26 -104 26 -104 0Z', C.red) + A.path('M34 -128 C92 -110 108 -60 104 0 C104 14 70 18 40 19 C84 -30 74 -92 34 -128Z', 'url(#dk)'))
          + A.path('M-52 46 L0 58 L-52 76Z M52 46 L0 58 L52 76Z', C.yellow) + A.oval(0, 60, 11, 10, C.yellow)
          + A.path('M-54 -62 C-50 -92 50 -92 54 -62 L48 -46 C30 -58 -30 -58 -48 -46Z', C.ink) + A.path('M0 -130 L112 -92 L0 -56 L-112 -92Z', C.ink) + A.path('M0 -122 L88 -92 L0 -64 L-88 -92Z', C.sea) + A.line('M0 -93 L84 -84 V-38', 5, C.yellow) + A.box(75, -42, 18, 22, C.yellow, 3),
      };
    },
    props(A) {
      const C = A.C, now = new Date(), chalk = (x, y, k, t) => A.text(x, y, k, t, '#d9e4d5');
      let floor = '';
      for (let i = -10; i <= 10; i++) floor += A.line(`M${i * 90} 196 L${i * 260} 1000`, 4, C.ink);
      const poster = (x, y, bg, name) => A.box(x - 52, y - 62, 104, 124, C.ink) + A.box(x - 56, y - 66, 104, 124, bg) + A.iconAt(name, x - 4, y - 4, 84);
      return A.back(A.box(-1000, -1000, 2000, 2000, C.yellow) + A.box(-1000, 60, 2000, 130, C.sand) + A.box(-1000, 54, 2000, 10, C.wood) + A.box(-1000, 188, 2000, 820, C.wood) + A.box(-1000, 184, 2000, 12, C.ink) + floor
        + A.box(-348, -302, 696, 306, C.ink, 4) + A.shaded('M-352 -310 H352 V-6 H-352Z', C.wood, 340) + A.box(-334, -292, 668, 268, '#1f5a50') + A.box(-334, -24, 668, 14, C.paper) + A.box(-240, -34, 46, 12, C.red, 4) + A.box(-180, -32, 30, 9, C.paper, 4)
        + chalk(-262, -250, 24, `${now.getMonth() + 1}月${now.getDate()}日`) + chalk(258, -250, 24, '值日生：你') + A.line('M-318 -232 H-206 M202 -232 H314', 3, '#d9e4d5')
        + chalk(-262, -60, 22, '按鈕＝？') + chalk(262, -60, 22, '不可以亂按')
        + poster(-440, -190, C.sea, 'egg') + poster(444, -190, C.red, 'fish') + poster(-600, -200, C.teal, 'plant') + poster(606, -200, C.paper, 'rocket')
        + A.oval(0, -352, 40, 40, C.ink) + A.oval(0, -352, 32, 32, C.paper) + A.line('M0 -352 V-374 M0 -352 L15 -346', 5)
        + A.shaded('M-230 92 H230 V330 H-230Z', C.teal, 170) + A.box(-250, 78, 500, 24, C.ink, 4) + A.box(-250, 72, 500, 18, C.paper, 4) + A.box(-196, 122, 150, 60, C.ink, 4) + A.box(-190, 126, 138, 50, C.sea, 4)
        + A.move(-176, 38, .72, A.iconAt('apple', 0, 0, 90)) + A.box(140, 56, 74, 16, C.red, 3) + A.box(148, 42, 62, 15, C.sea, 3));
    },
    waits: true,    // 本來就要停在按鈕上等，直播不催
    readyLimit: 9,
    beat: true,     // 口令由按鈕喊，群眾不喊口號，免得混在一起
    bonus: { label: '老師第一次說就按', check: c => c.data.round === 1 },
    chant: '老師好！',
    lines: {
      early: ['手舉好', '老師在看了'],
      angry: ['鐘都打過了', '我要跟我媽說'],
      bored: ['老師，他沒有伸手', '下課了沒', '我想上廁所', '（傳紙條）', '這題會考嗎'],
      hope: ['手放好了！', '要專心聽喔', '（坐好）'],
      sad: ['啊～～～', '老師沒有說！', '他被騙了！', '仔細聽啦'],
      tired: ['啊～～～', '老師生氣了'],
      ready: ['仔細聽…', '不要急', '（小聲）還沒'],
      cheer: ['答對了！！', '下課！！', '老師好～', '一百分！'],
    },
    init(c) { Object.assign(c.data, { round: 0, left: 0, say: '', real: false, t: .5, on: false, last: '', msg: '', msgT: 0, at: 0, react: 0 }); this.deal(c); },
    // 這一輪先騙幾次，才輪到真的
    deal(c) { const d = c.data; d.round++; d.left = 1 + (c.rnd(0, 3) | 0) + (d.round === 1 ? 1 : 0); d.pool = c.L.shuffle(TRICKS, Math.random); },
    update(c, dt) {
      const d = c.data;
      if (c.state === 'pressed' || !c.playing) { if (c.state === 'pressed') c.setBig(''); return; }
      d.msgT -= dt;
      if (c.state !== 'ready') { d.on = false; d.real = false; d.t = .7; c.setBig(''); return; }
      c.stay();
      if ((d.t -= dt) <= 0) {
        if (d.on) {                         // 這句說完了
          d.on = false; d.t = GAP; c.setBig('');
          if (d.real) {                     // 真口令沒按到
            d.real = false;
            c.report('ignored');
            c.fail();
            d.msg = '剛剛那句是真的！再等下一次'; d.msgT = 1.8;
            this.deal(c);
          }
        } else {
          d.on = true;
          d.real = d.left-- <= 0;
          d.say = d.real ? '老師說，按！' : d.pool.pop();
          d.t = (d.real ? REAL : SAY) * (c.hard ? .72 : 1);
          d.at = c.t;
          c.setBig(d.say);
          c.sfx.chant();
          c.off.r = c.rnd(-5, 5);
        }
      }
      c.off.y = d.on ? -Math.abs(Math.sin((c.t - d.at) * 9)) * Math.max(0, .5 - (c.t - d.at)) * 5 * c.vmin() : 0;
      c.setHint(c.holding ? '放開，看老師的字卡' : d.msgT > 0 ? d.msg : '出現「老師說，按！」才點');
    },
    onTap(c) {
      const d = c.data;
      if (d.on && d.real) { d.react = c.t - d.at; return true; }
      c.stay();
      if (!d.on) { c.btnSay(c.pick(['我還沒說話', '不要急', '手放好'])); return false; }   // 兩句中間點到不算
      c.report('fooled', { what: d.say.replace(/[！，]/g, '') });
      c.fail();
      c.btnSay(c.pick(['老師有說嗎？', '去後面罰站', '仔細聽！']));
      d.msg = `「${d.say}」不算！`; d.msgT = 1.8;
      d.on = false; d.t = 1; c.setBig('');
      return false;
    },
    endings: [
      ['run', '噹噹噹。下課。福利社的熱狗賣完了。'],
      ['star', '噹噹噹。老師在你手背蓋了一個乖寶寶章，洗不掉。'],
      ['apple', '噹噹噹。老師說功課是把這顆按鈕抄二十遍。'],
      ['scissors', '噹噹噹。老師說：「你，明天請家長來。」', '被騙兩次以上，再按到', c => c.fails >= 2],
    ],
    onPress(c) {
      c.off.r = 0; c.off.y = 0;
      c.sfx.ding();
      return { html: `${c.ending().html}<p>老師說完 ${c.data.react.toFixed(1)} 秒，你就按了。</p>` };
    },
    css: `
[data-scene=simon] #btnWrap{width:22vmin;height:18vmin;top:55%}
/* 口令是老師舉的字卡，要擋在手前面才看得到 */
[data-scene=simon] #big{top:calc(55% - 26vmin);width:max-content;white-space:nowrap;font-size:7.4vmin!important;letter-spacing:.04em;text-shadow:none}
[data-scene=simon] #big:not(:empty){color:#17323d;padding:1.2vmin 3.4vmin;background:#fff6e2;box-shadow:0 0 0 .7vmin #17323d,1.4vmin 1.4vmin 0 .7vmin #e8462f}
`,
  });
})();
