// 歷史性的一刻：兩國領袖要握手言和，全世界等你拍下來。抓準握手的那一瞬間點下去。
// 照片一定會拍壞：不是鏡頭朝著自己（只剩大臉），就是鏡頭蓋沒開（一團黑），然後兩國就打起來了。
// 是哪一種，開始時就看得出來：鏡頭朝你，或是鏡頭上蓋著蓋子。國家是虛構的，不要換成真的。
(function () {
  const CYCLE = 3.4, IN = 1.2, SHAKE = .95, OUT = .45;   // 走近、握手、分開，剩下的時間互瞪
  let lastBad = Math.random() < .5 ? 'cap' : 'selfie';
  const SAY = {
    cap: ['我什麼都看不到', '好暗喔', '現在是晚上嗎？'],
    selfie: ['你今天很好看', '看我這邊', '咦，這是你的鼻孔嗎'],
  };
  const TEXT = {
    cap: { mark: '鏡頭蓋沒開', head: '歷史性的一刻：一團黑', b: '鏡頭蓋沒開。', p: '沒有照片，就沒有握手。兩國說：「那就當作沒發生過。」' },
    selfie: { mark: '鏡頭拍到自己了', head: '歷史性的一刻：一張大臉', b: '整張照片都是你的臉。', p: '兩國都以為你是對方派來搶鏡頭的。' },
  };
  const picture = (bad, hit) => bad === 'cap' ? '<div class="pw-pic cap"></div>'
    : `<div class="pw-pic selfie"><i>${hit ? '🤝' : '🧍'}</i><u>😁</u></div>`;

  PIN.register({
    id: 'photo',
    color: '#c0392b',
    music: { bpm: 76, root: 196, bass: [0, null, 0, null, -5, null, -5, null], lead: [12, null, 7, null, 9, 7, 4, null, 5, null, 9, null, 7, null, null, null], amb: [500, .03] },
    title: '歷史性的一刻',
    subtitle: '兩國打了三百年，今天要握手言和。你負責拍照。',
    tip: '手先停在快門上，等他們握到手的那一瞬間再點',
    live: { who: '手', place: '和平協議簽署現場' },
    bg: 'linear-gradient(#6d2430 0 calc(52% + 12vmin),#8c6a45 calc(52% + 12vmin),#5f452b 100%)',
    props: `<div class="pw-drape"></div><div class="pw-flag">●</div><div class="pw-flag z">■</div><div class="pw-banner">和平協議簽署典禮</div><div class="pw-now">握手！</div>
      <div class="pw-man a"><b>😐</b><i>●</i></div><div class="pw-man z"><b>😐</b><i>■</i></div><div class="pw-hands">🤝</div>
      <div class="pw-tripod"></div><div class="pw-cam"><em>閃光</em><em>變焦</em><div class="pw-lens"></div></div>`,
    readyLimit: 7,
    cheer: false,   // 按下去沒有歡呼，由照片決定大家的反應
    bonus: { label: '握手的瞬間按下', check: c => c.data.hit },
    chant: '等一下…',
    lines: {
      bored: ['三百年都等了', '他們手汗好多', '快點，他們要反悔了', '我的稿子已經寫好了', '（調整領帶）'],
      hope: ['要拍了！', '看鏡頭！', '歷史課本會用這張', '（屏息）'],
      sad: ['啊～～～', '欸——！', '他們又分開了', '重來！'],
      ready: ['等他們握手！', '抓準時機！', '還沒還沒…'],
      cheer: ['啊～～～～', '完了。', '我的天', '快跑！', '誰請他來拍的'],
    },
    init(c) {
      const d = c.data;
      d.bad = lastBad = lastBad === 'cap' ? 'selfie' : 'cap';
      d.hit = false; d.say = 1; d.shaking = false;
      c.$('.pw-cam').classList.add(d.bad);
      this.pose(c, 0);
    },
    // 依時間擺兩位領袖的位置。near：0 = 分開，1 = 握到手
    pose(c, t) {
      const p = t % CYCLE;
      const near = p < IN ? p / IN : p < IN + SHAKE ? 1 : Math.max(0, 1 - (p - IN - SHAKE) / OUT);
      const shaking = c.data.shaking = near === 1;
      const a = c.$('.pw-man.a'), z = c.$('.pw-man.z');
      const bob = shaking ? Math.sin(t * 22) * .5 : 0;
      a.style.transform = `translate(${near * 8}vmin,${bob}vmin)`;
      z.style.transform = `translate(${near * -8}vmin,${-bob}vmin)`;
      a.firstChild.textContent = z.firstChild.textContent = shaking ? '😄' : near > 0 && p < IN ? '🙂' : '😒';
      c.$('.pw-hands').style.opacity = c.$('.pw-now').style.opacity = shaking ? 1 : 0;
    },
    update(c, dt) {
      const d = c.data;
      if (c.state === 'pressed') return;   // 停在按下的那一刻
      this.pose(c, c.t);
      if (c.p > .5 && (d.say -= dt) <= 0) { d.say = 2.4; c.btnSay(c.pick(SAY[d.bad])); }
      if (c.state === 'ready') c.setHint(c.holding ? '放開，等他們握手' : d.shaking ? '就是現在！' : '等他們握手再點');
    },
    onPress(c) {
      const d = c.data, x = TEXT[d.bad];
      d.hit = d.shaking;
      c.sfx.shutter();
      c.mood = 'ready';
      const fx = document.createElement('div');
      fx.className = 'fx pw-fx';
      fx.innerHTML = `<div class="pw-frame">${picture(d.bad, d.hit)}<p>歷史性的一刻</p></div><div class="pw-later">三分鐘後</div>
        <div class="pw-war"><div class="pw-tank a"></div><div class="pw-tank z"></div><strong>和平協議</strong></div>`;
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
        s.textContent = c.pick(['🚀', '💣', '📄', '🥧', '👞']);
        war.appendChild(s);
        const x0 = W * (right ? .84 : .16), x1 = W * (right ? c.rnd(.08, .4) : c.rnd(.6, .92)), y0 = H * .6, y1 = H * c.rnd(.52, .68), top = H * c.rnd(.1, .3);
        const tf = (px, py, r) => `translate(${px}px,${py}px) translate(-50%,-50%) rotate(${r}deg)`;
        const fly = s.animate([{ transform: tf(x0, y0, 0), easing: 'ease-out' }, { transform: tf((x0 + x1) / 2, top, right ? -180 : 180), easing: 'ease-in' }, { transform: tf(x1, y1, right ? -360 : 360) }], { duration: 750, fill: 'forwards' });
        fly.onfinish = () => { s.textContent = '💥'; s.classList.add('boom'); c.sfx.boom(); setTimeout(() => s.remove(), 420); };
      });
      return {
        delay: 7600,
        headline: x.head,
        html: `<div class="pw-frame small">${picture(d.bad, d.hit)}<p>歷史性的一刻</p></div><b>${x.b}</b>
          <p>${x.p}${d.hit ? '<br>時機倒是抓得很準。' : '<br>而且你按的時候，他們根本還沒握到手。'}</p>`,
      };
    },
    css: `
[data-scene=photo] #btnWrap{left:calc(50% + 25vmin);top:52%;width:13vmin;height:9vmin}
[data-scene=photo] #btn{background:linear-gradient(#ff7a6b,#c0392b);border-radius:3vmin 3vmin 1vmin 1vmin;
  box-shadow:0 .8vmin 0 #7a1f17,0 0 calc(1vmin + var(--glow)*7vmin) calc(var(--glow)*2vmin) rgba(255,140,120,.7)}
[data-scene=photo] .eye{width:5vmin;height:5vmin;margin:-2.5vmin 0 0 -2.5vmin;top:50%}
[data-scene=photo] .pupil{width:2.2vmin;height:2.2vmin;margin:-1.1vmin}
.pw-drape{position:absolute;left:0;right:0;top:0;height:calc(52% + 12vmin);background:repeating-linear-gradient(90deg,rgba(0,0,0,.2) 0,rgba(255,255,255,.05) 3vmin,rgba(0,0,0,.2) 7vmin);box-shadow:inset 0 -1.2vmin 0 #c9a75c}
.pw-flag{position:absolute;left:calc(50% - 57vmin);top:calc(52% - 14vmin);width:11vmin;height:8vmin;background:#2b4c86;color:#ffe066;font-size:4vmin;line-height:8vmin;text-align:center}
.pw-flag::after{content:"";position:absolute;left:-1vmin;top:-1vmin;width:1vmin;height:31vmin;background:#c9a75c;border-radius:1vmin}
.pw-flag.z{left:calc(50% + 2vmin);background:#a5562a}
.pw-banner{position:absolute;left:calc(50% - 20vmin);top:calc(52% - 24vmin);transform:translateX(-50%);padding:1.2vmin 3vmin;background:#f4ead0;color:#6d2430;font-weight:900;font-size:3.4vmin;letter-spacing:.12em;white-space:nowrap;box-shadow:0 .6vmin 0 #c9a75c}
.pw-now{position:absolute;left:calc(50% - 22vmin);top:calc(52% - 16vmin);transform:translateX(-50%);font-weight:900;font-size:4.4vmin;color:#ffe066;text-shadow:0 .4vmin 0 rgba(0,0,0,.4)}
.pw-man{position:absolute;top:calc(52% - 8vmin);width:13vmin;height:24vmin}
.pw-man.a{left:calc(50% - 45vmin)}
.pw-man.z{left:calc(50% - 13vmin)}
.pw-man b{position:absolute;left:0;right:0;top:0;text-align:center;font-size:10vmin;line-height:1;z-index:1}
.pw-man i{position:absolute;left:1vmin;right:1vmin;top:8.6vmin;bottom:0;border-radius:4vmin 4vmin 0 0;background:#2b4c86;color:#ffe066;font-style:normal;font-size:3.6vmin;text-align:center;line-height:9vmin}
.pw-man.z i{background:#a5562a}
.pw-hands{position:absolute;left:calc(50% - 22.5vmin);top:calc(52% + 4vmin);transform:translate(-50%,-50%);font-size:7vmin;line-height:1;z-index:2}
.pw-cam{position:absolute;left:calc(50% + 25vmin);top:calc(52% + 4vmin);width:32vmin;height:20vmin;transform:translateX(-50%);background:linear-gradient(#45454f,#22222a);border-radius:2.4vmin;box-shadow:0 1vmin 0 #111}
.pw-cam em{position:absolute;top:-3vmin;left:1vmin;width:7.4vmin;height:4vmin;z-index:-1;border-radius:1vmin 1vmin 0 0;background:#6d6d7a;color:#fff;font-style:normal;font-size:2.1vmin;line-height:3.4vmin;text-align:center}
.pw-cam em+em{left:auto;right:1vmin}
.pw-lens{position:absolute}
.pw-cam.selfie .pw-lens{left:50%;top:50%;width:14vmin;height:14vmin;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 40% 35%,#7d93bd,#1a2233 55%,#05070c);box-shadow:0 0 0 1.4vmin #2c2c34,0 0 0 2vmin #5a5a64}
.pw-cam.cap .pw-lens{left:-6.4vmin;top:3.4vmin;width:7vmin;height:13vmin;background:linear-gradient(#5a5a64,#2c2c34)}
.pw-cam.cap .pw-lens::before{content:"蓋";position:absolute;left:-2.8vmin;top:-1vmin;width:3.4vmin;height:15vmin;border-radius:1vmin 0 0 1vmin;background:#0c0c10;color:#e8e4f0;font-size:2.6vmin;font-weight:900;display:flex;align-items:center;justify-content:center}
.pw-tripod{position:absolute;left:calc(50% + 25vmin);top:calc(52% + 22vmin);width:24vmin;height:26vmin;transform:translateX(-50%);
  background:linear-gradient(105deg,transparent 47%,#2a2a30 47% 50%,transparent 50%),linear-gradient(75deg,transparent 50%,#2a2a30 50% 53%,transparent 53%)}

.pw-fx{position:absolute;inset:0 0 44px;z-index:13;pointer-events:none;overflow:hidden}
.pw-fx>*{position:absolute;opacity:0}
.pw-fx .pw-frame{left:50%;top:46%;width:min(74vmin,560px);transform:translate(-50%,-50%) rotate(-3deg) scale(.3)}
.pw-fx.photo .pw-frame{opacity:1;transform:translate(-50%,-50%) rotate(-3deg);transition:transform .45s cubic-bezier(.2,1.4,.4,1),opacity .2s}
.pw-frame{background:#fff;padding:2.2% 2.2% 0;border-radius:4px;box-shadow:0 10px 40px rgba(0,0,0,.45);color:#333;text-align:center}
.pw-frame p{font-size:18px;font-weight:700;letter-spacing:.2em;padding:10px 0;margin:0}
.pw-frame.small{width:240px;margin:0 auto 14px;padding:8px 8px 0;transform:rotate(-3deg);box-shadow:0 6px 18px rgba(0,0,0,.25)}
.pw-frame.small p{font-size:13px;padding:6px 0}
.pw-pic{position:relative;aspect-ratio:3/2;overflow:hidden;container-type:inline-size}
.pw-pic.cap{background:#050506}
.pw-pic.selfie{background:#6d2430}
.pw-pic u{position:absolute;text-decoration:none;left:54%;top:54%;transform:translate(-50%,-50%) rotate(8deg);font-size:92cqw;line-height:1}
.pw-pic i{position:absolute;left:1%;top:2%;font-style:normal;font-size:11cqw;line-height:1}
.pw-later{inset:0;background:#0b0910;color:#fff;font-size:8vmin;font-weight:900;letter-spacing:.2em;display:flex;align-items:center;justify-content:center;transition:opacity .25s}
.pw-fx.later .pw-later{opacity:1}
.pw-war{inset:0;background:linear-gradient(#3a0d14,#c2431f 62%,#4b3524 62%,#2c1e14);transition:opacity .2s}
.pw-fx.war .pw-war{opacity:1;animation:pwquake .16s linear infinite}
@keyframes pwquake{0%,100%{transform:none}30%{transform:translate(-4px,3px)}70%{transform:translate(4px,-3px)}}
.pw-war strong{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%) rotate(-5deg);background:#f4ead0;color:#6d2430;font-size:6vmin;letter-spacing:.15em;padding:1vmin 4vmin;white-space:nowrap;
  text-decoration:line-through;text-decoration-thickness:.8vmin}
.pw-war span{position:absolute;left:0;top:0;font-size:8vmin;line-height:1}
.pw-war span.boom{font-size:15vmin}
.pw-tank{position:absolute;top:60%;left:4%;width:22vmin;height:9vmin;border-radius:2vmin 2vmin 4vmin 4vmin;background:linear-gradient(#2b4c86 55%,#16243f 55%)}
.pw-tank::before{content:"●";position:absolute;left:5vmin;top:-5vmin;width:11vmin;height:6vmin;border-radius:2vmin 2vmin 0 0;background:#2b4c86;color:#ffe066;font-size:3.4vmin;line-height:5.6vmin;text-align:center}
.pw-tank::after{content:"";position:absolute;left:14vmin;top:-5vmin;width:12vmin;height:1.8vmin;background:#16243f;transform:rotate(-14deg)}
.pw-tank.z{left:auto;right:4%;background:linear-gradient(#a5562a 55%,#4c2410 55%)}
.pw-tank.z::before{content:"■";background:#a5562a;left:6vmin}
.pw-tank.z::after{background:#4c2410;left:-4vmin;transform:rotate(14deg)}
`,
  });
})();
