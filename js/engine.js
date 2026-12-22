// 遊戲引擎：手、群眾、對話泡泡、關卡流程（標題 → 選關 → 關卡 → 結算）。場景本身寫在 js/scenes/。
(function () {
  const L = window.Logic, Sfx = window.Sfx;
  const PIN = window.PIN = { scenes: {}, order: [] };
  const SAVE_KEY = 'strange-button-v2-progress';
  const HOVER_CAP = .86;      // 瞄準關卡沒對準時，手最多伸到這裡
  const STEER_SPEED = 460;    // 鍵盤 ←→ 移動手的速度（px/秒）

  PIN.register = function (s) {
    PIN.scenes[s.id] = s;
    PIN.order.push(s.id);
    if (s.css) {
      const st = document.createElement('style');
      st.textContent = s.css;
      document.head.appendChild(st);
    }
  };

  const DEFAULT_FACES = {
    idle:  ['😐', '🙂', '😶', '🤨', '😑'],
    bored: ['😩', '🥱', '😒', '😮‍💨', '🙄'],
    hope:  ['😮', '👀', '😯', '😳'],
    ready: ['🤩', '😆', '😲', '😍', '😤'],
    sad:   ['😫', '😭', '😩', '😞', '😖'],
    cheer: ['🥳', '😂', '🤯', '😍', '🤪'],
  };
  const DEFAULT_LINES = {
    bored: ['唉～', '還要等多久…', '快點嘛～', '呼——', '到底按不按啦', '（嘆氣）'],
    angry: ['再不按我要走了！', '我數到三喔', '…（瞪）', '你是不是不會按？'],
    hope:  ['喔…？', '來了來了！', '要按了嗎？！', '（吞口水）', '慢慢來…'],
    sad:   ['啊～～～', '欸——！', '又來了…', '差一點！', '啊啊啊～', '蛤～～'],
    tired: ['縮回去了！', '啊～～～', '不要放棄啊！', '你在等什麼啦', '欸欸欸！'],
    miss:  ['偏了偏了！', '往旁邊啦！', '對準一點！', '不是那裡！'],
    ready: ['按！', '按下去！', '就是現在！', '拜託！'],
    cheer: ['哇啊啊啊！！', '終於！！', '太好了！', '耶——！'],
    leave: ['不等了啦！', '我要回家了', '算了算了', '下次再說…', '浪費我時間'],
  };

  const pick = a => a[Math.random() * a.length | 0];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const $ = s => document.querySelector(s);

  let els, scene = null, reach = L.createReach();
  let phase = 'title';            // title | select | intro | play | result | over | transition
  let holding = false, sceneT = 0, chatterT = 1, sadUntil = 0, mood = '';
  let fails = 0, patience = 100, capped = false, aimX = 0, lastPX = null, onTarget = true;
  let resultReadyAt = 0, cardTimer = 0, last = performance.now();
  let geo = { cx: 0, cy: 0, btnH: 0, btnW: 0, hs: 0, eyeDy: 0, eyeR: 0 };
  let armX = 0, armH = 0, jit = 0, speedMul = 1;
  let progress = { stars: {} };
  const keys = { left: false, right: false };
  const off = { x: 0, y: 0, s: 1, r: 0 };
  const people = [];

  const lines = k => (scene && scene.lines && scene.lines[k]) || DEFAULT_LINES[k];
  const faces = m => (scene && scene.crowd && scene.crowd.faces && scene.crowd.faces[m]) || DEFAULT_FACES[m];
  const vmin = () => Math.min(innerWidth, innerHeight) / 100;
  const levelNo = id => PIN.order.indexOf(id) + 1;

  function loadSave() {
    try { progress = L.loadProgress(localStorage.getItem(SAVE_KEY)); } catch (e) { progress = { stars: {} }; }
  }
  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) { /* 無痕模式之類，存不了就算了 */ }
  }

  /* ---------- 對話泡泡 ---------- */
  function bubbleAt(x, y, text, cls) {
    if (document.querySelectorAll('.bubble').length > 14) return;
    const b = document.createElement('div');
    b.className = 'bubble' + (cls ? ' ' + cls : '');
    b.textContent = text;
    const w = els.stage.clientWidth;
    b.style.left = Math.min(w - 50, Math.max(50, x)) + 'px';
    b.style.top = Math.max(30, y) + 'px';
    els.stage.appendChild(b);
    setTimeout(() => b.remove(), 1700);
  }
  function bubbleEl(el, text, cls) {
    const r = el.getBoundingClientRect(), sr = els.stage.getBoundingClientRect();
    bubbleAt(r.left + r.width / 2 - sr.left, r.top - sr.top - 4, text, cls);
  }
  const randomPerson = front => {
    const list = front ? people.filter(pp => pp.row > 0) : people;
    return pick(list.length ? list : people);
  };
  function chorus(kind, n) {
    n = n || (4 + Math.random() * 4 | 0);
    const used = new Set();
    for (let i = 0; i < n; i++) {
      let pp, tries = 0;
      do { pp = randomPerson(true); } while (used.has(pp) && tries++ < 10);
      used.add(pp);
      setTimeout(() => bubbleEl(pp.el, pick(lines(kind))), i * 90 + Math.random() * 60);
    }
  }
  function btnSay(text) {
    bubbleAt(geo.cx + off.x, geo.cy + off.y - geo.btnH * off.s / 2 - 10, text, 'btn-say');
  }
  function toolSay(text) {
    bubbleAt(armX + geo.hs * .9, armH - geo.hs * .5, text, 'tool-say');
  }
  function burst(emojis, n) {
    const w = els.stage.clientWidth, h = els.stage.clientHeight;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('div');
      e.className = 'spark';
      e.textContent = pick(emojis);
      e.style.left = rnd(.05, .95) * w + 'px';
      e.style.top = rnd(.08, .6) * h + 'px';
      e.style.animationDelay = rnd(0, .6) + 's';
      e.style.fontSize = rnd(4, 9) + 'vmin';
      els.stage.appendChild(e);
      setTimeout(() => e.remove(), 2400);
    }
  }

  /* ---------- 群眾 ---------- */
  function buildCrowd() {
    els.crowd.innerHTML = ''; people.length = 0;
    const W = els.stage.clientWidth;
    const c = (scene && scene.crowd) || {};
    const rows = [{ b: 84, s: .72, dim: .55 }, { b: 42, s: .9, dim: .78 }, { b: -4, s: 1.1, dim: 1 }];
    rows.forEach((row, ri) => {
      const n = Math.max(4, Math.ceil(W / (64 * row.s)));
      for (let i = 0; i < n; i++) {
        const el = document.createElement('div');
        el.className = 'p' + (c.body === false ? ' nobody' : '');
        const x = (i + .5 + (ri % 2 ? .5 : 0)) / n * 100 + (Math.random() - .5) * 4;
        const hue = c.hues ? pick(c.hues) : Math.random() * 360 | 0;
        el.style.cssText = `left:${x}%;bottom:${row.b + Math.random() * 8}px;--s:${row.s};--c:hsl(${hue} ${c.sat || 45}% ${c.light || 45}%);z-index:${ri};filter:brightness(${row.dim})`;
        el.innerHTML = `<div class="in" style="--d:${(1.6 + Math.random() * 1.4).toFixed(2)}s;--dl:-${(Math.random() * 2).toFixed(2)}s"><div class="face"></div><div class="body"></div></div>`;
        els.crowd.appendChild(el);
        const pp = { el, face: el.querySelector('.face'), row: ri, data: {} };
        people.push(pp);
        if (scene && scene.setupPerson) scene.setupPerson(pp, ctx);
      }
    });
    mood = '';
  }
  function applyMood(m) {
    const own = scene && scene.crowd && scene.crowd.ownFaces;
    people.forEach(pp => {
      if (!own) pp.face.textContent = pick(faces(m));
      pp.el.classList.toggle('jump', m === 'cheer');
      pp.el.classList.toggle('excited', m === 'ready');
    });
  }
  function desiredMood(now) {
    if (phase === 'over') return 'sad';
    if (reach.state === 'pressed') return 'cheer';
    if (now < sadUntil) return 'sad';
    if (reach.state === 'ready') return 'ready';
    if (reach.state === 'reaching') return (holding && !reach.locked) ? 'hope' : 'idle';
    return reach.idleT > 3 ? 'bored' : 'idle';
  }

  /* ---------- 大字、提示、耐心 ---------- */
  function setBig(text) {
    if (els.big.textContent === text) return;
    els.big.textContent = text;
    const len = [...text].length;
    els.big.style.fontSize = (len <= 3 ? 14 : Math.max(5.5, 14 - (len - 3) * .4)) + 'vmin';
  }
  function setHint(t) { els.hint.textContent = t; els.hint.style.opacity = t ? 1 : 0; }
  function idleHint() {
    return scene.hint || (scene.aim ? '長按伸手，按住時左右拖動瞄準' : '長按畫面，把手伸向按鈕');
  }
  function patienceCfg() {
    return Object.assign({ drain: 3, failCost: 10, tiredCost: 12, missDrain: 1.5 }, scene.patience);
  }

  /* ---------- 給場景用的介面 ---------- */
  const ctx = {
    get state() { return reach.state; },
    get p() { return reach.p; },
    get t() { return sceneT; },
    get idleT() { return reach.idleT; },
    get readyT() { return reach.readyT; },
    get holding() { return holding && !reach.locked; },
    get armX() { return armX; },
    get armH() { return armH; },
    get fails() { return fails; },
    get patience() { return patience; },
    get aim() { return !!(scene && scene.aim); },
    get onTarget() { return onTarget; },   // 手是否對準按鈕（非瞄準關卡永遠是 true）
    set speed(v) { speedMul = v; },
    set jitter(v) { jit = v; },
    off, people, data: {},
    L, sfx: Sfx, pick, rnd, vmin,
    bubbleAt, bubbleEl, chorus, btnSay, toolSay, burst, setBig, setHint,
    nudge(a) {
      const wasReady = reach.state === 'ready';
      L.nudge(reach, a);
      if (wasReady) setHint(holding && !reach.locked ? '繼續按住……' : '跑掉了！再長按把手伸過去');
    },
    fail(kind) { fail(kind || 'sad'); },
    $: s => els.stage.querySelector(s),
  };

  /* ---------- 關卡中 ---------- */
  function cfg() {
    return { holdTime: scene.holdTime || 2.2, retractTime: scene.retractTime || 1.1, readyLimit: scene.readyLimit || 4 };
  }
  function fail(kind) {
    fails++;
    const pc = patienceCfg();
    patience -= kind === 'tired' ? pc.tiredCost : pc.failCost;
    sadUntil = performance.now() + 1600;
    chorus(kind === 'tired' ? 'tired' : 'sad');
    Sfx.sad();
    setHint(kind === 'tired' ? '撐太久縮回去了……再長按一次' : '啊，縮回去了。再長按一次');
  }
  function onReady() {
    chatterT = .5;
    chorus('ready', 5);
    Sfx.gasp();
    setHint(holding ? '放開，再點一下按下去！' : '點一下，按下去！');
  }

  function loadScene(id) {
    scene = PIN.scenes[id];
    els.stage.dataset.scene = id;
    els.stage.style.background = scene.bg || '';
    els.props.innerHTML = scene.props || '';
    els.label.innerHTML = (scene.button && scene.button.label) || '';
    const tool = scene.tool || {};
    els.tip.textContent = tool.tip || '👇';
    els.arm.className = 'tool-' + (tool.kind || 'hand');
    els.btn.classList.remove('down');
    els.eye.classList.remove('closed');
    Sfx.pitch = scene.voicePitch || 1;
    reach = L.createReach();
    sceneT = 0; chatterT = 1.5; sadUntil = 0; holding = false;
    fails = 0; patience = 100; capped = false; aimX = 0; lastPX = null;
    off.x = off.y = off.r = 0; off.s = 1;
    ctx.data = {};
    setBig('');
    buildCrowd();
    measure();
    armX = geo.cx;
    if (scene.init) scene.init(ctx);
    els.count.textContent = `第 ${levelNo(id)} 關`;
    els.pat.classList.remove('hide');
    showCard();
  }
  function goalsHtml(stars) {
    const got = i => stars === undefined ? '' : (i < stars ? ' got' : '');
    const bonus = (scene.bonus && scene.bonus.label) || '—';
    return `<ul class="goals">
      <li class="${got(0)}"><span>★</span>按下按鈕</li>
      <li class="${got(1)}"><span>★</span>一次都沒失手</li>
      <li class="${got(2)}"><span>★</span>${bonus}</li></ul>`;
  }
  function showCard() {
    phase = 'intro';
    setHint('');
    const aimTip = scene.aim ? '<p class="tip">這一關要瞄準：按住時左右拖動，或用鍵盤 ←→</p>' : '';
    els.card.innerHTML = `<small>第 ${levelNo(scene.id)} 關</small><h1>${scene.title}</h1><p>${scene.subtitle || ''}</p>${aimTip}${goalsHtml()}<div class="go">點一下開始</div>`;
    els.card.classList.add('show');
    clearTimeout(cardTimer);
    cardTimer = setTimeout(startPlay, 4500);
  }
  function startPlay() {
    if (phase !== 'intro') return;
    clearTimeout(cardTimer);
    els.card.classList.remove('show');
    phase = 'play';
    setHint(idleHint());
  }

  function doPress() {
    if (!L.press(reach)) return;
    holding = false;
    phase = 'result';
    els.btn.classList.add('down');
    els.eye.classList.add('closed');
    els.flash.classList.remove('go'); void els.flash.offsetWidth; els.flash.classList.add('go');
    Sfx.thump(); Sfx.cheer();
    chorus('cheer', 8);
    setHint('');
    burst(scene.confetti || ['✨', '🎉', '⭐'], 14);
    const waited = sceneT;
    const res = (scene.onPress && scene.onPress(ctx)) || { html: '<b>按下去了。</b>' };
    const bonus = !!(scene.bonus && scene.bonus.check(ctx));
    const stars = L.calcStars({ cleared: true, fails, bonus });
    const best = L.saveStars(progress, scene.id, stars);
    writeSave();
    const i = PIN.order.indexOf(scene.id);
    const next = PIN.order[i + 1];
    setTimeout(() => {
      els.resultBody.innerHTML = res.html
        + `<div class="stars">${[0, 1, 2].map(k => `<span class="${k < stars ? 'on' : ''}" style="animation-delay:${.15 + k * .25}s">★</span>`).join('')}</div>`
        + (best && stars > 0 ? '<p class="best">新紀錄！</p>' : '')
        + goalsHtml(stars)
        + `<p class="waited">全世界等了 ${waited.toFixed(1)} 秒</p>`;
      setButtons(next ? [['next', '下一關'], ['retry', '再玩一次'], ['select', '選關']]
                      : [['select', '回到選關'], ['retry', '再玩一次']]);
      els.result.classList.add('show');
      if (stars === 3) Sfx.ding();
      resultReadyAt = performance.now() + 700;
    }, res.delay || 900);
  }
  function levelFail() {
    phase = 'over';
    patience = 0; holding = false;
    setHint('');
    Sfx.sad();
    chorus('leave', 9);
    people.forEach(pp => setTimeout(() => {
      pp.el.style.transition = 'transform 1.8s ease-in';
      pp.el.style.transform = `translateX(${Math.random() < .5 ? -130 : 130}vw) scale(var(--s))`;
    }, 300 + Math.random() * 1100));
    setTimeout(() => {
      els.resultBody.innerHTML = `<div class="big-emoji">🚶</div><b>全世界不等了。</b><p>大家的耐心用完，都回家了。</p>`;
      setButtons([['retry', '再試一次'], ['select', '選關']]);
      els.result.classList.add('show');
      resultReadyAt = performance.now() + 700;
    }, 2400);
  }
  function setButtons(list) {
    els.resultBtns.innerHTML = list.map(([act, text], k) => `<button data-act="${act}" class="${k === 0 ? 'primary' : ''}">${text}</button>`).join('');
  }
  function act(a) {
    if (performance.now() < resultReadyAt) return;
    const id = scene.id;
    if (a === 'next') transitionTo(() => loadScene(PIN.order[PIN.order.indexOf(id) + 1]));
    else if (a === 'retry') transitionTo(() => loadScene(id));
    else if (a === 'select') transitionTo(showSelect);
  }
  function transitionTo(fn) {
    phase = 'transition';
    els.result.classList.remove('show');
    els.curtain.classList.add('on');
    setTimeout(() => { fn(); els.curtain.classList.remove('on'); }, 450);
  }

  /* ---------- 選關 ---------- */
  function showSelect() {
    phase = 'select';
    scene = null;
    setHint('');
    els.pat.classList.add('hide');
    els.count.textContent = '';
    const total = L.totalStars(progress, PIN.order);
    els.selectGrid.innerHTML = PIN.order.map((id, i) => {
      const s = PIN.scenes[id];
      const open = L.isUnlocked(progress, PIN.order, id);
      const st = progress.stars[id] || 0;
      return `<button class="lv${open ? '' : ' locked'}" data-id="${id}" ${open ? '' : 'disabled'}>
        <small>第 ${i + 1} 關</small><b>${open ? s.title : '？？？'}</b>
        <span class="lvstars">${[0, 1, 2].map(k => `<i class="${k < st ? 'on' : ''}">★</i>`).join('')}</span>
        ${open ? '' : '<em>🔒 過了上一關才會開</em>'}</button>`;
    }).join('');
    els.selectTotal.textContent = `★ ${total} / ${PIN.order.length * 3}`;
    els.select.classList.add('show');
  }
  function pickLevel(id) {
    if (!L.isUnlocked(progress, PIN.order, id)) return;
    els.select.classList.remove('show');
    transitionTo(() => loadScene(id));
  }

  function chatter() {
    const front = randomPerson(true);
    if (reach.state === 'idle') {
      if (reach.idleT > 2.5) {
        bubbleEl(randomPerson().el, pick(lines(patience < 35 ? 'angry' : 'bored')));
        if (Math.random() < .6) Sfx.sigh();
        chatterT = rnd(1.3, 3);
      } else chatterT = .8;
    } else if (reach.state === 'reaching' && holding && !reach.locked) {
      if (capped) bubbleEl(front.el, pick(lines('miss')));
      else if (Math.random() < .5) { bubbleEl(front.el, pick(lines('hope'))); Sfx.hope(); }
      chatterT = rnd(.6, 1.2);
    } else if (reach.state === 'ready') {
      const w = scene.chant || '按！';
      bubbleEl(front.el, w);
      if (Math.random() < .5) bubbleEl(randomPerson(true).el, w);
      Sfx.chant();
      chatterT = .62;
    } else chatterT = .5;
  }

  /* ---------- 輸入 ---------- */
  function down(x) {
    Sfx.init();
    if (phase === 'title') { els.title.classList.add('gone'); showSelect(); return; }
    if (phase === 'intro') { startPlay(); return; }
    if (phase === 'result' || phase === 'over') {
      const first = els.resultBtns.querySelector('button');
      if (first && els.result.classList.contains('show')) act(first.dataset.act);
      return;
    }
    if (phase !== 'play') return;
    if (reach.state === 'ready' && !holding) { doPress(); return; }
    holding = true; lastPX = x === undefined ? null : x;
    if (reach.state !== 'ready') setHint('繼續按住……');
  }
  function up() {
    if (!holding) return;
    holding = false; lastPX = null;
    if (phase !== 'play') return;
    if (L.release(reach) === 'fail') fail('sad');
    if (reach.state === 'ready') setHint('點一下，按下去！');
  }

  /* ---------- 繪製 ---------- */
  function measure() {
    const prev = els.btnWrap.style.transform;
    els.btnWrap.style.transform = 'translate(-50%,-50%)';
    const sr = els.stage.getBoundingClientRect();
    const br = els.btnWrap.getBoundingClientRect();
    const er = els.eye.getBoundingClientRect();
    geo = {
      cx: br.left - sr.left + br.width / 2,
      cy: br.top - sr.top + br.height / 2,
      btnH: br.height,
      btnW: br.width,
      hs: parseFloat(getComputedStyle(els.tip).fontSize),
      eyeDy: (er.top + er.height / 2) - (br.top + br.height / 2),
      eyeR: er.width * .26,
      w: sr.width,
    };
    els.btnWrap.style.transform = prev;
  }
  function render(now, dt) {
    if (!scene) return;
    els.btnWrap.style.transform = `translate(calc(-50% + ${off.x}px), calc(-50% + ${off.y}px)) scale(${off.s}) rotate(${off.r}deg)`;
    const cx = geo.cx + off.x;
    const bh = geo.btnH * off.s;
    const top = geo.cy + off.y - bh / 2;
    if (scene.aim) armX = geo.cx + aimX;            // 瞄準關卡：手的位置由玩家控制
    else armX += (cx - armX) * Math.min(1, dt * 7); // 一般關卡：手自動對準按鈕
    const start = geo.hs * .55;
    const target = top + bh * .08 + geo.hs * .08;
    let h = start + (target - start) * ease(reach.p);
    let j = 0;
    if (reach.state === 'pressed') h += bh * .14;
    else if (reach.state === 'ready') { h += Math.sin(now / 160) * 2; j = Math.sin(now / 41) * 1.5; }
    else if (reach.p > .6) j = (reach.p - .6) * 14 * (Math.sin(now / 37) + Math.sin(now / 23)) * .5;
    j += jit * (Math.sin(now / 29) + Math.sin(now / 17) * .7);
    armH = h;
    els.arm.style.height = h + 'px';
    els.arm.style.left = (armX + j) + 'px';

    els.btn.style.setProperty('--glow', reach.state === 'pressed' ? 1 : reach.p);
    els.crowd.style.transform = `translateY(${-(reach.state === 'ready' ? 16 : reach.state === 'pressed' ? 6 : reach.p * 12)}px)`;

    // 每一顆按鈕都有同一隻眼睛，盯著伸過來的東西
    const ex = cx, ey = geo.cy + off.y + geo.eyeDy * off.s;
    const dx = (armX + j) - ex, dy = h - geo.hs * .1 - ey;
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, len / 120);
    els.pupil.style.transform = `translate(${dx / len * geo.eyeR * k}px,${dy / len * geo.eyeR * k}px)`;

    const pv = Math.max(0, patience);
    els.patFill.style.width = pv + '%';
    els.patFill.style.background = `hsl(${pv * 1.2} 65% 55%)`;
    els.pat.classList.toggle('low', pv < 30);
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (scene && (phase === 'play' || phase === 'result' || phase === 'intro' || phase === 'over')) {
      if (phase === 'play') sceneT += dt;
      speedMul = 1; jit = 0;
      if (scene.update) scene.update(ctx, dt, now);
      if (phase === 'play') {
        if (scene.aim) {
          if (keys.left) aimX -= STEER_SPEED * dt;
          if (keys.right) aimX += STEER_SPEED * dt;
          aimX = Math.max(-geo.w / 2 + 30, Math.min(geo.w / 2 - 30, aimX));
        }
        const ok = onTarget = !scene.aim || L.aligned(armX, geo.cx + off.x, geo.btnW * off.s);
        if (scene.aim && reach.state === 'ready' && !ok) {
          L.nudge(reach, -(1 - HOVER_CAP));
          setHint('跑掉了！左右拖動對準它');
        }
        const ev = L.step(reach, holding, dt, cfg(), speedMul, ok ? 1 : HOVER_CAP);
        const nowCapped = !ok && holding && !reach.locked && reach.state === 'reaching' && reach.p >= HOVER_CAP - 1e-6;
        if (nowCapped && !capped) setHint('對不準！按住時左右拖動來瞄準');
        capped = nowCapped;
        for (const e of ev) {
          if (e === 'ready') onReady();
          else if (e === 'tired') fail('tired');
          else if (e === 'idle') setHint(idleHint());
        }
        const pc = patienceCfg();
        if (reach.state === 'idle' && reach.idleT > 2) patience -= dt * pc.drain;
        if (capped) patience -= dt * pc.missDrain;
        if (patience <= 0) levelFail();
        chatterT -= dt;
        if (chatterT <= 0 && phase === 'play') chatter();
      }
      const m = desiredMood(now);
      if (m !== mood) { mood = m; applyMood(m); }
    }
    render(now, dt);
    requestAnimationFrame(frame);
  }

  PIN.start = function () {
    els = {
      stage: $('#stage'), props: $('#props'), big: $('#big'), btnWrap: $('#btnWrap'), btn: $('#btn'),
      label: $('#btn .label'), eye: $('#btn .eye'), pupil: $('#btn .pupil'), arm: $('#arm'), tip: $('#arm .tip'),
      crowd: $('#crowd'), hint: $('#hint'), count: $('#count'), card: $('#card'), result: $('#result'),
      resultBody: $('#resultBody'), resultBtns: $('#resultBtns'), flash: $('#flash'), curtain: $('#curtain'),
      title: $('#title'), mute: $('#mute'), pat: $('#pat'), patFill: $('#pat .fill'),
      select: $('#select'), selectGrid: $('#selectGrid'), selectTotal: $('#selectTotal'),
    };
    loadSave();
    els.stage.addEventListener('pointerdown', e => { e.preventDefault(); down(e.clientX); });
    window.addEventListener('pointermove', e => {
      if (!holding || lastPX === null || !scene || !scene.aim) return;
      aimX += e.clientX - lastPX; lastPX = e.clientX;
    });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', up);
    els.stage.addEventListener('contextmenu', e => e.preventDefault());
    window.addEventListener('keydown', e => {
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) down(); }
      if (e.code === 'ArrowLeft') keys.left = true;
      if (e.code === 'ArrowRight') keys.right = true;
    });
    window.addEventListener('keyup', e => {
      if (e.code === 'Space') { e.preventDefault(); up(); }
      if (e.code === 'ArrowLeft') keys.left = false;
      if (e.code === 'ArrowRight') keys.right = false;
    });
    // 按鈕類的介面不要觸發「長按伸手」
    [els.mute, els.result, els.select].forEach(el => el.addEventListener('pointerdown', e => e.stopPropagation()));
    els.mute.addEventListener('click', () => { Sfx.muted = !Sfx.muted; els.mute.textContent = Sfx.muted ? '🔇' : '🔊'; });
    els.resultBtns.addEventListener('click', e => { const b = e.target.closest('button'); if (b) act(b.dataset.act); });
    els.selectGrid.addEventListener('click', e => { const b = e.target.closest('button.lv'); if (b) { Sfx.init(); pickLevel(b.dataset.id); } });
    window.addEventListener('resize', () => { if (scene) { buildCrowd(); measure(); } });
    // 開發用：index.html?scene=photo 會跳過開頭與選關，直接進該關（不管有沒有解鎖）
    const q = new URLSearchParams(location.search).get('scene');
    if (q && PIN.scenes[q]) { els.title.style.display = 'none'; phase = 'transition'; loadScene(q); }
    requestAnimationFrame(frame);
  };
})();
