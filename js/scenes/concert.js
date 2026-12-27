// 安可：按鈕會跳舞，要跟著拍子點它六下。點一下不算按完（onTap），第六下才真的按下去。
(function () {
  const BEAT = .7, WINDOW = [.2, .2, .17, .15, .14, .14], NEED = 6;
  PIN.register({
    id: 'concert',
    music: { root: 110, pad: [0, 7, 15], amb: [900, .04] }   /* 節奏由 update 照拍子打，才會跟光圈對準 */,
    voice: { pitch: 1.2, shift: 1.1 },   // 這一關是誰在叫
    title: '安可',
    subtitle: '大家都在喊安可。要跟著拍子按它才算。',
    steps: [['hold', '按住不放'], ['up', '碰到就放開'], ['tap', '跟拍點六下']],
    cue: c => c.state === 'ready' ? 'beat' : '',
    gauge: c => c.data.hits / NEED,
    tip: '黃色光圈縮到貼住按鈕的那一刻點一下，一拍一下，點對六次',
    patience: { failCost: 6 },
    live: { who: '手', many: '跟著拍子點六下', place: '全球巡迴演唱會', open: '歌手唱完就跑了，全場喊安可喊到沒聲音',
    news: { idle: ['{s} 秒了，前排開始自己唱副歌', '{s} 秒，保全也跟著喊安可'], release: ['差 {c} 公分，鼓手鼓棒都舉起來了', '{c} 公分，燈光師白打了一次燈'] }, once: ['六拍全中，鼓手過來問他要不要入團', '六下都在拍子上，隔壁的人偷偷跟著他拍'] },
    at: 49,          // 場景錨點與按鈕中心的高度（%）
    eye: [0, 4, 27],
    buttonArt: A => ({
      box: [-116, -112, 232, 206],
      svg: A.line('M-86 0 C-96 -124 96 -124 86 0', 15, A.C.paper) + A.shaded(A.rrect(-74, -70, 148, 146, 34), A.C.red, 30) + A.path('M-58 -30 C-56 -48 -44 -58 -26 -58 L-30 -48 C-42 -46 -48 -38 -50 -28Z', A.C.paper)
        + A.shaded(A.rrect(-106, -30, 34, 72, 12), A.C.paper, -86) + A.shaded(A.rrect(72, -30, 34, 72, 12), A.C.paper, 92),
    }),
    props(A) {
      const C = A.C, beam = (c, cls) => A.put([-300, -520, 600, 1000], A.path('M-26 -510 H26 L290 470 H-290Z', c), 'cc-beam ' + cls);
      const amp = x => A.shaded(A.rrect(x, -170, 190, 380, 10), C.ink, x + 120, 'dr') + [[-78, 56], [82, 74]].map(([y, r]) => A.oval(x + 95, y, r, r, C.sea) + A.oval(x + 95, y, r * .72, r * .72, C.teal) + A.oval(x + 95, y, r * .28, r * .28, C.yellow)).join('');
      return A.back(A.box(-1000, -1000, 2000, 2000, C.night) + A.oval(0, 0, 330, 330, C.sea) + '<circle r="330" fill="url(#dr)" opacity=".5"/>')
        + beam(C.red, 'l') + beam(C.yellow, 'm') + beam(C.teal, 'r')
        + A.back(amp(-660) + amp(470) + A.box(-1000, 190, 2000, 900, C.ink) + A.box(-1000, 190, 2000, 12, C.red)
          + A.shaded(A.rrect(-352, -110, 704, 262, 14), C.sea, 230) + A.box(-352, 128, 704, 24, C.yellow)
          + [-288, -174, 174, 288].map((x, i) => A.shaded(A.rrect(x - 46, -46, 92, 92, 18), [C.yellow, C.teal, C.teal, C.yellow][i], x + 18)).join(''))
        + `<div class="cc-ring"></div><div class="cc-dots">${'<i></i>'.repeat(NEED)}</div>`;
    },
    readyLimit: 5,
    waits: true,
    beat: true,     // 碰到按鈕後，群眾改由這裡照拍子喊
    bonus: { label: '六拍連續，沒有漏拍', check: c => !c.data.skipped },
    lines: {
      early: ['先上來再說啊', '歌手在看你了'],
      angry: ['票很貴欸', '退票在哪裡辦'],
      bored: ['安可！', '安可～～', '我的手拍紅了', '末班車要開了', '再不唱我要自己唱了'],
      hope: ['要來了！', '準備——', '（舉起螢光棒）'],
      sad: ['啊～～～', '沒跟上！', '聽拍子啦', '你是音痴嗎'],
      ready: ['跟著拍！', '一、二！', '聽拍子！'],
      cheer: ['安可——！！', '再一首！！', '耶——！'],
    },
    init(c) { Object.assign(c.data, { hits: 0, last: null, beat: 0, skipped: false, told: false, msg: '', msgT: 0 }); },
    dots(c) { [...c.$('.cc-dots').children].forEach((e, i) => e.classList.toggle('on', i < c.data.hits)); },
    update(c, dt) {
      const d = c.data, ph = c.t / BEAT % 1, n = Math.floor(c.t / BEAT);
      const on = c.playing;
      // 光圈在每一拍縮到剛好貼住按鈕
      const ring = c.$('.cc-ring');
      ring.style.transform = `translate(-50%,-50%) scale(${2.1 - ph * 1.1})`;
      ring.style.opacity = on ? .25 + ph * .75 : 0;
      if (!on) { c.off.s = 1; c.off.r = c.off.y = 0; return; }
      const kick = Math.max(0, 1 - ph * 4);
      c.off.s = 1 + kick * .1;
      c.off.r = (n % 2 ? 1 : -1) * 7 * Math.cos(ph * Math.PI * .5);
      if (n !== d.beat) {
        d.beat = n;
        c.sfx.clap();
        c.sfx.synth([0, 0, 3, 5, 7, 5, 3, -2][n % 8]);
        if (c.state === 'ready') c.bubbleEl(c.pick(c.people).el, c.pick(['嘿！', '嘿！', '一！', '二！']));
      }
      d.msgT -= dt;
      if (c.state === 'ready') {
        d.told = true;
        c.setHint(d.msgT > 0 ? d.msg : d.hits ? `對！還有 ${NEED - d.hits} 拍` : c.holding ? '放開，跟著拍子點六下' : '跟著拍子點六下');
      }
      if (c.state === 'idle' && d.told) { d.told = d.skipped = false; d.hits = 0; d.last = null; this.dots(c); }
    },
    // 回傳 true 才會真的按下去
    onTap(c) {
      const d = c.data;
      const off = c.L.beatOffset(c.t, BEAT), beat = Math.round(c.t / BEAT);
      c.stay();
      if (Math.abs(off) > WINDOW[Math.min(5, d.hits)] * (c.hard ? .8 : 1) ||   // 越後面要點得越準
         beat === d.last) {
        const secs = Math.max(.1, Math.round(Math.abs(off) * 10) / 10);
        const again = beat === d.last, word = again ? '同一拍點了兩次' : `${off < 0 ? '快' : '慢'}了 ${secs} 秒`;
        d.hits = Math.max(0, d.hits - 1);
        c.report('offbeat', { word, mark: word });
        c.fail();
        d.msg = word + '！看光圈再點'; d.msgT = 1.3;
        if (!d.hits) d.skipped = false;   // 從頭數起
        c.btnSay(c.pick(['不對！', '搶什麼拍', '聽！']));
      } else {
        if (d.hits && beat !== d.last + 1) d.skipped = true;
        d.last = beat;
        d.hits++; d.msgT = 0;
        c.sfx.note(d.hits);
      }
      this.dots(c);
      return d.hits >= NEED;
    },
    endings: [
      ['mic', '六拍打完，燈亮了。工作人員開始趕人。'],
      ['question', '打完了，歌手又跑出來唱了三首。末班車沒了。'],
      ['button', '按鈕說：「好，暖場結束，現在唱第一首。」'],
      ['heart', '一拍都沒掉。鼓手把鼓棒丟給你，打到你的額頭。', '六拍連續，而且一次都沒失手', c => !c.data.skipped && !c.fails],
    ],
    onPress(c) {
      return { html: c.ending().html };
    },
    css: `
[data-scene=concert] #btnWrap{width:19vmin;height:19vmin;top:49%}
.cc-ring{position:absolute;left:0;top:0;width:21vmin;height:21vmin;border-radius:24%;border:1.2vmin solid #f2b632;box-shadow:0 0 0 .5vmin #17323d,inset 0 0 0 .5vmin #17323d}
.cc-dots{position:absolute;left:0;top:14vmin;transform:translateX(-50%);display:flex;gap:2vmin;z-index:2}
@media (max-height:480px) and (min-aspect-ratio:4/3){.riso .cc-dots{translate:0 -5vmin}}
.cc-dots i{width:3vmin;height:3vmin;border-radius:50%;background:#17323d;box-shadow:0 0 0 .4vmin #fff6e2}
.cc-dots i.on{background:#e8462f}
.riso .cc-beam{transform-origin:50% 0;animation:ccbeam 2.8s ease-in-out infinite alternate}
.riso .cc-beam.l{margin-left:-45vmin}.riso .cc-beam.r{margin-left:45vmin;animation-delay:-1.4s}.riso .cc-beam.m{animation-delay:-.7s;opacity:.85}
@keyframes ccbeam{from{transform:rotate(-15deg)}to{transform:rotate(15deg)}}
`,
  });
})();
