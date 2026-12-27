// 全球直播的畫面：LIVE 標記與觀看人數、REC 時碼與取景框、彈幕、下方快訊、各地連線、慢動作重播小窗（window.Live）。
// 重播小窗是把現場的道具、按鈕、手複製一份，再照錄下來的每一格重演，所以看到的就是玩家剛剛的操作。
(function () {
  const C = window.Commentary, Sfx = window.Sfx;
  const Live = window.Live = {};
  const KEEP = 1.8;        // 重播從關鍵時刻前幾秒開始
  const TAIL = .5;         // 關鍵時刻之後再錄多久
  const SLOW = .5;         // 重播速度
  const FREEZE = .9;       // 停格秒數
  // 會觸發重播的操作，與小窗上的標題
  const REPLAY = { release: '剛剛那一下', tired: '明明碰到了', slip: '滑掉的瞬間', caught: '被抓到的瞬間', scared: '嚇到它的瞬間', pushed: '被頂回來', fooled: '被騙的瞬間', zapped: '觸電的瞬間', empty: '空的！', grab: '夾空的瞬間', wrong: '按錯的瞬間', dodge: '按鈕閃躲', offbeat: '掉拍的瞬間', offzero: '點錯時間', blink: '拍早了的瞬間', press: '歷史性的一刻' };

  // 彈幕只跑畫面上緣這幾排，而且排在按鈕和手的後面，不擋操作；按下的那一刻才放開整片洗版
  const LANES = 3, LANE_H = 36;
  const laneTop = () => els.stage.clientWidth < els.stage.clientHeight * .75 ? 124 : 58;   // 直式畫面沒有兩側的空間，往下放到狀態列底下
  const CHAT_GAP = { idle: 2.2, reaching: 1.5, ready: .8 };
  const CHAT_N = { press: 26, release: 5, closer: 5, farther: 5, tired: 6, over: 5, war: 6 };   // 一件事引來幾則，其他是 2
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let queue = [], lanes = [], chatT = 0, flood = false, opt = {}, recAt = 0;
  let els, log = null, buf = [], pending = null, play = null, cam = null;
  let newsAt = -9, reactLeft = 0, shown = 82, clock = 0;

  Live.mount = function (stage) {
    const box = document.createElement('div');
    box.id = 'live';
    box.setAttribute('aria-hidden', 'true');
    box.className = 'hide';
    box.innerHTML = `
      <div class="lv-corners"><i></i><i></i><i></i><i></i></div>
      <div class="lv-badge">全球直播<b></b></div>
      <div class="lv-rec"><i></i>REC <time></time></div>
      <div class="lv-replay"><div class="lv-view"></div><div class="lv-tag"></div><div class="lv-mark"></div></div>
      <div class="lv-react"><span></span><div><small></small><p></p></div></div>
      <div class="lv-news"><b>快訊</b><p></p></div>`;
    stage.appendChild(box);
    const chat = document.createElement('div');
    chat.id = 'danmu';
    stage.insertBefore(chat, stage.querySelector('#btnWrap'));
    const q = s => box.querySelector(s);
    els = {
      stage, box, chat, rec: q('.lv-rec time'), viewers: q('.lv-badge b'), replay: q('.lv-replay'), view: q('.lv-view'), tag: q('.lv-tag'), mark: q('.lv-mark'),
      react: q('.lv-react'), reactFace: q('.lv-react span'), reactName: q('.lv-react small'), reactText: q('.lv-react p'),
      news: q('.lv-news p'),
    };
  };

  Live.chatOff = false;
  Live.replaying = () => !!play;
  Live.setChatOff = function (v) { Live.chatOff = v; if (v) clearChat(); };
  function clearChat() { queue = []; lanes = []; flood = false; els.chat.className = ''; els.chat.innerHTML = ''; }
  // 發一則彈幕。每一排的速度固定，前一則完全進場後才輪到下一則，所以不會疊在一起
  function shoot(text) {
    const W = els.stage.clientWidth, n = flood ? Math.floor((els.stage.clientHeight * .72 - laneTop()) / LANE_H) : els.stage.clientHeight < 480 ? 1 : els.stage.clientWidth < els.stage.clientHeight * .75 ? 2 : LANES;
    const free = [];
    for (let i = 0; i < n; i++) if ((lanes[i] || 0) <= clock) free.push(i);
    if (!free.length) return false;
    const i = free[Math.random() * free.length | 0], v = W / (6.4 + i % 3 * .9);
    const e = document.createElement('span');
    e.textContent = text;
    e.style.top = laneTop() + i * LANE_H + 'px';
    els.chat.appendChild(e);
    const w = e.offsetWidth;
    e.style.animationDuration = (W + w) / v + 's';
    e.addEventListener('animationend', () => e.remove());
    lanes[i] = clock + (w + 48) / v;
    return true;
  }
  function runChat(dt, state) {
    if (Live.chatOff || still || opt.quiet) return;
    chatT -= dt;
    if (chatT > 0) return;
    if (queue.length) { if (shoot(queue[0])) queue.shift(); chatT = flood ? .05 : .2; return; }
    if (!CHAT_GAP[state]) return;   // 按下之後不再閒聊
    shoot(C.chat(log, state, null, state === 'ready' ? opt.ready : state === 'idle' && opt.idle && Math.random() < .5 ? opt.idle : null));   // 沒人動的時候，一半講這一關的事
    chatT = CHAT_GAP[state] * (.6 + Math.random() * .8);
  }

  // 每關開始時呼叫。info: { who, place }；o: { quiet: 沒有彈幕, ready: 碰到按鈕時的彈幕句子 }
  Live.begin = function (info, o) {
    log = C.create(info);
    opt = o || {};
    clearChat(); chatT = 1; recAt = clock;
    els.box.classList.remove('tally');
    buf = []; pending = null; play = null; shown = 82; reactLeft = 0; newsAt = -9;
    els.box.classList.remove('hide');
    els.replay.classList.remove('show');
    els.react.classList.remove('show');
    Live.rebuild();
    Live.report('open', 0);
  };
  Live.hide = function () { els.box.classList.add('hide'); clearChat(); log = null; play = null; pending = null; };

  // 複製現場。視窗大小改變時也要重做。
  Live.rebuild = function () {
    els.view.innerHTML = '';
    cam = document.createElement('div');
    cam.className = 'lv-cam';
    cam.style.background = els.stage.style.background;
    const copy = id => { const n = els.stage.querySelector(id).cloneNode(true); cam.appendChild(n); return n; };
    cam._props = copy('#props');
    cam._btn = copy('#btnWrap');
    // 前景裡會動的東西（class 是 mv，例如杯子）逐格錄下來，重播才對得上
    cam._mv = [...copy('#front').querySelectorAll('.mv')];
    cam._src = [...els.stage.querySelectorAll('#front .mv')];
    cam._arm = copy('#arm');
    cam._pupil = cam._btn.querySelector('.pupil');
    cam._inner = cam._btn.firstElementChild;
    els.view.appendChild(cam);
    play = null; pending = null; buf = [];
    els.replay.classList.remove('show');
  };

  Live.newAttempt = function () { if (!pending) buf = []; };

  // 每一格錄一次現場。g: 按鈕中心與尺寸
  Live.sample = function (t, s) {
    if (!log) return;
    s.t = t;
    if (cam._src.length) s.mv = cam._src.map(e => e.style.cssText);
    buf.push(s);
    if (buf.length > 600) buf.shift();
    if (pending && t >= pending.at + TAIL) {
      play = { frames: buf.filter(f => f.t >= pending.at - KEEP), at: pending.at, text: pending.text, pos: 0, frozen: 0, loop: pending.loop };
      const near = play.frames.reduce((a, f) => Math.abs(f.t - pending.at) < Math.abs(a.t - pending.at) ? f : a), m = /\+ (-?[\d.]+)px/.exec(near.btn);
      const room = Math.min(els.stage.clientWidth, els.stage.clientHeight) * .5 * 16 / 9 * .3;
      play.dx = m && Math.abs(+m[1]) > room ? +m[1] : 0;
      play.pos = play.frames[0].t;
      // 道具可能在關卡中變過，重播前換成最新的
      const props = els.stage.querySelector('#props').cloneNode(true);
      cam._props.replaceWith(props); cam._props = props;
      cam._inner.querySelector('.label').textContent = els.stage.querySelector('#btn .label').textContent;
      els.tag.textContent = '慢動作重播｜' + pending.title;
      els.mark.classList.remove('show');
      els.mark.textContent = play.text;
      els.replay.classList.add('show');
      Sfx.replay();
      pending = null;
    }
  };

  // 玩家做了一件事：更新快訊、各地反應，必要時排一段重播
  Live.report = function (kind, t, extra) {
    if (!log) return;
    const r = C.report(log, kind, t, extra);
    if (!Live.chatOff && kind !== 'open' && !(kind === 'ready' && opt.ready)) {
      if (kind === 'press') { flood = true; queue = []; els.chat.className = 'flood'; }
      for (let i = CHAT_N[r.voice] || 2; i > 0 && queue.length < 30; i--) queue.push(C.chat(log, r.voice, r.facts));
      chatT = Math.min(chatT, .15);
    }
    const minor = kind === 'start' || kind === 'aligned' || kind === 'open';
    if (!minor || clock - newsAt > 1.4) {
      els.news.textContent = r.news;
      els.news.classList.remove('fresh'); void els.news.offsetWidth; els.news.classList.add('fresh');
      newsAt = clock;
      els.reactFace.innerHTML = window.Art.person(0);
      els.reactName.textContent = r.place.name + '連線';
      els.reactText.textContent = kind === 'ready' && opt.ready ? opt.ready[Math.floor(Math.random() * opt.ready.length)] : r.react;   // 要等時機的關卡，不要喊「按！」
      els.react.classList.add('show');
      reactLeft = 3.2;
    }
    if (REPLAY[kind] && buf.length) {
      const f = r.facts;
      const text = f.mark ? f.mark : kind === 'release' ? `差 ${f.cm} 公分` : kind === 'tired' ? `停了 ${f.secs} 秒` : kind === 'press' ? '按下！' : `第 ${f.times} 次`;
      pending = { at: buf[buf.length - 1].t, title: REPLAY[kind], text, loop: kind === 'press' };
    }
  };

  Live.headline = cleared => C.headlineOf(log, cleared);
  Live.stats = () => log && C.stats(log);
  Live.recap = () => C.recap(log, 4);
  Live.recapHtml = function (cleared, headline) {
    const items = C.recap(log, 4).map(o => `<li class="${o.kind}"><time>${o.t.toFixed(1)} 秒</time>${o.text}</li>`).join('');
    return `<div class="recap"><small>全球頭條</small><strong>${headline || C.headline(log, cleared)}</strong><ul>${items}</ul><button class="get-paper">做成報紙</button></div>`;
  };

  function draw(f) {
    const W = els.stage.clientWidth, H = els.stage.clientHeight;
    const vw = els.view.clientWidth, vh = els.view.clientHeight;
    const z = vh / (Math.min(W, H) * .5);
    cam.style.width = W + 'px'; cam.style.height = H + 'px';
    // 鏡頭對著按下那一刻按鈕的位置，按鈕跳開時才看得出來；按鈕跑很遠時跟過去
    cam.style.transform = `translate(${vw / 2 - (f.cx + (play.dx || 0)) * z}px,${vh * .62 - f.cy * z}px) scale(${z})`;
    cam._btn.style.transform = f.btn;
    if (f.mv) cam._mv.forEach((e, i) => { e.style.cssText = f.mv[i]; });
    cam._arm.style.height = f.h + 'px';
    cam._arm.style.left = f.x + 'px';
    cam._pupil.style.transform = f.pupil;
    cam._inner.style.setProperty('--glow', f.glow);
    cam._inner.className = f.btnCls;
    cam._pupil.parentElement.className = f.eyeCls;
  }

  // 每一格都會更新的文字：原地改字，不換掉節點（換節點會讓瀏覽器把整個舞台的樣式重算一次）
  function setText(el, t) {
    if (!el.firstChild) el.textContent = t;
    else if (el.firstChild.nodeValue !== t) el.firstChild.nodeValue = t;
  }
  Live.frame = function (dt, patience, state, over) {
    clock += dt;
    if (!log) return;
    const want = over ? 0 : C.viewers(patience, state);
    shown += (want - shown) * Math.min(1, dt * 2.5);
    setText(els.viewers, over && shown < .5 ? '只剩你在看' : shown.toFixed(1) + ' 億人在看');
    const s = clock - recAt, two = n => String(Math.floor(n)).padStart(2, '0');
    setText(els.rec, `${two(s / 60)}:${two(s % 60)}:${two(s % 1 * 30)}`);
    els.box.classList.toggle('tally', state === 'ready' || state === 'pressed');   // 碰到按鈕：取景框亮紅，像攝影機的播出燈
    runChat(dt, over ? '' : state);
    if (reactLeft > 0 && (reactLeft -= dt) <= 0) els.react.classList.remove('show');
    if (!play) return;
    const end = play.frames[play.frames.length - 1].t;
    if (play.pos >= play.at && play.frozen < FREEZE) { play.frozen += dt; els.mark.classList.add('show'); }
    else play.pos += dt * SLOW;
    let f = play.frames[0];
    for (const g of play.frames) { if (g.t > play.pos) break; f = g; }
    draw(f);
    if (play.pos > end) {
      if (play.loop) { play.pos = play.frames[0].t; play.frozen = 0; els.mark.classList.remove('show'); }
      else { play = null; els.replay.classList.remove('show'); }
    }
  };
})();
