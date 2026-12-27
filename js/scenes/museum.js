// 請勿觸碰：鎮館之寶很怕生。手伸過去它就縮進展示台；手停在半空不動，它反而會好奇地伸長脖子，自己來碰你的手。
// 這一關放開不算失手（creep）。它探頭時又伸手，才會嚇到它。
PIN.register({
  id: 'museum',
  music: { bpm: 72, wave: 'sine', root: 196, bass: [0, null, null, null, 7, null, null, null, 5, null, null, null, 4, null, null, null], lead: [16, null, null, 14, null, null, 12, null, 11, null, null, 12, null, null, 7, null], amb: [200, .1] },
  voice: { wave: 'whisper' },   // 這一關是誰在叫
  early: '太早了！伸到那條線再放開',
  title: '請勿觸碰',
  subtitle: '展出的是一顆很怕生的按鈕。',
  noHard: true,   // 考的是耐心，加快沒有意義
  steps: [['hold', '按住伸一半'], ['up', '放開等它來'], ['tap', '碰到點一下']],
  cue: c => c.state !== 'reaching' ? '' : c.holding ? c.p >= .6 ? 'up' : '' : c.p > .3 ? 'wait' : '',
  step: c => c.p > .3 && (!c.holding || c.p >= .6) ? 1 : 0,
  during: c => c.holding && c.p < .6 ? '慢慢伸過去，先不用碰到' : '',
  tip: '伸到一半就放開，不要動，它會自己過來碰你',
  live: { who: '手', place: '國立按鈕博物館', open: '博物館今天免費，大家都來看這一顆',
    news: { idle: ['{s} 秒了，導覽員把同一段講了兩次', '{s} 秒，校外教學的小朋友在睡覺'], release: ['差 {c} 公分，警衛站起來又坐下', '{c} 公分，旁邊的人假裝在看畫'] }, once: ['警報器沒叫，因為是它先摸人的', '它自己靠過來，館員說他上班三年沒看過'] },
  at: 52,          // 場景錨點與按鈕中心的高度（%）
  eye: [3, -10, 26],
  buttonArt(A) {
    const C = A.C, neck = 'M-24 30 H24 V400 H-24Z';
    return {
      box: [-90, -62, 180, 462], thumb: [-90, -62, 180, 110],
      svg: A.shaded(neck, C.teal, 6) + Array.from({ length: 12 }, (_, i) => A.line(`M-24 ${58 + i * 28} Q0 ${66 + i * 28} 24 ${58 + i * 28}`, 5, C.sea)).join('')
        + A.shaded('M-80 34 C-84 -34 -48 -56 0 -56 C48 -56 84 -34 80 34 C78 48 -78 48 -80 34Z', C.yellow, 34) + A.path('M-56 -20 C-46 -38 -30 -44 -16 -45 L-24 -34 C-38 -32 -46 -24 -50 -14Z', C.paper),
    };
  },
  props(A) {
    const C = A.C;
    const art = (x, y, w, h, bg, name, k) => A.box(x - w / 2 - 16, y - h / 2 - 8, w + 32, h + 32, '#8a3b2a') + A.shaded(`M${x - w / 2 - 16} ${y - h / 2 - 16} H${x + w / 2 + 16} V${y + h / 2 + 16} H${x - w / 2 - 16}Z`, C.yellow, x + w / 2 + 2) + A.box(x - w / 2, y - h / 2, w, h, bg) + A.iconAt(name, x, y, k) + A.box(x - 26, y + h / 2 + 32, 52, 16, C.paper);
    const post = x => A.box(x - 6, 96, 12, 130, C.yellow) + A.oval(x, 92, 13, 13, C.yellow) + A.oval(x, 226, 30, 8, C.ink);
    return A.back(A.box(-1000, -1000, 2000, 2000, C.wood) + A.path('M-60 -1000 H60 L260 200 H-260Z', C.yellow, 'opacity=".45"') + A.box(-1000, 180, 2000, 820, C.sea) + A.box(-1000, 172, 2000, 14, C.paper) + Array.from({ length: 21 }, (_, i) => A.line(`M${(i - 10) * 90} 186 L${(i - 10) * 260} 1000`, 3, C.ink)).join('')
      + art(-275, -170, 150, 180, C.teal, 'egg', 130) + art(275, -170, 150, 180, C.sea, 'sleep', 130) + art(-540, -190, 220, 160, C.paper, 'fish', 140) + art(540, -190, 220, 160, C.red, 'bomb', 130) + art(-850, -180, 180, 180, C.yellow, 'jar', 130) + art(850, -180, 180, 180, C.teal, 'heart', 130)
      + A.line('M-340 104 Q-245 170 -150 104 M150 104 Q245 170 340 104', 13, C.red) + [-340, -150, 150, 340].map(post).join(''))
      + '<div class="ms-line"><span>停在</span><span>這裡</span></div>';
  },
  // 展示台要擋在按鈕前面，它才縮得進去
  front(A) {
    const C = A.C;
    return A.put([-150, 30, 300, 620], A.shaded('M-104 56 H104 V650 H-104Z', C.paper, 52) + A.box(-124, 38, 248, 26, C.ink) + A.box(-124, 38, 248, 8, C.sand) + A.box(-78, 92, 156, 84, C.red, 4) + A.text(0, 128, 28, '請勿觸碰', C.paper) + A.text(0, 158, 18, '它會害羞', C.yellow));
  },
  creep: true,
  hush: 'hush',
  holdTime: 2.4,
  retractTime: 24,
  readyLimit: 6,
  hint: '按住伸手，伸到一半就放開',
  bonus: { label: '12 秒內讓它來碰你', check: c => c.t < 12 },
  chant: '（小聲）按！',
  lines: {
    early: ['再近一點沒關係', '它還在看你欸'],
    angry: ['導覽要走了喔', '五百塊看這個'],
    bored: ['門票五百塊', '可以拍照嗎', '它剛剛動了', '紀念品店在哪', '（看說明牌）'],
    hope: ['小心警報器', '伸一半就好', '不要嚇到它'],
    sad: ['啊～～～', '嚇到它了！', '你太急了啦'],
    tired: ['啊～～～', '它都過來了欸！'],
    ready: ['它碰到你了！', '（小聲）按！', '好可愛……'],
    cheer: ['按到鎮館之寶了！', '警衛也在拍手', '它笑了！'],
  },
  init(c) {
    // 半空中的線：伸到這裡就好
    const at = c.stage.clientHeight * this.at / 100, a = c.tipAt(.46), z = c.tipAt(.62), l = c.$('.ms-line');
    l.style.top = a - at + 'px'; l.style.height = Math.max(20, z - a) + 'px';
    Object.assign(c.data, { shy: 0, near: 0, up: 0, told: false, hid: false, say: 0, msgT: 0 }); },
  update(c, dt) {
    const d = c.data, v = c.vmin();
    d.msgT -= dt;
    if (c.state === 'reaching') {
      if (c.holding) {
        if (d.near > .2) {           // 正在探頭，又伸手：嚇到
          d.near = 0; d.shy = 1;
          c.report('scared');
          c.btnSay(c.pick(['！！', '呀！', '你不要突然動啦']));
          c.nudge(-.12, null);
          c.fail(); c.lock();
          c.setHint('嚇到它了！放開，等它自己過來'); d.msgT = 1.6;
        } else {
          d.near = 0;
          d.shy = Math.min(1, d.shy + dt * (c.p > .3 ? 1.5 : 0));
          c.speed = c.p < .3 ? 1 : c.p < .72 ? 1 - d.shy * .4 : 0;   // 再怎麼伸也碰不到
          if (d.shy === 1 && !d.hid) { d.hid = true; c.report('shy'); c.btnSay(c.pick(['不要過來', '（縮）', '我不在'])); }
          if (c.p >= .6) c.setHint('伸到這裡就好，放開手指');
        }
      } else if (c.locked) {   // 嚇到它了，手指還壓著：先叫玩家放開
        c.nudge(dt / this.retractTime, null);
      } else if (c.p > .3) {
        c.nudge(dt / this.retractTime, null);   // 停在這裡就不再縮回去
        // 手停在半空：它慢慢放心，再慢慢靠近
        if (d.shy > 0) d.shy = Math.max(0, d.shy - dt * .9);
        else {
          d.near = Math.min(1, d.near + dt * .42);
          if (d.near > .15 && !d.told) { d.told = true; c.report('peek'); c.sfx.hope(); }
          if ((d.say -= dt) <= 0) { d.say = 1.6; c.btnSay(c.pick(['……？', '你還在嗎', '這是手嗎', '（聞聞）'])); }
        }
        if (d.msgT <= 0) c.setHint(d.shy > 0 ? '不要動……' : '它過來了！不要動');
        if (d.near === 1) { if (c.p < 1) c.nudge(dt * 2.4, null); if (c.p >= 1) c.touch(); }
      } else { d.near = Math.max(0, d.near - dt); if (d.msgT <= 0 && !c.locked) c.setHint('手縮太遠了，再伸近一點'); }
    } else if (c.state === 'idle') { d.shy = Math.max(0, d.shy - dt); d.near = Math.max(0, d.near - dt * 2); d.told = d.hid = false; }
    const touching = c.state === 'ready' || c.state === 'pressed';
    if (touching) d.near = 0;          // 等太久沒按，它會先縮回去，再重新靠近
    d.up += ((touching ? 1 : d.near) - d.up) * Math.min(1, dt * 14);
    const up = d.up;
    c.off.y = (d.shy * 8.4 - up * up * (3 - 2 * up) * 13) * v;
    c.off.r = up > 0 ? Math.sin(c.t * 2.6) * 5 * up : 0;
  },
  endings: [
    ['gem', '嗶。警衛走過來，看一看，又走回去了。'],
    ['paper', '嗶。說明牌上多了一行手寫字：「它會摸人」。'],
    ['shake', '嗶。它碰完你，在絨布上擦了擦。'],
    ['heart', '嗶。它說：「你手好冰喔。」', '嚇到它兩次以上，再等到它', c => c.fails >= 2],
  ],
  onPress(c) {
    c.sfx.ding();
    return { html: c.ending().html };
  },
  css: `
[data-scene=museum] #btnWrap{width:20vmin;height:13.5vmin;top:52%}
.ms-line{position:absolute;left:0;transform:translateX(-50%);width:44vmin;box-sizing:border-box;border-top:.6vmin dashed #fff6e2;border-bottom:.6vmin dashed #fff6e2;color:#fff6e2;font-weight:900;font-size:clamp(13px,2.8vmin,22px);display:flex;align-items:center;justify-content:space-between;padding:0 1vmin}
`,
});
