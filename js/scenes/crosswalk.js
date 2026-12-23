// 過馬路：行人按鈕自己先過馬路了。它很守規矩，紅燈會停，綠燈才走。
PIN.register({
  id: 'crosswalk',
  music: { bpm: 112, root: 196, bass: [0, null, 7, null, 0, null, 7, null, -3, null, 4, null, -5, null, 2, null], lead: [12, null, null, 9, null, null, 7, null, null, 9, null, 4, null, null, 2, null], hat: true, amb: [350, .06] },
  title: '過馬路',
  subtitle: '大家在等綠燈。按鈕自己先走了。',
  steps: [['drag', '按住跟著它'], ['up', '紅燈碰到放開'], ['tap', '再點一下']],
  during: c => !c.holding ? '' : c.aligned ? c.data.red ? '紅燈，它停了！繼續按住' : '跟住它，等紅燈' : c.btnX > c.armX ? '往右拖，跟上它' : '往左拖，跟上它',
  tip: '綠燈時它會走，先跟著它。紅燈停下來的 3 秒內，放開再點',
  live: { who: '手', place: '一條斑馬線' },
  at: 48,          // 場景錨點與按鈕中心的高度（%）
  eye: [0, -14, 25],
  buttonArt: A => ({
    box: [-72, -72, 144, 146], svg: A.box(-64, -56, 128, 128, A.C.ink, 18) + A.shaded(A.rrect(-64, -66, 128, 128, 18), A.C.yellow, 30) + A.line('M-46 -26 C-46 -42 -38 -50 -22 -50', 8, A.C.paper),
  }),
  props(A) {
    const C = A.C, H = () => [70 + Math.random() * 60 | 0, 90 + Math.random() * 170 | 0];
    const cloud = (x, y, k) => A.move(x, y, k, A.path('M-70 20 C-96 20 -90 -16 -58 -14 C-50 -50 0 -50 10 -22 C40 -40 70 -12 58 4 C80 6 78 20 62 20Z', C.paper));
    const post = x => A.box(x - 8, -190, 16, 380, C.ink);
    return A.back(A.box(-1000, -1000, 2000, 2000, C.sand) + A.rayFan(C.cream, 24) + cloud(-200, -250, 1) + cloud(180, -230, .8) + cloud(620, -270, 1.1) + cloud(-640, -230, .9)
      + A.skyline(-1000, -70, Array.from({ length: 24 }, H), C.teal, C.sand) + A.box(-1000, -80, 2000, 24, C.wood) + A.box(-1000, -58, 2000, 280, C.ink) + A.box(-1000, -58, 2000, 8, C.paper) + A.box(-1000, 214, 2000, 800, C.sand) + A.box(-1000, 214, 2000, 12, C.wood)
      + Array.from({ length: 8 }, (_, i) => A.path(`M${-370 + i * 98} -34 h52 l${(i - 3.5) * 7} 232 h-58Z`, C.paper)).join('')
      + A.iconAt('taxi', -500, 130, 160) + A.iconAt('bus', 500, 122, 180))
      + '<div class="cw-side l">' + A.put([-60, -190, 120, 400], post(0) + A.shaded(A.rrect(-36, -20, 72, 76, 10), C.yellow, 14) + A.oval(0, 18, 17, 17, C.red)) + '</div>'
      + '<div class="cw-side r">' + A.put([-60, -190, 120, 400], post(0) + A.box(-42, -24, 84, 80, C.sea, 6) + A.text(0, 28, 23, '外出中', C.paper)) + '</div>'
      + '<div class="cw-light"><i class="r"></i><i class="g"></i><span></span></div>';
  },
  button: { label: '等候' },
  aim: true,
  holdTime: 1.8,
  bonus: { label: '在紅燈時按下去', check: c => c.data.red },
  chant: '按！',
  lines: {
    bored: ['還沒綠燈嗎', '我的冰淇淋融化了', '它走得比我還遠', '（看手錶）', '我小孩都長大了'],
    hope: ['追上去！', '它在那邊！', '等紅燈！'],
    miss: ['它走掉了！', '在旁邊！', '等它停下來！'],
    sad: ['啊～～～', '欸——！', '跟丟了啦'],
    ready: ['按！', '趁現在！', '不要讓它走！'],
    cheer: ['綠燈了！！', '可以走了！', '終於！！'],
  },
  init(c) { Object.assign(c.data, { red: false, left: 3.2, dir: c.pick([-1, 1]), x: 0 }); },
  update(c, dt) {
    const d = c.data;
    const light = c.$('.cw-light'), btn = c.$('#btn');
    if (c.playing && c.state !== 'pressed') {
      if ((d.left -= dt) <= 0) {
        d.red = !d.red;
        d.left = d.red ? 3 : c.rnd(2.6, 3.8);
        c.btnSay(d.red ? c.pick(['紅燈，停。', '要遵守規則', '（立正）']) : c.pick(['綠燈，走。', '借過～', '左看右看']));
        if (!d.red && Math.random() < .4) d.dir *= -1;
      }
      if (!d.red) {
        d.x += d.dir * 15 * dt;               // 單位是 vmin
        if (Math.abs(d.x) > 32) { d.x = 32 * Math.sign(d.x); d.dir = -Math.sign(d.x); }
      }
    }
    const walk = !d.red && c.playing && c.state !== 'pressed';
    btn.classList.toggle('walk', walk);
    light.classList.toggle('red', d.red);
    light.lastElementChild.textContent = Math.max(1, Math.ceil(d.left));
    c.off.x = d.x * c.vmin();
    c.off.y = walk ? -Math.abs(Math.sin(c.t * 9)) * 1.2 * c.vmin() : 0;
    c.off.r = walk ? Math.sin(c.t * 9) * 5 : 0;
  },
  onPress(c) {
    const text = c.data.red
      ? c.pick(['綠燈亮了。它說：「我剛剛就是在等你按。」', '所有方向同時變成綠燈。大家站在路中間互相禮讓，到現在還沒走完。'])
      : c.pick(['它在路中間被按下去，斑馬線往旁邊移了一格。', '紅綠燈亮起第四種顏色。沒有人知道該不該走。']);
    return { html: `${window.Art.pic('traffic')}<b>${text}</b>` };
  },
  css: `
[data-scene=crosswalk] #btnWrap{width:16vmin;height:16vmin;top:48%}
[data-scene=crosswalk] #btn .label{color:#17323d;font-size:3.6vmin;margin-bottom:1.6vmin}
[data-scene=crosswalk] #btn::before,[data-scene=crosswalk] #btn::after{content:"";position:absolute;top:100%;width:2vmin;height:5.4vmin;background:#e8462f;border-bottom:1.4vmin solid #fff6e2;transform-origin:top;box-sizing:border-box}
[data-scene=crosswalk] #btn::before{left:26%}
[data-scene=crosswalk] #btn::after{right:26%}
[data-scene=crosswalk] #btn.walk::before{animation:cwleg .35s ease-in-out infinite alternate}
[data-scene=crosswalk] #btn.walk::after{animation:cwleg .35s ease-in-out infinite alternate-reverse}
@keyframes cwleg{0%{transform:rotate(28deg)}100%{transform:rotate(-28deg)}}
.cw-side{position:absolute;top:0;left:max(-43vw,-58vmin)}
.cw-side.r{left:min(43vw,58vmin)}
.cw-light{position:absolute;left:max(calc(-43vw - 3vmin),-65vmin);top:-23.6vmin;display:flex;align-items:center;gap:1.4vmin;background:#17323d;padding:1.2vmin 1.8vmin;box-shadow:0 0 0 .5vmin #fff6e2}
.cw-light i{width:5.4vmin;height:5.4vmin;border-radius:50%;background:#1f4e5f}
.cw-light i.g{background:#58c9a0}
.cw-light.red i.r{background:#e8462f}
.cw-light.red i.g{background:#1f4e5f}
.cw-light span{font:900 4.8vmin/1 monospace;color:#f2b632;min-width:3vmin;text-align:center}
`,
});
