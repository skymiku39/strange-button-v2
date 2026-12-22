// 全球直播的畫面：LIVE 標記與觀看人數、下方快訊、各地連線、慢動作重播小窗（window.Live）。
// 重播小窗是把現場的道具、按鈕、手複製一份，再照錄下來的每一格重演，所以看到的就是玩家剛剛的操作。
(function () {
  const C = window.Commentary, Sfx = window.Sfx;
  const Live = window.Live = {};
  const KEEP = 1.8;        // 重播從關鍵時刻前幾秒開始
  const TAIL = .5;         // 關鍵時刻之後再錄多久
  const SLOW = .5;         // 重播速度
  const FREEZE = .9;       // 停格秒數
  // 會觸發重播的操作，與小窗上的標題
  const REPLAY = { release: '剛剛那一下', tired: '明明碰到了', slip: '滑掉的瞬間', caught: '被抓到的瞬間', wrong: '按錯的瞬間', dodge: '按鈕閃躲', offbeat: '掉拍的瞬間', offzero: '點錯時間的瞬間', press: '歷史性的一刻' };

  let els, log = null, buf = [], pending = null, play = null, cam = null;
  let newsAt = -9, reactLeft = 0, shown = 82, clock = 0;

  Live.mount = function (stage) {
    const box = document.createElement('div');
    box.id = 'live';
    box.className = 'hide';
    box.innerHTML = `
      <div class="lv-badge"><i></i>全球直播<b></b></div>
      <div class="lv-replay"><div class="lv-view"></div><div class="lv-tag"></div><div class="lv-mark"></div></div>
      <div class="lv-react"><span></span><div><small></small><p></p></div></div>
      <div class="lv-news"><b>快訊</b><p></p></div>`;
    stage.appendChild(box);
    const q = s => box.querySelector(s);
    els = {
      stage, box, viewers: q('.lv-badge b'), replay: q('.lv-replay'), view: q('.lv-view'), tag: q('.lv-tag'), mark: q('.lv-mark'),
      react: q('.lv-react'), reactFace: q('.lv-react span'), reactName: q('.lv-react small'), reactText: q('.lv-react p'),
      news: q('.lv-news p'),
    };
  };

  // 每關開始時呼叫。info: { who, place }
  Live.begin = function (info) {
    log = C.create(info);
    buf = []; pending = null; play = null; shown = 82; reactLeft = 0; newsAt = -9;
    els.box.classList.remove('hide');
    els.replay.classList.remove('show');
    els.react.classList.remove('show');
    Live.rebuild();
    Live.report('open', 0);
  };
  Live.hide = function () { els.box.classList.add('hide'); log = null; play = null; pending = null; };

  // 複製現場。視窗大小改變時也要重做。
  Live.rebuild = function () {
    els.view.innerHTML = '';
    cam = document.createElement('div');
    cam.className = 'lv-cam';
    cam.style.background = els.stage.style.background;
    const copy = id => { const n = els.stage.querySelector(id).cloneNode(true); cam.appendChild(n); return n; };
    cam._props = copy('#props');
    cam._btn = copy('#btnWrap');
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
    buf.push(s);
    if (buf.length > 600) buf.shift();
    if (pending && t >= pending.at + TAIL) {
      play = { frames: buf.filter(f => f.t >= pending.at - KEEP), at: pending.at, text: pending.text, pos: 0, frozen: 0, loop: pending.loop };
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
    const minor = kind === 'start' || kind === 'aligned' || kind === 'open';
    if (!minor || clock - newsAt > 1.4) {
      els.news.textContent = r.news;
      els.news.classList.remove('fresh'); void els.news.offsetWidth; els.news.classList.add('fresh');
      newsAt = clock;
      els.reactFace.textContent = r.place.face;
      els.reactName.textContent = r.place.name + '連線';
      els.reactText.textContent = r.react;
      els.react.classList.add('show');
      reactLeft = 3.2;
    }
    if (REPLAY[kind] && buf.length) {
      const f = r.facts;
      const text = f.mark ? f.mark : kind === 'release' ? `差 ${f.cm} 公分` : kind === 'tired' ? `停了 ${f.secs} 秒` : kind === 'press' ? '按下！' : `第 ${f.times} 次`;
      pending = { at: buf[buf.length - 1].t, title: REPLAY[kind], text, loop: kind === 'press' };
    }
  };

  Live.recapHtml = function (cleared, headline) {
    const items = C.recap(log, 4).map(o => `<li class="${o.kind}"><time>${o.t.toFixed(1)} 秒</time>${o.text}</li>`).join('');
    return `<div class="recap"><small>全球頭條</small><strong>${headline || C.headline(log, cleared)}</strong><ul>${items}</ul></div>`;
  };

  function draw(f) {
    const W = els.stage.clientWidth, H = els.stage.clientHeight;
    const vw = els.view.clientWidth, vh = els.view.clientHeight;
    const z = vh / (Math.min(W, H) * .5);
    cam.style.width = W + 'px'; cam.style.height = H + 'px';
    // 鏡頭固定在按鈕原本的位置，按鈕跳開時才看得出來
    cam.style.transform = `translate(${vw / 2 - f.cx * z}px,${vh * .62 - f.cy * z}px) scale(${z})`;
    cam._btn.style.transform = f.btn;
    cam._arm.style.height = f.h + 'px';
    cam._arm.style.left = f.x + 'px';
    cam._pupil.style.transform = f.pupil;
    cam._inner.style.setProperty('--glow', f.glow);
    cam._inner.className = f.btnCls;
    cam._pupil.parentElement.className = f.eyeCls;
  }

  Live.frame = function (dt, patience, state, over) {
    clock += dt;
    if (!log) return;
    const want = over ? 0 : C.viewers(patience, state);
    shown += (want - shown) * Math.min(1, dt * 2.5);
    els.viewers.textContent = over && shown < .5 ? '只剩你在看' : shown.toFixed(1) + ' 億人在看';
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
