// 停電了：電燈開關怕黑。整個畫面只有手電筒（手）照得到的地方看得見，左右拖動把它找出來。
// 它躲在牆上四個位置之一，旁邊是長得很像的東西。找太久時它會自己出聲。
PIN.register({
  id: 'blackout',
  music: { bpm: 58, wave: 'sine', root: 146.8, bass: [0, null, null, null, null, null, null, null, 1, null, null, null, null, null, null, null], lead: [null, null, 12, null, null, null, 13, null, null, null, null, 7, null, null, null, null], amb: [240, .22] },
  voice: { wave: 'whisper', shift: .9 },   // 這一關是誰在叫
  title: '停電了',
  subtitle: '整間都黑的。開關也怕黑，躲起來了。',
  steps: [['drag', '按住照亮找'], ['up', '碰到就放開'], ['tap', '再點一下']],
  cue: c => c.state === 'reaching' && c.holding && !c.aligned ? c.data.found ? c.btnX > c.armX ? 'right' : 'left' : 'drag' : '',
  cueDy: -24,   // 指令牌不要擋住照亮的地方
  during: c => !c.holding ? '' : c.aligned && c.data.found ? '找到了！繼續按住' : c.data.found ? '看到了！拖到它上面' : '左右拖動，用光找出開關',
  tip: '手電筒在你手上：按住往下照，左右拖動找開關',
  live: { who: '手', place: '一間停電的客廳', open: '整棟停電，電燈開關說它比你還怕',
    news: { idle: ['{s} 秒了，有人踢到桌腳，叫得很大聲', '{s} 秒，冰箱裡的冰開始滴水'], release: ['差 {c} 公分，好像摸到別人的臉', '{c} 公分，旁邊有人說那是我的手'] }, once: ['燈一次就開了，地上的樂高沒人踩到', '燈亮了，大家才發現彼此都穿睡衣'] },
  at: 48,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, -22, 24],
  buttonArt: A => ({
    box: [-56, -72, 112, 148],
    svg: A.box(-50, -62, 100, 132, A.C.ink, 12) + A.shaded(A.rrect(-50, -68, 100, 132, 12), A.C.paper, 26) + A.oval(-36, -55, 4, 4, A.C.sand) + A.oval(36, 51, 4, 4, A.C.sand) + A.box(-26, 14, 52, 36, A.C.red, 6) + A.box(-26, 14, 52, 9, '#8f3a35', 4),
  }),
  props(A) {
    const C = A.C, frame = (x, y, w, h, bg, inner) => A.shaded(`M${x - w / 2 - 12} ${y - h / 2 - 12} H${x + w / 2 + 12} V${y + h / 2 + 12} H${x - w / 2 - 12}Z`, C.yellow, x + w / 2) + A.box(x - w / 2, y - h / 2, w, h, bg) + inner;
    let paper = '';
    for (let i = -960; i < 1000; i += 80) paper += A.line(`M${i} -1000 V170`, 14, '#8f3a35') + [-300, -180, -60, 60].map(y => A.oval(i + 40, y, 9, 13, C.yellow)).join('');
    return A.back(A.box(-1000, -1000, 2000, 2000, C.red) + paper + A.box(-1000, 176, 2000, 830, C.wood) + A.box(-1000, 168, 2000, 26, C.paper) + A.box(-1000, 192, 2000, 6, C.ink)
      + frame(-110, -215, 120, 120, C.teal, A.iconAt('button', -110, -215, 100)) + frame(110, -205, 100, 130, C.sea, A.iconAt('fish', 110, -205, 86, -90))
      + A.oval(-285, -200, 56, 56, C.ink) + A.oval(-285, -200, 47, 47, C.paper) + A.line('M-285 -200 V-234 M-285 -200 L-262 -188', 6) + A.oval(-285, -200, 5, 5, C.red)
      + A.box(232, -150, 130, 12, C.ink) + A.iconAt('plant', 266, -186, 70) + A.iconAt('pot', 330, -178, 58)
      + A.box(-520, -200, 10, 420, C.ink) + A.path('M-575 -110 L-555 -215 H-475 L-455 -110Z', C.yellow) + A.box(480, -290, 210, 250, C.paper) + A.box(494, -276, 182, 222, C.night) + A.oval(620, -220, 26, 26, C.yellow) + A.line('M585 -276 V-54 M494 -165 H676', 8, C.paper)
      + A.shaded(A.rrect(-250, 205, 500, 150, 40), C.sea, 180) + A.shaded(A.rrect(-290, 240, 70, 130, 26), C.sea, -240) + A.shaded(A.rrect(220, 240, 70, 130, 26), C.sea, 270))
      + '<div class="bo-deco"></div>';
  },
  button: { label: '' },
  aim: true,
  secret: true,    // 播報和提示不能洩漏它在哪一邊
  holdTime: 1.6,
  hint: '按住往下照，左右拖動找開關',
  patience: { missDrain: 1 },
  bonus: { label: '沒有停在別的東西上', check: c => !c.data.wrong },
  chant: '開燈！',
  lines: {
    early: ['剛剛那邊有東西', '手電筒不要晃'],
    angry: ['我冰棒融光了', '誰去繳一下電費'],
    bored: ['你踩到我了', '誰在摸我', '有人有蠟燭嗎', '我冰箱裡還有冰棒', '手機剩 3%', '（撞到桌子）'],
    hope: ['那邊那邊', '我好像看到了', '不要照我眼睛', '那是插座吧'],
    miss: ['那不是開關', '再旁邊一點？', '牆上什麼都有欸', '是這個嗎？'],
    sad: ['啊～～～', '又暗了！', '我剛剛看到了欸'],
    tired: ['啊～～～', '都摸到了！'],
    ready: ['就是它！', '開燈！'],
    cheer: ['亮了！！', '我的眼睛！', '原來你長這樣', '冰棒！！'],
  },
  init(c) {
    const d = c.data, A = window.Art, C = A.C, v = c.vmin();
    // 四個位置，直式畫面要往內收
    const far = Math.min(40, (c.stage.clientWidth / 2 - 8 * v) / v), xs = [-far, -far * .48, far * .48, far];
    const slot = c.rnd(0, 4) | 0, plate = A.box(-48, -56, 96, 120, C.ink, 12) + A.box(-48, -62, 96, 120, C.paper, 12);
    const fake = c.L.shuffle([
      plate + A.oval(-20, -16, 9, 14, C.ink) + A.oval(20, -16, 9, 14, C.ink) + A.oval(0, 24, 12, 12, C.ink),                         // 插座，像一張嚇到的臉
      plate + A.box(-34, -46, 68, 40, C.teal, 4) + A.text(0, -17, 26, '26°', C.paper) + A.oval(-18, 24, 12, 12, C.red) + A.oval(18, 24, 12, 12, C.sea),
      A.box(-46, -60, 92, 116, C.wood, 6) + A.box(-34, -48, 68, 92, C.sand) + A.oval(0, 0, 22, 26, '#f0a868') + A.line('M-12 -4 h7 M6 -4 h7 M-8 14 q8 5 16 0', 4) + A.path('M-24 -6 C-26 -40 26 -40 24 -6 C12 -22 -12 -22 -24 -6Z', C.ink),
    ], Math.random);
    c.$('.bo-deco').innerHTML = xs.map((x, i) => i === slot ? '' : `<div style="left:${x}vmin">${A.put([-60, -72, 120, 148], fake.pop())}</div>`).join('');
    d.x = xs[slot]; d.call = 6; d.found = false; d.off = 2.6; d.fled = false; d.xs = xs; d.slot = slot; d.blink = 0; d.at = 0; d.stay = 0; d.wrong = 0;
    c.off.x = d.x * v;
    d.dark = c.darken();
    c.$('.eye').classList.add('closed');
  },
  update(c, dt) {
    const d = c.data, v = c.vmin();
    c.off.x = d.x * v;
    d.dark.style.transform = `translate(${c.armX}px,${c.armH - 2 * v}px)`;
    if (c.state === 'pressed' || !c.playing) return;
    // 手電筒接觸不良：每隔幾秒會暗一下
    d.blink = Math.max(0, d.blink - dt);
    if (c.holding && (d.off -= dt) <= 0) { d.off = c.rnd(3, 4.5); d.blink = .7; c.sfx.click(); c.toolSay(c.pick(['（拍手電筒）', '電池快沒了', '欸？'])); }
    const out = c.holding && c.state === 'reaching' && d.blink > 0;
    d.dark.classList.toggle('out', out);
    // 手停在別的東西上超過 0.7 秒，就算照錯
    const was = d.stay;
    if (Math.abs(c.armX - d.at) > 2 * v || !c.holding || c.aligned || c.p < .8) { d.at = c.armX; d.stay = 0; } else d.stay += dt;
    if (was <= .7 && d.stay > .7) d.wrong++;
    const lit = !out && Math.abs(c.armX - c.btnX) < (c.hard ? 10 : 15) * v && c.p > .45;
    c.$('.eye').classList.toggle('closed', !lit);
    // 第一次被照到會嚇一跳，跟旁邊的東西換位置
    if (lit && !d.fled && c.state === 'reaching') {
      d.fled = true;
      const to = c.pick([0, 1, 2, 3].filter(i => i !== d.slot && Math.abs(i - d.slot) < 3)), decos = [...c.$('.bo-deco').children];
      const at = decos.slice(); at.splice(d.slot, 0, null);   // 每個位置上現在是誰
      if (at[to]) at[to].style.left = d.xs[d.slot] + 'vmin';
      d.slot = to; d.goal = d.xs[to];
      c.sfx.boing(); c.nudge(-.1, null);
      c.btnSay(c.pick(['哇！好刺眼', '誰！？', '不要照我！']));
    }
    if (d.goal !== undefined) d.x += (d.goal - d.x) * Math.min(1, dt * 9);
    if (lit && !d.found) { d.found = true; c.btnSay(c.pick(['你終於來了', '好亮！', '我沒有哭喔'])); c.sfx.boing(); }
    if (!lit) {
      d.found = false;
      c.off.r = Math.sin(c.t * 34) * 2;                       // 在黑暗裡發抖
      if ((d.call -= dt) <= 0) { d.call = 4.5; c.btnSay(c.pick(['有人嗎……', '好黑喔', '那是什麼聲音', '我在這裡……'])); }
    } else c.off.r = 0;
  },
  endings: [
    ['lamp', '啪。燈亮了。你抓著的那隻手不是你女朋友的。'],
    ['button', '啪。燈亮了。開關說它沒有怕，它在找東西。'],
    ['walk', '啪。燈亮了。桌上的雞排少一塊，沒人承認。'],
    ['plant', '啪。燈亮了。你剛剛一直在跟盆栽講話。', '在黑暗裡待超過 15 秒', c => c.t > 15],
  ],
  onPress(c) {
    c.sfx.click();
    c.off.r = 0;
    c.lightUp(c.data.dark);
    return { delay: 1500, html: c.ending().html };
  },
  css: `
[data-scene=blackout] #btnWrap{width:13vmin;height:17vmin;top:48%}
.bo-deco div{position:absolute;top:0;width:0;height:0}
/* 黑暗是一張很大的圖，中間挖一個洞，跟著手移動 */
.bo-dark{position:absolute;left:-150vmax;top:-150vmax;width:300vmax;height:300vmax;z-index:6;pointer-events:none;transition:opacity .12s;
  background:radial-gradient(circle,transparent 17vmin,rgba(15,37,48,.62) 17.2vmin 22vmin,#0b1c25 22.2vmin)}
.hard .bo-dark{background:radial-gradient(circle,transparent 12vmin,rgba(15,37,48,.62) 12.2vmin 16vmin,#0b1c25 16.2vmin)}
.bo-dark.lit{opacity:0}
.bo-dark.out,.hard .bo-dark.out{background:#0c1c25}
[data-scene=blackout] #danmu{z-index:7}
/* 停電時群眾只剩眼睛 */
#stage.indark #crowd{z-index:7}
#stage.indark #crowd .art-body,#stage.indark #crowd .art-face>g>*:not(.eyes){opacity:0}
#stage.indark .lv-view{filter:brightness(.3)}
`,
});
