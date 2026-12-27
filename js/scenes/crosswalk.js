// 過馬路：行人按鈕自己先過馬路了。它很守規矩，紅燈會停，綠燈才走。
PIN.register({
  id: 'crosswalk',
  music: { bpm: 112, wave: 'square', root: 196, bass: [0, null, 7, null, 0, null, 7, null, -3, null, 4, null, -5, null, 2, null], lead: [12, null, null, 9, null, null, 7, null, null, 9, null, 4, null, null, 2, null], hat: true, amb: [350, .06] },
  title: '過馬路',
  subtitle: '大家在等綠燈。按鈕自己先走了。',
  avoid: '.cw-light',   // 失手的章不能蓋到紅綠燈
  steps: [['drag', '按住跟著它'], ['up', '紅燈就放開'], ['tap', '再點一下']],
  follow: c => !c.data.red,   // 碰到了但還是綠燈：不要放，繼續跟
  cue: c => c.state !== 'ready' || c.data.red ? '' : c.holding ? c.aligned && Math.abs(c.btnX - c.armX) < c.btnW * .14 ? 'hold' : c.btnX > c.armX ? 'right' : 'left' : 'wait',
  during: c => !c.holding ? '' : c.aligned ? c.data.red ? '紅燈，它停了！繼續按住' : '跟住它，等紅燈' : c.btnX > c.armX ? '往右拖，跟上它' : '往左拖，跟上它',
  hint: '按住跟著它，等紅燈再點',
  tip: '綠燈它會走，按住跟著它，這時候點沒有用。變紅燈就放開，點一下',
  live: { who: '手', place: '一條斑馬線', open: '路口的按鈕自己走掉了，警察在找',
    news: { idle: ['{s} 秒了，等紅燈的人排到隔壁巷子', '{s} 秒，賣玉蘭花的阿姨走第三趟了'], release: ['差 {c} 公分，後面的機車嘆了一口氣', '{c} 公分，按鈕說借過'] }, once: ['一變紅燈就按到，計程車司機比了個讚', '一次按到，後面的車不用再叭了'] },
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
  bonus: { label: '第一次紅燈就按到', check: c => c.data.reds <= 1 },
  chant: c => c.data.red ? '按！' : '等紅燈！',
  waits: true,
  lines: {
    early: ['它又走了啦', '跟緊一點啊'],
    angry: ['我直接闖了喔', '後面公車一直叭'],
    bored: ['還沒綠燈嗎', '我的冰淇淋融化了', '它走得比我還遠', '（看手錶）', '我小孩都長大了'],
    hope: ['追上去！', '它在那邊！', '等紅燈！'],
    miss: ['它走掉了！', '在旁邊！', '等它停下來！'],
    sad: ['啊～～～', '欸——！', '跟丟了啦'],
    ready: ['等它停下來！', '跟好它！', '紅燈才能按！'],
    cheer: ['綠燈了！！', '可以走了！', '終於！！'],
  },
  init(c) { Object.assign(c.data, { red: false, reds: 0, left: 5, dir: c.pick([-1, 1]), x: 0 }); },
  update(c, dt) {
    const d = c.data;
    const light = c.$('.cw-light'), btn = c.$('#btn');
    if (c.playing && c.state !== 'pressed') {
      if ((d.left -= dt) <= 0) {
        d.red = !d.red;
        if (d.red) d.reds++;
        c.sfx.ding();
        d.left = d.red ? c.hard ? 2 : 3 : c.rnd(2.6, 3.8);
        if (Math.abs(d.x) < 15) c.btnSay(d.red ? c.pick(['紅燈，停。', '要遵守規則', '（立正）']) : c.pick(['綠燈，走。', '借過～', '左看右看']));
        if (!d.red && Math.random() < .4) d.dir *= -1;
      }
      if (!d.red) {
        d.x += d.dir * (c.hard ? 20 : 15) * dt;               // 單位是 vmin
        if (Math.abs(d.x) > 32) { d.x = 32 * Math.sign(d.x); d.dir = -Math.sign(d.x); }
      }
    }
    if (c.state === 'ready') {
      if (!d.red) c.stay();   // 等紅燈不算撐太久
      c.setHint(d.red ? c.holding ? '紅燈！放開，再點一下' : '紅燈！點下去' : c.holding ? '跟住它，等紅燈再放開' : '還是綠燈，先別點');
    }
    const walk = !d.red && c.playing && c.state !== 'pressed';
    btn.classList.toggle('walk', walk);
    light.classList.toggle('red', d.red);
    light.lastElementChild.textContent = Math.max(1, Math.ceil(d.left));
    c.off.x = d.x * c.vmin();
    c.off.y = walk ? -Math.abs(Math.sin(c.t * 9)) * 1.2 * c.vmin() : 0;
    c.off.r = walk ? Math.sin(c.t * 9) * 5 : 0;
  },
  // 綠燈時點下去：它往前一跳，不算失手
  onTap(c) {
    const d = c.data;
    if (d.red) return true;
    if (Math.abs(d.x + d.dir * 14) > 32) d.dir *= -1;
    d.x += d.dir * 14;
    c.sfx.boing();
    c.btnSay(c.pick(['綠燈是給人走的！', '還沒紅燈！', '不要闖綠燈']));
    c.setHint('綠燈按了沒用，等它停下來');
    return false;
  },
  endings: [
    ['traffic', '綠燈亮了。它說它只是想去對面買早餐。'],
    ['walk', '四邊一起綠燈。你先，沒有你先，你先啦。'],
    ['taxi', '它被你按住，後面一台公車叭了很久。'],
    ['question', '小綠人跑起來了，剩三秒。跑！'],
    ['star', '等了三次紅燈，計程車已經跳了一百塊。', '看它停下來三次以上，再按到', c => c.data.reds >= 3],
  ],
  onPress(c) {
    return { html: c.ending().html };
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
@media (max-height:480px) and (min-aspect-ratio:4/3){.cw-light{left:-50vmin}}   /* 橫拿時不要被左上角的連線視窗擋住 */
`,
});
