// 電梯關門：手快碰到時，「關」按鈕會跳到旁邊。遠處一直有人邊跑邊喊等一下。
PIN.register({
  id: 'elevator',
  music: { bpm: 92, root: 196, bass: [0, null, null, 7, null, null, 4, null, 2, null, null, 9, null, null, 5, null], lead: [16, null, 14, null, 12, null, 11, null, 9, null, 12, null, 11, null, 7, null], hat: true },
  title: '電梯關門',
  subtitle: '電梯裡的人都在等你按「關」。',
  steps: [['drag', '按住追著它'], ['up', '碰到就放開'], ['tap', '再點一下']],
  during: c => !c.holding ? '' : c.data.wind > 0 ? '它要跳了！看它歪哪一邊' : '',
  tip: '它會跳三次，跳之前會先歪向那一邊。手指不要放開，跟著拖過去',
  live: { who: '手', place: '七樓電梯', open: '七樓電梯，「關」那顆鈕今天不太配合',
    news: { idle: ['{s} 秒了，阿伯已經走到三樓', '{s} 秒，電梯裡有人開始介紹自己'], release: ['差 {c} 公分，門又開了，沒人進來', '{c} 公分，八樓那位改走樓梯'] }, once: ['門關上了，外面那個人差一步', '門一次就關起來，大家繼續看樓層數字'] },
  at: 40,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, -10, 20],
  buttonArt: A => ({
    box: [-66, -64, 132, 132],
    svg: A.oval(0, 4, 61, 61, A.C.ink) + A.shaded('M-56 0 a56 56 0 1 0 112 0 a56 56 0 1 0 -112 0', A.C.yellow, 20) + A.path('M-32 20 L-6 34 L-32 48Z M32 20 L6 34 L32 48Z', A.C.ink, 'transform="translate(0 -6)"'),
  }),
  props(A) {
    const C = A.C, key = (x, y, t) => A.oval(x, y + 4, 36, 28, C.ink) + A.oval(x, y, 36, 28, C.paper) + A.text(x, y + 9, 25, t);
    const door = (x, w) => A.shaded(`M${x} -1000 H${x + w} V1000 H${x}Z`, C.sand, x + w * .72) + A.line(`M${x + w * .18} -1000 V1000`, 5, C.wood) + A.line(`M${x} -1000 V1000 M${x + w} -1000 V1000`, 8);
    return A.back(A.box(-1000, -1000, 2000, 2000, C.teal) + A.rayFan('#287a70', 26) + door(-1000, 330) + door(-670, 330) + door(340, 330) + door(670, 330)
      + A.box(-1000, 330, 2000, 700, C.sea) + A.box(-1000, 324, 2000, 10, C.ink) + A.shaded('M-340 206 H340 V226 H-340Z', C.yellow, 200)
      + A.shaded(A.rrect(-126, -92, 252, 418, 12), C.sea, 84) + A.box(-126, -92, 252, 10, C.paper)
      + key(-52, 112, '◀▶') + A.oval(52, 116, 36, 28, C.ink) + A.oval(52, 112, 36, 28, C.red) + A.text(52, 121, 24, 'SOS', C.paper) + key(-52, 190, '3') + key(52, 190, '5') + key(-52, 268, 'B1') + key(52, 268, '12')
      + A.box(-318, -110, 150, 66, C.ink) + A.box(-318, -110, 150, 7, C.yellow) + A.text(-243, -62, 38, '▲ 7F', C.red)
      + A.move(236, -44, 1, A.box(-66, -52, 140, 108, 'rgba(23,50,61,.4)') + A.box(-72, -58, 140, 108, C.paper) + A.oval(-2, -56, 8, 8, C.red) + A.text(-2, -10, 25, '請勿逗弄') + A.text(-2, 24, 25, '按鈕'), 4))
      + '<div class="el-runner">' + A.icon('run') + '</div>';
  },
  button: { label: '▶◀' },
  aim: true,
  bonus: { label: '猜對兩次它要跳哪邊', check: c => c.data.read >= 2 },
  chant: '關！',
  lines: {
    early: ['你按著它啊', '門又開了啦'],
    angry: ['我走樓梯好了', '八樓的還在等'],
    bored: ['快關門啦', '我要遲到了', '為什麼不關…', '（瘋狂看手錶）', '按那個啦', '好擠…'],
    hope: ['對對對', '那顆！', '關——'],
    sad: ['啊～～～', '欸——！', '它跑掉了啦', '你在幹嘛'],
    ready: ['關！', '快關！', '現在！'],
    cheer: ['終於！！', '關了！', '呼——'],
  },
  init(c) {
    const d = c.data;
    d.tx = 0; d.ty = 0; d.dodges = 0; d.wind = 0; d.dir = 1; d.cool = 0; d.read = 0; d.runT = c.rnd(3, 5);
  },
  update(c, dt) {
    const d = c.data;
    d.cool -= dt;
    // 跳之前先歪向要跳的那一邊（.4 秒），看得懂就能先拖過去。跳完三次就認了
    const v = c.vmin(), near = c.onTarget && (c.state === 'ready' || (c.state === 'reaching' && c.holding && c.p > .6));
    if (d.wind > 0) {
      if ((d.wind -= dt) <= 0) {
        d.dodges++; d.cool = .3;
        if ((c.armX - d.from) * d.dir > 2 * v) d.read++;   // 它還沒跳，手就先往對的那邊拖了
        d.tx += d.dir * c.rnd(12, 17) * v; d.ty = c.rnd(-4, 6) * v;
        c.sfx.boing();
        c.report('dodge');
        if (d.dodges === 3) setTimeout(() => { if (c.state !== 'pressed') c.btnSay('好啦好啦，不跑了'); }, 500);
      }
    } else if (near && d.cool <= 0 && d.dodges < 3) {
      this.windUp(c, c.hard ? .26 : .4);
    }
    c.off.r += ((d.wind > 0 ? d.dir * 32 : 0) - c.off.r) * Math.min(1, dt * 18);
    c.off.x += (d.tx - c.off.x) * Math.min(1, dt * 14);
    c.off.y += (d.ty - c.off.y) * Math.min(1, dt * 14);

    d.runT -= dt;
    if (c.state !== 'pressed' && d.runT <= 0) {
      d.runT = c.rnd(5, 8);
      const r = c.$('.el-runner');
      r.classList.remove('go'); void r.offsetWidth; r.classList.add('go');
      setTimeout(() => c.bubbleEl(r, c.pick(['等一下～！', '等等我！！', '不要關——！'])), 700);
    }
  },
  windUp(c, secs) {
    const d = c.data;
    d.wind = secs; d.from = c.armX;
    d.dir = Math.abs(d.tx) > 12 * c.vmin() ? -Math.sign(d.tx) : c.pick([-1, 1]);
    c.btnSay(c.pick(['嘿！', '不要～', '這邊啦', '抓不到～']));
  },
  // 還沒跳滿三次：點了它就跳，不算失手
  onTap(c) {
    if (c.data.dodges >= 3 && c.data.wind <= 0) return true;
    if (c.data.wind <= 0) this.windUp(c, .15);
    return false;
  },
  endings: [
    ['lift', '門快關上的時候，阿伯把雨傘伸進來。'],
    ['walk', '門關上了。超重，嗶嗶嗶。大家都在看你。'],
    ['question', '門關上了。有人放屁。'],
    ['run', '門關上了。阿伯走樓梯，比你們先到一樓。', '陪它玩超過 15 秒', c => c.t > 15],
  ],
  onPress(c) {
    c.sfx.door();
    return { html: c.ending().html };
  },
  css: `
[data-scene=elevator] #btnWrap{width:14vmin;height:14vmin;top:40%}
.el-runner{position:absolute;left:62vmin;top:14vmin;width:19vmin;height:19vmin;opacity:0;z-index:2}
.riso .el-runner img{width:100%;transform:scaleX(-1)}
.el-runner.go{animation:elrun 3s linear}
@keyframes elrun{0%{opacity:1;transform:translateX(40vmin)}70%{opacity:1;transform:translateX(-26vmin)}100%{opacity:0;transform:translateX(-24vmin)}}
@media (max-aspect-ratio:3/4){.el-runner{left:30vmin}}
`,
});
