// 大力士：按鈕有肌肉，會把手頂回來。手碰到之後要一直點，壓過它的力氣才算按下去。
(function () {
  const PUSH = .115, BACK = .22;   // 每點一下加多少、每秒被頂回多少（失手一次後它會放水）
  PIN.register({
    id: 'strong',
    music: { bpm: 126, wave: 'sawtooth', root: 196, bass: [0, null, 7, null, 0, null, 7, null, 5, null, 12, null, 7, null, 2, null], lead: [12, 14, 16, null, 12, null, 16, null, 17, null, 14, null, 16, 14, 11, null], hat: true },
    voice: { pitch: .75, shift: .85 },   // 這一關是誰在叫
    title: '大力士按鈕',
    subtitle: '到現在沒人按得動它。票都賣完了，換你。',
    steps: [['hold', '按住不放'], ['up', '碰到就放開'], ['tap', '一直狂點']],
    cue: c => c.state === 'ready' ? 'mash' : '',
    gauge: c => c.data.force,
    tip: '手碰到按鈕之後，一直點！它會頂回來',
    live: { who: '手', many: '比力氣，一直點', place: '馬戲團帳篷', open: '馬戲團老闆說按得動就退票，到現在沒退過',
    news: { idle: ['{s} 秒了，爆米花賣到第二輪', '{s} 秒，大力士說他可以等，他沒事'], release: ['差 {c} 公分，大力士打了個哈欠', '{c} 公分，老闆說這樣不能退票'] }, once: ['大力士輸了，說昨天沒睡好', '一口氣壓到底，後面賣爆米花的都停下來看'] },
    at: 47,          // 場景錨點與按鈕中心的高度（%）
    eye: [4, -30, 25],
    buttonArt(A) {
      const C = A.C, skin = '#f0a868';
      const arm = A.path('M70 0 C110 -26 150 -10 168 8 C182 -20 172 -60 160 -86 C176 -112 216 -106 218 -76 C222 -20 226 30 196 52 C156 66 110 60 76 44Z', skin) + A.oval(188, -104, 27, 24, skin) + A.line('M172 -116 h30 M176 -102 h28', 4) + A.line('M118 6 q22 -16 40 6', 4);
      return {
        box: [-226, -136, 452, 224],
        svg: arm + `<g transform="scale(-1 1)">${arm}</g>` + A.move(0, 57, 1, A.path('M-104 0 C-108 -96 -62 -134 0 -134 C62 -134 108 -96 104 0 C104 26 -104 26 -104 0Z', C.red) + A.path('M34 -128 C92 -110 108 -60 104 0 C104 14 70 18 40 19 C84 -30 74 -92 34 -128Z', 'url(#dk)') + A.path('M-70 -88 C-56 -112 -34 -120 -18 -120 L-30 -106 C-48 -102 -58 -90 -64 -78Z', C.paper))
          + A.path('M4 22 C-10 4 -34 6 -46 20 C-54 28 -66 24 -70 14 C-72 40 -30 48 4 32 C38 48 80 40 78 14 C74 24 62 28 54 20 C42 6 18 4 4 22Z', C.ink) + A.box(-104, 56, 208, 20, C.yellow, 6) + A.oval(0, 66, 17, 15, C.paper),
      };
    },
    props(A) {
      const C = A.C;
      let tent = '';
      for (let i = -12; i < 12; i++) tent += A.path(`M0 -620 L${i * 130} -160 L${i * 130} 170 H${i * 130 + 65} V-160 Z`, C.teal);
      let flags = '';
      for (let i = -8; i <= 8; i++) flags += A.path(`M${i * 90 - 34} -236 H${i * 90 + 34} L${i * 90} -186Z`, [C.red, C.yellow, C.sea][(i + 9) % 3]);
      const lab = (y, t) => A.box(324, y - 14, 16, 5, C.paper) + A.text(286, y, 20, t, C.ink);
      return A.back(A.box(-1000, -1000, 2000, 2000, C.paper) + tent + A.line('M-1000 -238 H1000', 6) + flags + A.box(-1000, 166, 2000, 840, C.wood) + A.box(-1000, 160, 2000, 12, C.ink) + A.oval(0, 214, 420, 44, C.sand)
        + A.shaded('M-150 74 H150 L186 226 H-186Z', C.sea, 90) + [-124, -62, 0, 62, 124].map(x => A.path(`M${x - 16} 88 H${x + 16} L${x * 1.18} 212Z`, C.yellow)).join('') + A.box(-164, 66, 328, 18, C.red, 4)
        + A.shaded(A.rrect(324, -190, 62, 390, 8), C.red, 366) + A.box(344, -176, 22, 350, C.night, 4) + A.oval(355, -206, 34, 30, C.ink) + A.oval(355, -210, 32, 28, C.yellow) + A.box(300, 196, 110, 26, C.ink, 4)
        + A.box(254, -150, 58, 318, C.paper, 4) + lab(-120, '世界') + lab(-30, '厲害') + lab(60, '普通') + lab(146, '嬰兒')
        + A.move(-318, 30, 1, A.box(-9, -20, 18, 170, C.ink) + A.box(-84, -96, 168, 96, C.yellow, 6) + A.text(0, -56, 24, '力氣挑戰') + A.text(0, -22, 20, '0 人成功', C.red)))
        + '<div class="st-puck"></div>';
    },
    readyLimit: 4,
    during: c => c.data.back && c.state !== 'ready' ? '先按住不放，碰到再狂點' : '',   // 剛被頂回來的人多半還在連點
    beat: true,     // 碰到按鈕後，群眾改由這裡喊
    bonus: { label: '從第一下算起，4 秒內壓倒它', check: c => c.data.took < 4 },
    lines: {
      early: ['還沒開始比耶', '怕了喔'],
      angry: ['爆米花要退錢', '下一場是狗跳火圈'],
      bored: ['我阿公按過，沒動', '爆米花都吃完了', '它一直在秀肌肉', '你有在健身嗎', '（按摩你的肩膀）'],
      hope: ['要比力氣了！', '深呼吸', '用全身的力量！'],
      sad: ['啊～～～', '被頂回來了！', '它根本沒用力', '再來一次！'],
      tired: ['不能停啊！', '啊～～～', '手痠了嗎'],
      ready: ['一直點！', '壓它！！', '用力！！'],
      cheer: ['壓倒了！！', '世界冠軍！', '它哭了！', '太強了吧'],
    },
    init(c) { Object.assign(c.data, { force: 0, top: 0, since: 0, took: 99, back: false, half: false, shout: 0 }); },
    update(c, dt) {
      const d = c.data;
      if (c.state !== 'pressed') {
        if (c.state === 'ready' && d.force > 0) {
          d.force = Math.max(0, d.force - dt * (c.fails ? BACK * .6 : c.hard ? BACK * 1.7 : BACK));
          d.since += dt;
          if ((d.shout -= dt) <= 0) { d.shout = .45; c.bubbleEl(c.pick(c.people).el, c.pick(['用力！', '壓！', '嘿咻！', '快點點！'])); c.sfx.chant(); }
          // 開始比力氣之後整個被頂回來就算失手（剛點第一下不算）
          if (d.force === 0 && d.since > 1.2) {
            d.top = 0; d.since = 0; d.half = false;
            c.report('pushed');
            c.btnSay(c.pick(['哼。', '就這樣？', '我還沒用力']));
            c.sfx.boing();
            c.nudge(-.25, null);
            d.back = true;
            c.fail(); c.lock();
            c.setHint('被頂回來了！先按住不放，碰到再狂點');
          }
        } else if (c.state !== 'ready') { d.force = d.top = d.since = 0; d.half = false; }
        if (c.state === 'ready' && d.force === 0) c.setHint(c.holding ? '放開，然後一直點！' : '一直點！');
      }
      const f = c.state === 'pressed' ? 1 : d.force;
      c.off.y = f * 4.4 * c.vmin();
      c.off.r = f > 0 && f < 1 ? Math.sin(c.t * 46) * (1 + f * 2.5) : 0;
      c.jitter = f * 5;
      c.$('.st-puck').style.transform = `translateY(${-f * 38}vmin)`;
    },
    onTap(c) {
      const d = c.data;
      c.stay();
      d.force = Math.min(1, d.force + PUSH);
      d.top = Math.max(d.top, d.force);
      c.sfx.note(1 + Math.floor(d.force * 5));
      if (d.force > .5 && !d.half) { d.half = true; c.report('push', { pct: Math.round(d.force * 100) }); c.btnSay(c.pick(['等、等一下', '你吃了什麼', '嗚……'])); }
      c.setHint(d.force < .3 && d.since > 2 ? '太慢了，再點快一點！' : d.force < .5 ? '一直點！不要停！' : '快壓倒它了！');
      if (d.force >= 1) { d.took = d.since; return true; }
      return false;
    },
    endings: [
      ['dumbbell', '噹！它輸了，問你平常練哪裡。'],
      ['pie', '噹！它說它今天沒吃早餐，不算。'],
      ['star', '噹！老闆把牌子上的 0 擦掉，寫了 1。字很醜。'],
      ['bolt', '噹！鐘飛出去，砸破隔壁攤的水球。老闆要你賠。', '3 秒內壓倒它', c => c.data.took < 3],
    ],
    onPress(c) {
      c.sfx.ding();
      return { html: `${c.ending().html}<p>你花了 ${c.data.took.toFixed(1)} 秒壓倒它。</p>` };
    },
    css: `
[data-scene=strong] #btnWrap{width:22vmin;height:19vmin;top:47%}
.st-puck{position:absolute;left:41.5vmin;top:17.5vmin;width:5.8vmin;height:2.8vmin;background:#fff6e2;box-shadow:0 0 0 .5vmin #17323d}
`,
  });
})();
