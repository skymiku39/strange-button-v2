// 歷史性的一刻：兩國領袖要握手言和，全世界等你拍下來。抓準握手的那一瞬間點下去。
// 照片一定會拍壞：不是鏡頭朝著自己（只剩大臉），就是鏡頭蓋沒開（一團黑），然後兩國就打起來了。
// 是哪一種，開始時就看得出來：鏡頭朝你，或是鏡頭上蓋著蓋子。國家是虛構的，不要換成真的。
(function () {
  const CYCLE = 3.4, IN = 1.2, OUT = .45, SHAKE = c => c.hard ? .65 : .95;   // 走近、握手、分開，剩下的時間互瞪
  let lastBad = Math.random() < .5 ? 'cap' : 'selfie';
  const SAY = {
    cap: ['我什麼都看不到', '好暗喔', '現在是晚上嗎？'],
    selfie: ['你今天很好看', '看我這邊', '咦，這是你的鼻孔嗎'],
  };
  const TEXT = {
    cap: { mark: '鏡頭蓋沒開', head: '歷史性的一刻：一團黑', b: '鏡頭蓋沒開。', p: '沒拍到就不算。兩邊當場把合約撕了。' },
    selfie: { mark: '鏡頭拍到自己了', head: '歷史性的一刻：一張大臉', b: '整張照片都是你的臉。', p: '兩邊都問：「這誰？」然後就吵起來了。' },
  };
  // 拍到自己的那張臉：同一張照片要出現兩次，所以記住
  let myFace = '';
  const face = () => myFace || (myFace = window.Art.person(-Math.PI / 2, { style: 3, skin: '#f0a868', hair: '#17323d', cloth: '#f2b632' }));
  const TANK = (A, c, t) => A.put([0, 0, 280, 150], A.line('M150 40 L262 10', 18) + A.shaded(A.rrect(72, 14, 110, 60, 16), c, 140) + A.text(124, 58, 40, t, A.C.yellow) + A.shaded(A.rrect(10, 66, 230, 42, 10), c, 180) + A.box(4, 100, 244, 42, A.C.ink, 21) + [32, 78, 126, 174, 220].map(x => A.oval(x, 121, 14, 14, A.C.sand)).join(''));
  const picture = (bad, hit) => bad === 'cap' ? '<div class="pw-pic cap"></div>'
    : `<div class="pw-pic selfie"><div class="pw-far">${window.Art.icon(hit ? 'shake' : 'walk')}</div><div class="pw-me" data-mood="cheer">${face()}</div></div>`;

  const warScene = A => A.back(A.box(-1000, -1000, 2000, 2000, A.C.red) + A.rayFan(A.C.yellow, 22) + A.skyline(-1000, 40, Array.from({ length: 24 }, (_, i) => [84, 40 + i * 37 % 90]), '#8f3a35') + A.path('M-1000 40 C-600 10 -200 60 200 30 C500 10 800 50 1000 30 V1000 H-1000Z', A.C.ink) + '<rect x="-1000" y="60" width="2000" height="90" fill="url(#dr)" opacity=".6"/>')
    + A.back(A.path('M-1000 210 C-700 170 -420 230 -120 190 C200 160 520 230 1000 180 V1000 H-1000Z', A.C.ink) + [[-210, 250, -14], [-60, 330, 9], [120, 262, 21], [230, 380, -8], [-250, 430, 12], [40, 480, -19]].map(([x, y, r]) => A.move(x, y, 1, A.path('M-46 -30 L-8 -34 L-2 -12 L10 -30 L48 -28 L44 30 L6 26 L-4 8 L-14 30 L-48 26Z', A.C.paper) + A.line('M-34 -14 H-16 M18 -12 H36 M-34 2 H-18 M16 4 H34 M-34 16 H-22', 4, A.C.wood), r)).join(''));   // 前景：撕碎的合約

  PIN.register({
    id: 'photo',
    music: { bpm: 76, root: 196, bass: [0, null, 0, null, -5, null, -5, null], lead: [12, null, 7, null, 9, 7, 4, null, 5, null, 9, null, 7, null, null, null], amb: [500, .03] },
    title: '歷史性的一刻',
    subtitle: '兩國打了三百年，今天簽約。你負責拍照。',
    steps: [['hold', '按住不放'], ['up', '碰到就放開'], ['tap', '握手才點']],
    cue: c => c.state === 'ready' && !c.data.shaking ? 'wait' : '',
    cueAt: c => c.tall ? c.btnY + 21 * c.vmin() : c.stage.clientHeight < 480 ? 88 : 0,   // 直拿時放在相機下面，不要擋住要看的兩個人
    tip: '手先停在快門上，等他們握到手的那一瞬間再點',
    live: { who: '手', place: '和平協議簽署現場', open: '打了三百年，今天簽字。攝影師是臨時找的',
    news: { idle: ['{s} 秒了，兩邊的手都舉到痠', '{s} 秒，翻譯說他們在聊午餐'], release: ['差 {c} 公分，兩位領袖的笑容僵掉了', '{c} 公分，攝影師說他在暖身'] } },
    at: 52,          // 場景錨點與按鈕中心的高度（%）
    eye: [0, -2, 20],
    buttonArt: A => ({
      box: [-60, -42, 120, 90], svg: A.box(-60, 26, 120, 20, A.C.yellow, 8) + A.box(-52, -28, 104, 66, A.C.ink, 12) + A.shaded(A.rrect(-52, -36, 104, 72, 14), A.C.red, 24) + A.line('M-38 -10 C-38 -20 -32 -26 -22 -26', 6, A.C.paper),
    }),
    props(A) {
      const C = A.C;
      const folds = Array.from({ length: 34 }, (_, i) => A.line(`M${-1000 + i * 60} -1000 C${-990 + i * 60} -400 ${-1012 + i * 60} -200 ${-1000 + i * 60} 120`, 5, '#8f3a35') + (i % 2 ? '' : `<rect x="${-1000 + i * 60}" y="-1000" width="24" height="1110" fill="url(#dk)" opacity=".55"/>`)).join('');
      const flag = (x, c, t, side) => A.box(x - 4, -170, 8, 300, C.yellow) + A.oval(x, -174, 9, 9, C.yellow) + A.shaded(`M${x} -160 C${x + side * 30} -172 ${x + side * 60} -148 ${x + side * 92} -160 V-94 C${x + side * 60} -82 ${x + side * 30} -106 ${x} -94Z`, c, side > 0 ? x + 60 : x - 30) + A.text(x + side * 46, -110, 46, t, C.yellow);
      const cam = bad => A.put([20, -60, 340, 520], A.line('M200 180 L120 450 M200 180 L280 450 M200 180 V450', 13) + A.box(84, 0, 50, 34, C.sand, 5) + A.text(109, 22, 17, '閃光') + A.box(266, 0, 50, 34, C.sand, 5) + A.text(291, 22, 17, '變焦')
        + (bad === 'cap' ? A.box(38, 50, 60, 104, C.sea) + A.box(26, 40, 20, 124, C.night, 5) + A.text(36, 98, 17, '鏡', C.paper) + A.text(36, 118, 17, '頭', C.paper) + A.text(36, 138, 17, '蓋', C.paper) + A.text(36, 78, 14, '●', C.red) : '')
        + A.shaded(A.rrect(74, 28, 252, 160, 16), C.ink, 1000) + A.box(74, 152, 252, 12, C.yellow)
        + (bad === 'selfie' ? A.oval(200, 104, 72, 72, C.sand) + A.oval(200, 104, 60, 60, C.night) + A.oval(200, 104, 42, 42, C.sea) + A.oval(200, 104, 20, 20, C.ink) + A.path('M168 82 C174 68 186 62 198 62 L190 74 C182 78 176 84 174 92Z', C.paper) : A.box(130, 64, 160, 70, C.sea) + A.text(210, 108, 24, '取景窗', C.sand)), 'pw-cam ' + bad);
      const man = (side, badge, o) => `<div class="pw-man ${side}" data-mood="bored">${A.person(side === 'a' ? 0 : Math.PI, Object.assign({ badge, tilt: 0 }, o))}</div>`;
      return A.back(A.box(-1000, -1000, 2000, 2000, C.red) + folds + A.box(-1000, 108, 2000, 900, C.sea) + A.box(-1000, 104, 2000, 14, C.yellow) + flag(-392, C.sea, '●', 1) + flag(72, C.teal, '■', -1))
        + man('a', '●', { cloth: C.sea, skin: '#f0a868', hair: C.ink, style: 6 }) + man('z', '■', { cloth: C.teal, skin: '#8a4a35', hair: C.paper, style: 0 })
        + '<div class="pw-hands">' + A.put([-60, -40, 120, 80], A.iconAt('shake', 0, 0, 105)) + '</div>'
        + A.put([-440, -260, 560, 520], A.box(-322, -246, 324, 56, C.paper) + A.box(-322, -196, 324, 6, C.yellow) + A.text(-160, -206, 32, '和平協議簽署典禮', C.red, 'letter-spacing="3"') + A.shaded('M-350 92 H30 L50 250 H-370Z', C.paper, -40) + A.box(-362, 80, 404, 18, C.ink) + A.box(-210, 58, 100, 24, C.sand) + A.text(-160, 190, 34, '和平', C.red, 'letter-spacing="20"'))
        + '<div class="pw-now">握手！</div>' + cam('selfie') + cam('cap');
    },
    waits: true,    // 本來就要停在按鈕上等，直播不催
    beat: true,     // 握手時不要還喊「等一下」
    readyLimit: 7,
    cheer: false,   // 按下去沒有歡呼，由照片決定大家的反應
    bonus: { label: '第一次握手就拍到', check: c => c.data.hits < 1 },
    chant: '等一下…',
    lines: {
      early: ['攝影師你還好嗎', '快門在上面啦'],
      angry: ['下一個記者會幾點', '他們手舉到發抖了'],
      bored: ['三百年都等了', '他們手汗好多', '快點，他們要反悔了', '我的稿子已經寫好了', '（調整領帶）'],
      hope: ['要拍了！', '看鏡頭！', '我瀏海有沒有亂', '（屏息）'],
      sad: ['啊～～～', '欸——！', '他們又分開了', '重來！'],
      ready: ['等他們握手！', '抓準時機！', '還沒還沒…'],
      cheer: ['啊～～～～', '完了。', '我的天', '快跑！', '誰請他來拍的'],
    },
    init(c) {
      const d = c.data;
      d.bad = lastBad = lastBad === 'cap' ? 'selfie' : 'cap';
      d.hit = false; d.say = 1; d.shaking = false; d.hits = 0; myFace = '';
      c.$('.pw-cam.' + d.bad).classList.add('on');
      this.pose(c, 0);
    },
    // 依時間擺兩位領袖的位置。near：0 = 分開，1 = 握到手
    pose(c, t) {
      const p = t % CYCLE;
      const near = p < IN ? p / IN : p < IN + SHAKE(c) ? 1 : Math.max(0, 1 - (p - IN - SHAKE(c)) / OUT);
      const shaking = c.data.shaking = near === 1;
      const a = c.$('.pw-man.a'), z = c.$('.pw-man.z');
      const bob = shaking ? Math.sin(t * 22) * .5 : 0;
      a.style.transform = `translate(${near * 8}vmin,${bob}vmin)`;
      z.style.transform = `translate(${near * -8}vmin,${-bob}vmin)`;
      a.dataset.mood = z.dataset.mood = shaking ? 'ready' : near > 0 && p < IN ? 'idle' : 'bored';
      c.$('.pw-hands').style.opacity = c.$('.pw-now').style.opacity = shaking ? 1 : 0;
    },
    update(c, dt) {
      const d = c.data;
      if (c.state === 'pressed') return;   // 停在按下的那一刻
      const was = d.shaking;
      this.pose(c, c.t);
      if (was && !d.shaking && c.state === 'ready') d.hits++;   // 手停在快門上，看著他們握完又分開
      if (c.state === 'ready') c.stay();
      if (c.p > .5 && (d.say -= dt) <= 0) { d.say = 2.4; c.btnSay(c.pick(SAY[d.bad])); }
      if (c.state === 'ready') c.setHint(c.holding ? '放開，等他們握手' : d.shaking && c.tell ? '就是現在！' : '等他們握手再點');
    },
    // 沒握到手就按：快門沒反應，算失手
    onTap(c) {
      if (c.data.shaking) return true;
      c.data.hits = Math.max(1, c.data.hits + 1);
      c.report('blink'); c.fail();
      c.btnSay(c.pick(['底片很貴欸', '他們還沒握到', '你是在拍桌子嗎']));
      c.setHint('還沒握到手！等「握手！」亮起來再點');
      return false;
    },
    endings: [
      ['selfie', '整張照片都是你的臉。兩邊都問：「這誰？」然後就吵起來了。', '拍下歷史性的一刻（鏡頭朝哪邊？）', () => true],
      ['cap', '鏡頭蓋沒開。兩邊說沒拍到就不算，當場把合約撕了。', '拍下歷史性的一刻（鏡頭有打開嗎？）', () => true],
    ],
    onPress(c) {
      const d = c.data, x = TEXT[d.bad];
      d.hit = d.shaking;
      c.ending(d.bad === 'selfie' ? 0 : 1);
      c.sfx.shutter();
      c.mood = 'ready';
      const fx = document.createElement('div');
      fx.className = 'fx pw-fx';
      fx.innerHTML = `<div class="pw-frame">${picture(d.bad, d.hit)}<p>歷史性的一刻</p></div><div class="pw-later">三分鐘後</div>
        <div class="pw-war"><div class="at">${warScene(window.Art)}<div class="pw-tank a">${TANK(window.Art, window.Art.C.sea, '●')}</div><div class="pw-tank z">${TANK(window.Art, window.Art.C.teal, '■')}</div></div><strong>和平協議</strong></div>`;
      c.stage.appendChild(fx);
      // 玩家可能提早跳過，fx 被拿掉之後就什麼都不做
      const at = (ms, fn) => setTimeout(() => { if (fx.isConnected) fn(); }, ms);
      at(300, () => fx.classList.add('photo'));
      at(1300, () => { c.mood = 'sad'; c.sfx.sad(); c.chorus('cheer', 7); });
      at(2600, () => fx.classList.add('later'));
      at(3600, () => { fx.classList.add('war'); c.report('war'); });
      const war = fx.querySelector('.pw-war');
      for (let i = 0; i < 16; i++) at(3700 + i * 190, () => {
        const right = i % 2, W = fx.clientWidth, H = fx.clientHeight;
        const s = document.createElement('span');
        s.innerHTML = window.Art.icon(c.pick(['rocket', 'bomb', 'paper', 'pie', 'shoe']));
        war.appendChild(s);
        const x0 = W * (right ? .84 : .16), x1 = W * (right ? c.rnd(.08, .4) : c.rnd(.6, .92)), y0 = H * .6, y1 = H * c.rnd(.52, .68), top = H * c.rnd(.1, .3);
        const tf = (px, py, r) => `translate(${px}px,${py}px) translate(-50%,-50%) rotate(${r}deg)`;
        const fly = s.animate([{ transform: tf(x0, y0, 0), easing: 'ease-out' }, { transform: tf((x0 + x1) / 2, top, right ? -180 : 180), easing: 'ease-in' }, { transform: tf(x1, y1, right ? -360 : 360) }], { duration: 750, fill: 'forwards' });
        fly.onfinish = () => { s.innerHTML = window.Art.icon('boom'); s.classList.add('boom'); c.sfx.boom(); setTimeout(() => s.remove(), 420); };
      });
      return {
        delay: 7600,
        headline: x.head, clip: 'photo-' + d.bad,
        html: `<div class="pw-frame small">${picture(d.bad, d.hit)}<p>歷史性的一刻</p></div><b>${x.b}</b>
          <p>${x.p}${d.hit ? '<br>時間倒是按得很準。' : '<br>而且他們那時候根本還沒握到。'}</p>`,
      };
    },
    css: `
[data-scene=photo] #btnWrap{left:calc(50% + 25vmin);top:calc(52% - 1.4vmin);width:18vmin;height:13.5vmin}
.pw-now{position:absolute;left:-20vmin;top:-22.6vmin;transform:translateX(-50%);padding:.4vmin 2vmin;background:#f2b632;color:#17323d;font-weight:900;font-size:4.2vmin;line-height:1.3}
.pw-man{position:absolute;top:-19vmin;width:22vmin;height:33vmin}
.pw-man.a{left:-47vmin}.pw-man.z{left:-15vmin}
.riso .pw-man>*{position:absolute;left:0;top:0;width:100%;height:100%}
.pw-hands{position:absolute;left:-20vmin;top:5.6vmin}
.riso .pw-cam{display:none}
.riso .pw-cam.on{display:block}

.pw-fx{position:absolute;inset:0 0 44px;z-index:16;pointer-events:none;overflow:hidden}
.pw-fx>*{position:absolute;opacity:0}
.pw-fx .pw-frame{left:50%;top:46%;width:min(74vmin,560px);transform:translate(-50%,-50%) rotate(-3deg) scale(.3)}
.pw-fx.photo .pw-frame{opacity:1;transform:translate(-50%,-50%) rotate(-3deg);transition:transform .45s cubic-bezier(.2,1.4,.4,1),opacity .2s}
.pw-frame{background:#fff6e2;padding:2.2% 2.2% 0;box-shadow:12px 12px 0 #17323d;color:#17323d;text-align:center}
.pw-frame p{font-size:18px;font-weight:900;letter-spacing:.2em;padding:10px 0;margin:0}
.pw-frame.small{width:210px;margin:0 auto 14px;padding:8px 8px 0;transform:rotate(-3deg);box-shadow:6px 6px 0 #17323d}
.pw-frame.small p{font-size:13px;padding:6px 0;margin:0}
.pw-pic{position:relative;aspect-ratio:3/2;overflow:hidden}
.pw-pic.cap{background:#0f2530}
.pw-pic.cap::after{content:"";position:absolute;inset:0;background:var(--art-dots);opacity:.5}
.pw-pic.selfie{background:#e8462f}
.riso .pw-me>*{position:absolute;left:-8%;top:-62%;width:124%;height:auto;aspect-ratio:148/222;transform:rotate(7deg)}
.riso .pw-far img{position:absolute;left:2%;top:4%;width:17%}
.pw-later{inset:0;background:#17323d;color:#f2b632;font-size:11vmin;font-weight:900;letter-spacing:.15em;display:flex;align-items:center;justify-content:center;transition:opacity .25s}
.pw-fx.later .pw-later{opacity:1}
.pw-war{inset:0;transition:opacity .2s}
.pw-war .at{top:60%}
.pw-fx.war .pw-war{opacity:1;animation:pwquake .16s linear infinite}
@keyframes pwquake{0%,100%{transform:none}30%{transform:translate(-4px,3px)}70%{transform:translate(4px,-3px)}}
.pw-war strong{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%) rotate(-5deg);background:#fff6e2;color:#e8462f;font-size:7vmin;letter-spacing:.12em;padding:1vmin 4vmin;white-space:nowrap;
  text-decoration:line-through;text-decoration-color:#17323d;text-decoration-thickness:1vmin;box-shadow:1.2vmin 1.2vmin 0 #17323d}
.pw-war span{position:absolute;left:0;top:0;width:12vmin;height:12vmin}
.riso .pw-war span img{width:100%}
.pw-war span.boom{width:20vmin;height:20vmin}
.riso .pw-tank{position:absolute;top:-9vmin;left:calc(-50vw + 3vmin);width:34vmin}
.riso .pw-tank.z{left:auto;right:calc(-50vw + 3vmin);transform:scaleX(-1)}
@media (max-aspect-ratio:3/4){.pw-war .at{top:62%}.riso .pw-tank{width:44vmin;top:-14vmin}}
`,
  });
})();
