// 電流急急棒：手自己往下走，玩家左右拖動，讓指尖穿過三道通電鐵條的缺口。
// 碰到鐵條就觸電、手會縮回去。按鈕是主持人，很喜歡看別人被電。
(function () {
  const GATES = [-38, -29.5, -21], GAPS = [22, 18, 16], FALL = 7.5;   // 鐵條高度（離按鈕中心幾 vmin）、三道缺口的寬度（越來越窄）、手每秒下降幾 vmin
  PIN.register({
    id: 'wire',
    music: { bpm: 138, wave: 'sawtooth', root: 164.8, bass: [0, null, 0, null, 0, null, 0, null, 3, null, 3, null, -2, null, -2, null], lead: [null, null, 12, null, null, 15, null, null, null, null, 14, null, null, 10, null, null], hat: true },
    early: '還沒走到終點！按住不要放',
    title: '電流急急棒',
    subtitle: '綜藝節目重播。按鈕是終點，也是主持人。',
    steps: [['hold', '按住往下走'], ['drag', '左右拖過缺口'], ['tap', '放開再點']],
    cue(c) {
      if (c.state === 'ready' || !c.holding) return '';
      const n = c.data.passed, to = n < 3 ? c.stage.clientWidth / 2 + c.data.x[n] * c.vmin() : c.btnX;
      return Math.abs(to - c.armX) < 3 * c.vmin() ? 'hold' : to > c.armX ? 'right' : 'left';
    },
    step: c => c.holding && c.p > .05 ? 1 : 0,
    during: c => !c.holding ? '' : c.data.passed < 3 ? '左右拖動，對準下一個缺口' : '左右拖動，對準終點',
    tip: '手會自己往下走。左右拖動，穿過鐵條的缺口，指尖不要碰到',
    live: { who: '手', place: '綜藝節目攝影棚', open: '電流急急棒重播二十年，今天是現場',
    news: { idle: ['{s} 秒了，主持人開始講自己的事', '{s} 秒，節目進了兩次廣告'], release: ['差 {c} 公分，頭髮先站起來了', '{c} 公分，工作人員把毛巾遞上來'] }, once: ['沒被電到就過關，準備好的毛巾沒用到', '三道都過，主持人說太快了，廣告還沒進'] },
    bg: '#1f4e5f',   // 直式畫面比背景圖高，頂端用同色補
    at: 60,          // 場景錨點與按鈕中心的高度（%）
    eye: [4, -14, 25],
    buttonArt(A) {
      const C = A.C, coil = s => A.path(`M${s * 38} -58 L${s * 54} -92 L${s * 42} -92 L${s * 66} -128 L${s * 60} -100 L${s * 74} -100 L${s * 56} -52Z`, C.yellow);
      return {
        box: [-116, -132, 232, 226],
        svg: coil(-1) + coil(1) + A.move(0, 72, 1, A.path('M-104 0 C-108 -96 -62 -134 0 -134 C62 -134 108 -96 104 0 C104 26 -104 26 -104 0Z', C.red) + A.path('M34 -128 C92 -110 108 -60 104 0 C104 14 70 18 40 19 C84 -30 74 -92 34 -128Z', 'url(#dk)') + A.path('M-70 -88 C-56 -112 -34 -120 -18 -120 L-30 -106 C-48 -102 -58 -90 -64 -78Z', C.paper))
          + A.path('M-96 38 C-40 60 40 60 96 38 L104 74 C104 98 -104 98 -104 74Z', C.sea) + A.path('M-24 50 L0 92 L24 50Z', C.paper) + A.path('M-22 48 L0 58 L-22 70Z M22 48 L0 58 L22 70Z', C.yellow)
          + A.line('M92 66 L70 34', 9, C.ink) + A.oval(66, 27, 13, 13, C.paper),
      };
    },
    props(A) {
      const C = A.C;
      let bulbs = '', floor = '';
      for (let i = -12; i <= 12; i++) bulbs += A.oval(i * 80, 128, 13, 13, i % 2 ? C.yellow : C.paper);
      for (let i = -12; i < 12; i++) floor += A.path(`M${i * 100} 150 h50 L${i * 300 + 150} 1000 h-150Z`, C.night);
      const beam = (x, to) => A.path(`M${x - 26} -520 H${x + 26} L${to + 130} 150 H${to - 130}Z`, C.teal);
      const lamp = x => A.box(x - 5, -1000, 10, 440, C.ink) + A.shaded(`M${x - 34} -580 H${x + 34} L${x + 44} -510 H${x - 44}Z`, C.ink, x + 20) + A.oval(x, -510, 40, 10, C.yellow);
      const cam = (x, s) => `<g transform="translate(${x} 60) scale(${s} 1)">${A.line('M0 30 L-34 150 M0 30 L34 150 M0 30 V150', 9, C.ink)}${A.shaded('M-52 -34 H40 V34 H-52Z', C.paper, 20)}${A.path('M40 -16 L74 -28 V28 L40 16Z', C.ink)}${A.oval(-28, -48, 20, 20, C.ink)}${A.oval(14, -52, 24, 24, C.ink)}${A.oval(-34, -14, 7, 7, C.red)}</g>`;
      return A.back(A.box(-1000, -1000, 2000, 2000, C.sea) + beam(-560, -330) + beam(560, 330) + beam(-230, -80) + beam(230, 80)
        + A.box(-1000, 104, 2000, 48, C.red) + bulbs + A.box(-1000, 150, 2000, 860, C.wood) + floor
        + [-560, -230, 230, 560].map(lamp).join('') + cam(-430, 1) + cam(430, -1)
        + A.shaded('M-170 86 H170 L200 190 H-200Z', C.yellow, 120) + A.box(-186, 76, 372, 18, C.ink, 4) + A.text(0, 150, 42, '終點', C.ink, 'letter-spacing="14"'))
        + '<div class="wr-gates"></div>';
    },
    button: { label: '' },
    aim: true,
    holdTime: 5,
    hint: '按住開始，左右拖動穿過缺口',
    bonus: { label: '兩道以上從正中間過', check: c => c.data.mid2 >= 2 },
    chant: '終點！按！',
    lines: {
      early: ['才剛開始耶', '不要一直回頭啊'],
      angry: ['廣告都播兩輪了', '換下一位啦'],
      bored: ['我以前很愛看這個', '手汗擦一下', '（買爆米花）', '主持人在偷笑', '怎麼還不開始'],
      hope: c => {   // 真的看著下一個缺口喊，不要跟指令牌打架
        const gap = c.data.passed < 3 ? c.data.x[c.data.passed] * c.vmin() + c.stage.clientWidth / 2 - c.armX : 0;
        return Math.abs(gap) < 3 * c.vmin() ? ['就這樣下去', '不要抖！', '不要呼吸'] : gap > 0 ? ['右邊右邊', '再右邊一點'] : ['左邊左邊', '再左邊一點'];
      },
      miss: ['快到了！', '對準終點！'],
      sad: ['啊～～～', '觸電了！', '頭髮都站起來了', '差一點點！'],
      ready: ['終點！！', '按！', '到了到了'],
      cheer: ['破關！！', '獎金一百萬！', '他真的過了！', '再播一次！'],
    },
    init(c) {
      const d = c.data, tight = c.hard ? .8 : 1, w = Math.min(27, (c.stage.clientWidth / 2) / c.vmin() - 11 - 5);
      // 缺口左右交錯，中間那道會慢慢移動
      const s = c.pick([-1, 1]);
      d.x = [s * c.rnd(.45, 1) * w, -s * c.rnd(.45, .9) * w, s * c.rnd(.2, .7) * w];
      if (Math.abs(d.x[0] - d.x[1]) > 40) d.x[1] = d.x[0] - s * 40;   // 相鄰兩道只隔一秒多，太遠會來不及
      d.mid = d.x[1]; d.passed = 0; d.last = 0; d.shock = 0; d.mid2 = 0;
      c.$('.wr-gates').innerHTML = GATES.map((y, i) => `<div class="wr-gate" style="top:${y}vmin;--g:${GAPS[i] * tight / 2}vmin"><i></i><i></i></div>`).join('');
      this.lay(c);
    },
    // 手的高度對 p 的變化率（引擎用緩入緩出）
    slope: p => 4 * Math.min(p, 1 - p),
    lay(c) {
      c.$('.wr-gates').querySelectorAll('.wr-gate').forEach((g, i) => {
        g.style.transform = `translateX(${c.data.x[i]}vmin)`;
        g.classList.toggle('off', i < c.data.passed);
      });
    },
    update(c, dt) {
      const d = c.data, v = c.vmin(), at = c.stage.clientHeight * this.at / 100;
      d.x[1] = d.mid + Math.sin(c.t * 1.3) * 5;
      if (c.state === 'idle') { d.passed = 0; d.last = c.armH; }
      // 手縮回鐵條上方，那一道就重新通電
      if (!c.holding && c.state === 'reaching') while (d.passed && c.armH < at + (GATES[d.passed - 1] - 1) * v) d.passed--;
      if (c.state === 'reaching' && c.holding) {
        const tip = c.armH, n = d.passed, y = n < 3 ? at + GATES[n] * v : Infinity;
        if (tip >= y) {
          const off = c.armX - c.stage.clientWidth / 2 - d.x[n] * v;
          if (Math.abs(off) < (GAPS[n] * (c.hard ? .8 : 1) / 2 - 1) * v) {
            d.passed++;
            if (Math.abs(off) < GAPS[n] * .2 * v) d.mid2++;
            c.sfx.star(n);
            c.report('gate', { left: 2 - n });
            c.setHint(n < 2 ? `還有 ${2 - n} 道！` : '最後對準終點！');
          } else {
            d.shock = .5;
            c.sfx.zap();
            c.report('zapped', { gate: n + 1 });
            c.btnSay(c.pick(['滋～～～', '哈哈哈！', '好可惜喔（才怪）']));
            c.nudge(-.12, null);
            c.fail(); c.lock();
            c.setHint('觸電了！放開，再試一次');
          }
        }
        // 每一秒下降固定的距離，直式畫面比較高也不會變快
        const p = Math.max(.08, Math.min(.92, c.p)), slope = this.slope(p) * (at - 14 * v);
        c.speed = Math.min(1.6, (tip < at + (GATES[0] - 6) * v ? FALL * 2 : FALL) * v * this.holdTime / slope);
      }
      d.shock = Math.max(0, d.shock - dt);
      c.jitter = d.shock > 0 ? 9 : 0;
      c.$('.wr-gates').parentNode.classList.toggle('wr-shock', d.shock > .3);
      c.off.r = d.shock > 0 ? Math.sin(c.t * 60) * 4 : 0;   // 主持人笑到發抖
      this.lay(c);
    },
    endings: [
      ['star', '破關！獎金一百萬，要先扣稅。'],
      ['bolt', '破關！主持人說剛剛沒錄到，再來一次。'],
      ['paper', '破關！廣告之後，馬上回來。'],
      ['lamp', '破關！你摸門把會叫，摸人換別人叫。', '觸電兩次以上，再走到終點', c => c.fails >= 2],
    ],
    onPress(c) {
      c.jitter = 0;
      c.sfx.ding();
      return { html: c.ending().html };
    },
    css: `
[data-scene=wire] #btnWrap{width:22vmin;height:18vmin;top:60%}
.wr-gate{position:absolute;left:0;height:0}
/* 左右兩條鐵條，中間留缺口。缺口兩端有圓頭 */
.wr-gate i{position:absolute;top:-1.1vmin;width:120vmax;height:2.2vmin;background:repeating-linear-gradient(115deg,#f2b632 0 2.4vmin,#17323d 2.4vmin 4.2vmin);box-shadow:0 0 0 .5vmin #17323d}
.wr-gate i:first-child{right:var(--g)}
.wr-gate i:last-child{left:var(--g)}
.wr-gate i::after{content:"";position:absolute;top:-1.1vmin;width:4.4vmin;height:4.4vmin;border-radius:50%;background:#e8462f;box-shadow:0 0 0 .5vmin #17323d}
.wr-gate i:first-child::after{right:-1vmin}
.wr-gate i:last-child::after{left:-1vmin}
/* 通過之後斷電，變成淡色 */
.wr-gate.off i{background:#2f8f83;box-shadow:none;opacity:.55}
.wr-gate.off i::after{background:#2f8f83;box-shadow:none}
.wr-shock{filter:invert(1)}
@media (prefers-reduced-motion:reduce){.wr-shock{filter:none}}
`,
  });
})();
