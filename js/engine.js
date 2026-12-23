// 遊戲引擎：手、群眾、對話泡泡、關卡流程（標題 → 選關 → 關卡 → 結算）。場景本身寫在 js/scenes/。
(function () {
  const L = window.Logic, Sfx = window.Sfx, Live = window.Live, C = window.Commentary, Art = window.Art;
  const PIN = window.PIN = { scenes: {}, order: [] };
  const SAVE_KEY = 'strange-button-v2-progress', SET_KEY = 'strange-button-v2-settings';
  const THEME = { bpm: 84, root: 220, bass: [0, null, null, null, -5, null, null, null, -3, null, null, null, -7, null, -5, null], lead: [null, 7, null, 12, null, 11, null, 7, null, 9, null, 12, null, 5, 7, null] };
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
  let phase = 'title';            // title | select | album | intro | play | paused | result | over | ending | transition
  let holding = false, sceneT = 0, chatterT = 1, sadUntil = 0, mood = '';
  let fails = 0, patience = 100, capped = false, aimX = 0, lastPX = null, onTarget = true;
  let recT = 0, missed = false, missT = -9, dithered = false, idleMark = 0, turns = 0, lastDir = 0, lastAim = 0; // 給直播用
  let resultReadyAt = 0, cardTimer = 0, resultTimer = 0, skipResult = null, last = performance.now();
  let geo = { cx: 0, cy: 0, btnH: 0, btnW: 0, hs: 0, eyeDy: 0, eyeR: 0 };
  let armX = 0, armH = 0, jit = 0, speedMul = 1;
  let progress = L.loadProgress(null);
  let lostT = -9;   // 碰到之後按鈕才跑掉的時間：玩家照指示放開，不算失手
  let prevOffX = 0, away = false;
  let hintUntil = 0, guideOn = false, stepNow = -1, offT = 0;
  let idleDue = false;            // 手收回去了，等上一句（失手原因）看完再換回待機提示
  let ptr = null, carry = 0, carryX = 0;   // 正在用的那根手指；標題卡上按著不放時，接著算按住
  let cueNow = '', coachBar = null, coachW = 0, coachH = 0, coachMax = 0, coachSide = 1;
  let twistDark = null;           // 加班突發狀況「跳電」的黑幕
  let run = null;                 // 加班直播：{ deck, n（按了幾顆）, patience }，一般關卡是 null
  const keys = { left: false, right: false };
  const off = { x: 0, y: 0, s: 1, r: 0 };
  const people = [];

  const lines = k => (scene && scene.lines && scene.lines[k]) || DEFAULT_LINES[k];
  const vmin = () => Math.min(innerWidth, innerHeight) / 100;
  const levelNo = id => PIN.order.indexOf(id) + 1;

  function loadSave() {
    try { progress = L.loadProgress(localStorage.getItem(SAVE_KEY)); } catch (e) { progress = L.loadProgress(null); }
  }
  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) { /* 無痕模式之類，存不了就算了 */ }
  }

  function loadSettings() {
    try { const o = JSON.parse(localStorage.getItem(SET_KEY)) || {}; Sfx.muted = !!o.muted; Sfx.musicOff = !!o.musicOff; Live.chatOff = !!o.chatOff; } catch (e) { /* 用預設值 */ }
  }
  function saveSettings() {
    try { localStorage.setItem(SET_KEY, JSON.stringify({ muted: Sfx.muted, musicOff: Sfx.musicOff, chatOff: Live.chatOff })); } catch (e) { /* 存不了就算了 */ }
    showSettings();
  }
  function showSettings() {
    els.mute.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" d="${Sfx.muted ? 'M17 9l5 6M22 9l-5 6' : 'M17 9q2.5 3 0 6M20 6.5q4.5 5.5 0 11'}"/></svg>`;
    els.pause.querySelector('[data-p=music]').textContent = '配樂：' + (Sfx.musicOff ? '關' : '開');
    els.pause.querySelector('[data-p=sound]').textContent = '聲音：' + (Sfx.muted ? '關' : '開');
    els.pause.querySelector('[data-p=chat]').textContent = '彈幕：' + (Live.chatOff ? '關' : '開');
  }

  /* ---------- 對話泡泡 ---------- */
  function bubbleAt(x, y, text, cls) {
    if (document.querySelectorAll('.bubble').length > 14) return;
    const b = document.createElement('div');
    b.className = 'bubble' + (cls ? ' ' + cls : '');
    b.textContent = text;
    b.style.top = Math.max(30, y) + 'px';
    els.stage.appendChild(b);
    const w = els.stage.clientWidth, half = b.offsetWidth / 2 + 8;   // 整個泡泡都要留在畫面裡
    b.style.left = Math.min(w - half, Math.max(half, x)) + 'px';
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
    bubbleAt(armX + geo.hs * .6, armH - geo.hs * .4, text, 'tool-say');
  }
  function burst(n) {
    const w = els.stage.clientWidth, h = els.stage.clientHeight;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('div');
      e.className = 'spark paper';
      e.style.background = pick([Art.C.red, Art.C.yellow, Art.C.teal, Art.C.paper, Art.C.ink]);
      e.style.left = rnd(.05, .95) * w + 'px';
      e.style.top = rnd(.08, .6) * h + 'px';
      e.style.animationDelay = rnd(0, .6) + 's';
      els.stage.appendChild(e);
      setTimeout(() => e.remove(), 2400);
    }
  }

  // 從按鈕中心擴散出去的一圈
  function shockwave() {
    const r = document.createElement('div');
    r.className = 'wave';
    r.style.left = geo.cx + off.x + 'px';
    r.style.top = geo.cy + off.y + 'px';
    els.stage.appendChild(r);
    setTimeout(() => r.remove(), 800);
  }

  /* ---------- 群眾 ---------- */
  function buildCrowd() {
    people.length = 0;
    fillCrowd(els.crowd, scene && scene.crowd, el => {
      const pp = { el, row: +el.style.zIndex, data: {} };
      people.push(pp);
      if (scene && scene.setupPerson) scene.setupPerson(pp, ctx);
    });
    mood = '';
  }
  // 三排，前排大後排小。kind 是 Art 裡的畫法：person、cat、pigeon、mission
  function fillCrowd(into, kind, each) {
    into.innerHTML = '';
    const W = els.stage.clientWidth, H = els.stage.clientHeight, unit = Math.min(H * .175, W * .26);
    [{ y: .62, s: .62, gap: .65 }, { y: .3, s: .8, gap: .83 }, { y: -.1, s: 1.05, gap: 1.14 }].forEach((row, ri) => {
      const n = Math.max(3, Math.round(W / (unit * row.gap)));
      for (let i = 0; i <= n; i++) {
        const x = (i + (ri % 2 ? 0 : .5)) / n * W + rnd(-.07, .07) * unit, b = (row.y + rnd(-.05, .05)) * unit;
        const look = Math.atan2(H * .44 - (H - 44 - b - unit * row.s), W / 2 - x);
        const el = document.createElement('div');
        el.className = 'p' + (Math.random() < .6 ? ' glad' : '');
        el.style.cssText = `left:${x}px;bottom:${b}px;--s:${row.s};--pw:${unit * 1.06}px;z-index:${ri}`;
        el.innerHTML = `<div class="in" style="--d:${rnd(1.8, 3.2).toFixed(2)}s;--dl:-${rnd(0, 2).toFixed(2)}s">${Art[kind || 'person'](look)}</div>`;
        el.dataset.mood = 'idle';
        into.appendChild(el);
        if (each) each(el);
      }
    });
  }
  function applyMood(m) {
    people.forEach(pp => {
      // 畫出來的臉分批換表情，不會整片同時跳
      setTimeout(() => { if (mood === m) pp.el.dataset.mood = m; }, Math.random() * 220);
      pp.el.classList.toggle('jump', m === 'cheer');
      pp.el.classList.toggle('excited', m === 'ready');
    });
  }
  function desiredMood(now) {
    if (phase === 'over') return 'sad';
    if (reach.state === 'pressed') return ctx.mood || 'cheer';
    if (now < sadUntil) return 'sad';
    if (reach.state === 'ready') return 'ready';
    if (reach.state === 'reaching') return (holding && !reach.locked) || (scene.creep && !reach.locked) ? 'hope' : 'idle';
    return reach.idleT > 3 ? 'bored' : 'idle';
  }

  /* ---------- 大字、提示、耐心 ---------- */
  function setBig(text) {
    if (els.big.textContent === text) return;
    els.big.textContent = text;
    const len = [...text].length;
    els.big.style.fontSize = (len <= 3 ? 14 : Math.max(5.5, 14 - (len - 3) * .4)) + 'vmin';
  }
  // soft 是流程裡的一般提示，馬上可以被 guide() 換掉；其他（失手原因、關卡事件）至少留 1.6 秒讓人看完
  // 給螢幕報讀器：只念失手原因與狀態改變，不念每一格都在換的引導
  let sayAt = -9999;
  function say(t) {
    const now = performance.now();
    if (now - sayAt < 1500 || els.say.textContent === t) return;
    sayAt = now; els.say.textContent = t;
  }
  function setHint(t, soft) {
    if (els.hint.textContent !== t) els.hint.textContent = t;
    hintUntil = soft || !t ? 0 : sceneT + 1.6;
    idleDue = false;
    if (t && !soft) say(t);
  }

  /* ---------- 引導牌：現在第幾步、還差多少、該做什麼 ---------- */
  const STEPS = [['hold', '按住不放'], ['up', '碰到就放開'], ['tap', '再點一下']];
  const AIM_STEPS = [['drag', '按住＋左右拖'], ['up', '碰到就放開'], ['tap', '再點一下']];
  function stepsOf(s) { return s.steps || (s.aim ? AIM_STEPS : STEPS); }
  function stepsHtml(s) { return stepsOf(s).map(([icon, text], i) => `<li><b>${i + 1}</b>${Art.icon(icon)}<span>${text}</span></li>`).join(''); }
  function during() {
    if (holding && reach.locked) return '手指先放開，再重新按住';
    if (typeof scene.during === 'function') { const t = scene.during(ctx); if (t) return t; }
    if (!holding) return '';
    if (typeof scene.during === 'string') return scene.during;
    if (scene.aim && !scene.auto && !scene.secret) {
      if (offT < .25) return '對準了！繼續按住';   // 按鈕會動，偏一下下不用一直換字
      return geo.cx + off.x > armX ? '往右拖，對準按鈕' : '往左拖，對準按鈕';
    }
    return reach.p > .7 ? '快碰到了，按住！' : '繼續按住，手正在伸過去';
  }
  function guide(dt) {
    const on = phase === 'play' || (!!run && phase === 'result');   // 加班沒有結算卡，補了多少耐心寫在這裡
    if (on !== guideOn) { guideOn = on; els.guide.classList.toggle('show', on); if (!on) { els.coach.className = ''; cueNow = ''; stepNow = -1; } }
    if (!on) return;
    const st = reach.state;
    offT = onTarget ? 0 : offT + dt;
    if (st !== 'ready' && st !== 'pressed' && sceneT >= hintUntil) {
      const stuck = st === 'idle' && !holding && fails >= 2 && scene.tip, t = stuck ? '' : during();
      if (t) setHint(t, true);
      else if (idleDue || stuck) setHint(idleHint(), true);
    }
    let k = st === 'pressed' ? 3 : st === 'ready' ? (holding ? 1 : 2) : scene.step ? scene.step(ctx) : 0;
    if (st === 'ready' && scene.steps && scene.steps[1][0] !== 'up') k = 2;   // 前兩步都在伸手的關卡：碰到就是最後一步
    if (k !== stepNow) {
      stepNow = k;
      [...els.steps.children].forEach((e, i) => { e.className = i === k ? 'on' : i < k ? 'done' : ''; });
    }
    const g = st === 'ready' && scene.gauge ? scene.gauge(ctx) : st === 'ready' || st === 'pressed' ? 1 : reach.p;
    els.gauge.style.transform = `scaleX(${g.toFixed(3)})`;
    els.guide.classList.toggle('touch', st === 'ready');
    coach(g);
  }

  /* ---------- 手旁邊的大字指令：眼睛看著手，要做的動作就寫在手旁邊 ---------- */
  const CUES = {
    hold: ['hold', '按住'], up: ['up', '放開！'], tap: ['tap', '點！'], wait: ['look', '先等等'], look: ['look', '看清楚'],
    left: ['drag', '往左拖'], right: ['drag', '往右拖'], drag: ['drag', '左右拖'], beat: ['tap', '跟拍點'], mash: ['tap', '狂點！'],
  };
  function cueOf() {
    const st = reach.state;
    if (st === 'pressed') return '';
    if (holding && (reach.locked || st === 'ready')) return 'up';
    if (reach.wait) return 'wait';
    const own = scene.cue && scene.cue(ctx);
    if (own) return own;
    if (st === 'ready') return 'tap';
    if (scene.aim && !scene.auto && !scene.secret && holding && offT >= .25) return (geo.cx + off.x > armX) !== !!scene.mirror ? 'right' : 'left';
    return 'hold';
  }
  function coach(g) {
    const cue = cueOf(), e = els.coach;
    if (cue !== cueNow) {
      cueNow = cue;
      if (cue) {
        const [icon, word] = CUES[cue];
        e.innerHTML = `<div>${Art.icon(icon)}<b>${word}</b><i><u></u></i></div>`;
        coachBar = e.querySelector('u');
        coachW = e.offsetWidth; coachH = e.offsetHeight; coachMax = els.guide.offsetTop - coachH - 4;
      }
      e.className = cue ? 'show c-' + cue : '';
    }
    if (!cue) return;
    const gapR = geo.hs * .5, gapL = geo.hs * .65, tall = geo.w < els.stage.clientHeight;
    const replay = tall && Live.replaying();   // 直拿時重播小窗在右上，指令牌讓到左邊，放不下就往下
    const spare = geo.w - 8 - (armX + gapR + coachW), fitsL = armX - gapL - coachW > 8;
    // 平常在右邊；放不下、重播中或關卡指定時換到左邊（多留 16px 才換回來，免得一直跳）
    if (fitsL && (replay || scene.cueLeft || spare < 0)) coachSide = -1;
    else if (!fitsL || spare > 16) coachSide = 1;
    const x = Math.max(8, Math.min(geo.w - coachW - 8, coachSide > 0 ? armX + gapR : armX - gapL - coachW));
    const y = Math.max(!tall ? 8 : coachSide < 0 ? 146 : replay ? 132 + Math.min(280, geo.w * .42) * .625 : 122, Math.min(coachMax, armH - geo.hs * .55 - coachH / 2 + (scene.cueDy || 0) * vmin()));   // 直拿時上方有狀態列，讓開
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    coachBar.style.transform = `scaleX(${g.toFixed(3)})`;
  }
  function idleHint() {
    if (holding && reach.locked) return '先放開，再重新按住';   // 失手後手指還壓著
    if (fails >= 2 && scene.tip) return '訣竅：' + scene.tip;   // 一直失手就直接講清楚
    return scene.hint || (scene.aim ? '按住畫面，同時左右拖動對準按鈕' : '按住畫面不放，手就會伸過去');
  }
  function patienceCfg() {
    const pc = Object.assign({ drain: 3, failCost: 10, tiredCost: 12, missDrain: 1.5 }, scene.patience);
    if (run) for (const k of Object.keys(pc)) pc[k] *= L.overtimeRate(run.n);
    return pc;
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
    get playing() { return phase === 'play'; },
    get aligned() { return offT < .25; },
    get btnX() { return geo.cx + off.x; },  // 按鈕目前的中心與寬度（px）
    get btnW() { return geo.btnW * off.s; },
    get clips() { return Object.keys(progress.clips); },   // 玩家上過的頭條編號（剪報簿）
    get aim() { return !!(scene && scene.aim); },
    get onTarget() { return onTarget; },   // 手是否對準按鈕（非瞄準關卡永遠是 true）
    steer(px) { aimX = px; },              // auto 的關卡由場景決定手在哪（離畫面中央幾 px）
    set speed(v) { speedMul = v; },
    set jitter(v) { jit = v; },
    off, people, data: {},
    L, sfx: Sfx, pick, rnd, vmin,
    bubbleAt, bubbleEl, chorus, btnSay, toolSay, burst, setBig, setHint,
    // 把手推回去。預設向直播報「滑掉」，kind 給 null 就不報
    nudge(a, kind) {
      const wasReady = reach.state === 'ready';
      L.nudge(reach, a);
      if (kind !== null) report(kind || 'slip');
      if (wasReady) setHint(holding && !reach.locked ? '繼續按住……' : '跑掉了！再按住，把手伸過去');
    },
    fail(kind) { fail(kind || 'sad'); },
    // 按鈕自己來碰手：直接算碰到
    touch() { if (reach.state === 'reaching') { reach.p = 1; reach.state = 'ready'; reach.readyT = 0; report('ready'); onReady(); } },
    busy() { reach.idleT = 0; },      // 現在輪不到玩家動手（杯子還在換），不算發呆
    lock() { if (scene.auto) reach.wait = true; if (holding) reach.locked = true; else reach.quiet = true; },   // 手開始往回縮，要放開再重按；本來就沒按住的話，縮回去之前的點擊不再算失手
    report(kind, facts) { report(kind, facts); },   // 告訴直播剛剛發生什麼事（種類見 commentary.js）
    stay() { reach.readyT = 0; },   // 手停在按鈕上的時間重新計算（要點好幾下的關卡）
    // 停電：黑幕中間有一個洞，掛著 indark 的時候群眾只剩眼睛
    darken() {
      const e = document.createElement('div'); e.className = 'fx bo-dark';
      els.stage.appendChild(e); els.stage.classList.add('indark');
      return e;
    },
    lightUp(e) { e.classList.add('lit'); els.stage.classList.remove('indark'); },
    mood: '',                       // 按下之後群眾的心情，空的就是歡呼
    get stage() { return els.stage; },
    $: s => els.stage.querySelector(s),
  };

  /* ---------- 關卡中 ---------- */
  function cfg() {
    return { holdTime: scene.holdTime || 2.2, retractTime: scene.retractTime || 1.1, readyLimit: scene.readyLimit || 4 };
  }
  function report(kind, facts) { if (phase === 'play' || kind === 'press' || kind === 'over' || kind === 'war') Live.report(kind, sceneT, facts); }
  // 每一格檢查玩家的操作有沒有值得播報的地方
  function watch() {
    if (reach.state === 'idle') {
      const mark = reach.idleT >= 20 ? 3 : reach.idleT >= 12 ? 2 : reach.idleT >= 5 ? 1 : 0;
      if (mark > idleMark && !scene.quiet) report('idle', { secs: Math.floor(reach.idleT) });
      idleMark = mark;
    }
    if (reach.state === 'ready') {
      if (!dithered && reach.readyT > 1.6) { dithered = true; if (!scene.waits) report('dither'); }
    } else dithered = false;
    if (missed && onTarget && holding) { missed = false; report('aligned'); }
    // 瞄準時左右來回晃
    if (scene.aim && !scene.auto && holding && Math.abs(aimX - lastAim) > 12) {
      const dir = Math.sign(aimX - lastAim);
      if (lastDir && dir !== lastDir && ++turns % 5 === 0) report('wobble', { times: turns });
      lastDir = dir; lastAim = aimX;
    }
  }
  function fail(kind) {
    fails++;
    const pc = patienceCfg();
    patience -= kind === 'tired' ? pc.tiredCost : pc.failCost;
    sadUntil = performance.now() + 1600;
    chorus(kind === 'tired' ? 'tired' : 'sad');
    Sfx.sad();
    setHint(kind === 'tired' ? '撐太久縮回去了！碰到之後要記得點一下' : '太早放開了！要按到碰到按鈕');
  }
  function onReady() {
    if (scene.quiet) { setHint(holding ? '放開，再點一下。' : '點一下。', true); return; }
    chatterT = .5;
    chorus('ready', 5);
    Sfx.gasp();
    say('碰到了，放開');
    const wait = scene.waits || scene.beat;   // 這些關卡碰到之後不是馬上點，點法由關卡自己提示
    setHint(holding ? (wait ? '碰到了！先放開手指' : '碰到了！放開，再點一下') : wait ? '碰到了！' : '點一下，按下去！', true);
  }

  function loadScene(id) {
    els.stage.querySelectorAll('.fx,.wave').forEach(e => e.remove());
    scene = PIN.scenes[id];
    els.stage.dataset.scene = id;
    els.stage.dataset.twist = (run && run.twist) || '';
    twistDark = null; els.stage.classList.remove('indark');
    els.stage.style.background = scene.bg || '';
    els.props.innerHTML = `<div class="at" style="top:${scene.at || 46}%">${scene.props(Art)}</div>`;
    els.front.innerHTML = scene.front ? `<div class="at" style="top:${scene.at || 46}%">${scene.front(Art)}</div>` : '';
    const art = scene.buttonArt(Art);
    els.btnArt.innerHTML = Art.put(art.box, art.svg);
    const [ex, ey, er] = scene.eye;   // 眼睛離按鈕中心的位置與半徑
    els.eye.style.cssText = `--x:${ex / 8}vmin;--y:${ey / 8}vmin;--r:${er / 8}vmin`;
    els.label.innerHTML = (scene.button && scene.button.label) || '';
    els.tip.innerHTML = Art[scene.tool || 'hand']();
    els.btn.className = '';
    els.eye.classList.remove('closed');
    Sfx.pitch = scene.voicePitch || 1;
    reach = L.createReach();
    sceneT = 0; chatterT = 1.5; sadUntil = 0; holding = false;
    fails = 0; patience = run ? run.patience : 100; capped = false; aimX = 0; lastPX = null;
    off.x = off.y = off.r = 0; off.s = 1;
    ctx.data = {}; ctx.mood = '';
    recT = 0; lostT = missT = -9; missed = dithered = false; idleMark = 0; turns = 0; lastDir = 0; lastAim = 0;
    setBig('');
    buildCrowd();
    measure();
    armX = geo.cx;
    if (run && run.twist === 'dark') twistDark = ctx.darken();
    if (scene.init) scene.init(ctx);
    Live.begin(scene.live, { quiet: scene.quiet, ready: (scene.lines && scene.lines.ready) || (scene.chant && [scene.chant]) });
    Sfx.music(scene.music || null);
    els.pauseBtn.classList.remove('hide');
    els.count.textContent = run ? `加班第 ${run.n + 1} 顆` : `第 ${levelNo(id)} 關`;
    els.pat.classList.remove('hide');
    showCard();
  }
  // done：三個目標各自有沒有達成（標題卡上不傳）
  function goalsHtml(done) {
    const got = i => done && done[i] ? ' got' : '', mark = i => done && !done[i] ? '☆' : '★';
    const bonus = (scene.bonus && scene.bonus.label) || '—';
    return `<ul class="goals">
      <li class="${got(0)}"><span>${mark(0)}</span>按下按鈕</li>
      <li class="${got(1)}"><span>${mark(1)}</span>一次都沒失手</li>
      <li class="${got(2)}"><span>${mark(2)}</span>${bonus}</li></ul>`;
  }
  function showCard() {
    phase = 'intro';
    setHint('');
    const aimTip = `<ol class="steps">${stepsHtml(scene)}</ol>` + (scene.tip ? `<p class="tip">${scene.tip}</p>` : '')
      + (run && !run.n ? '<p class="tip">耐心整場共用，會一直掉。每按一顆補一點</p>' : '');
    els.steps.innerHTML = stepsHtml(scene);
    stepNow = -1; hintUntil = 0;
    els.card.innerHTML = `<small>${run ? `加班直播　第 ${run.n + 1} 顆` : `第 ${levelNo(scene.id)} 關　全球直播`}</small><h1>${scene.title}</h1><p>${scene.subtitle || ''}</p>${aimTip}${run ? (run.twist ? `<p class="twist"><b>突發狀況：${TWIST[run.twist][0]}</b>${TWIST[run.twist][1]}</p>` : '') : goalsHtml()}<div class="go">點一下開始</div>`;
    els.card.classList.add('show');
    clearTimeout(cardTimer);
    if (run) cardTimer = setTimeout(startPlay, 4000);   // 一般關卡等玩家看完，自己點了才開始
  }
  function startPlay() {
    if (phase !== 'intro') return;
    clearTimeout(cardTimer);
    els.card.classList.remove('show');
    phase = 'play';
    setHint(idleHint(), true);
    if (away || document.hidden) pause();   // 標題卡時切到別的視窗：等玩家回來
  }

  function doPress() {
    if (!L.press(reach)) return;
    report('press');
    if (twistDark) ctx.lightUp(twistDark);
    holding = false;
    phase = 'result';
    els.btn.classList.add('down');
    els.eye.classList.add('closed');
    els.flash.classList.remove('go'); void els.flash.offsetWidth; els.flash.classList.add('go');
    Sfx.musicStop();
    Sfx.thump();
    shockwave();
    if (!scene.quiet) { els.stage.classList.remove('hit'); void els.stage.offsetWidth; els.stage.classList.add('hit'); }
    setHint('');
    if (scene.cheer !== false) {
      Sfx.cheer();
      chorus('cheer', 8);
      burst(18);
    }
    const res = (scene.onPress && scene.onPress(ctx)) || { html: '<b>按下去了。</b>' };
    const hl = res.clip ? { key: res.clip, text: res.headline } : Live.headline(true);
    if (res.headline) hl.text = res.headline;
    const fresh = L.saveClip(progress, hl.key, hl.text, scene.id);
    if (run) { runNext(res); writeSave(); return; }
    const bonus = !!(scene.bonus && scene.bonus.check(ctx));
    const stars = L.calcStars({ cleared: true, fails, bonus });
    const best = L.saveStars(progress, scene.id, stars);
    writeSave();
    const i = PIN.order.indexOf(scene.id);
    const next = PIN.order[i + 1];
    setNews(hl, '★'.repeat(stars) + '☆'.repeat(3 - stars), `全世界等了 ${sceneT.toFixed(1)} 秒`);
    const show = () => {
      clearTimeout(resultTimer); skipResult = null;
      els.resultBody.innerHTML = Live.recapHtml(true, hl.text) + res.html
        + `<div class="stars" role="img" aria-label="${stars} 顆星，共 3 顆">${[0, 1, 2].map(k => `<span class="${k < stars ? 'on' : ''}" style="animation-delay:${.15 + k * .25}s">${k < stars ? '★' : '☆'}</span>`).join('')}</div>`
        + (best && stars > 0 ? '<p class="best">新紀錄！</p>' : '')
        + (fresh ? CLIP_NEW : '')
        + goalsHtml([true, fails === 0, bonus]);
      setButtons(next ? [['next', '下一關'], ['retry', '再玩一次'], ['select', '選關']]
                      : [['ending', '結束直播'], ['retry', '再玩一次'], ['select', '選關']]);
      els.result.classList.add('show');
      for (let k = 0; k < stars; k++) setTimeout(() => Sfx.star(k), 300 + k * 250);
      resultReadyAt = performance.now() + 700;
    };
    resultTimer = setTimeout(show, res.delay || 900);
    // 演出很長的關卡，過一秒後點一下可以跳過
    if (res.delay > 3000) {
      const from = performance.now() + 1000, tip = document.createElement('div');
      tip.className = 'fx skip'; tip.textContent = '點一下跳過';   // 換場時引擎會一起清掉
      setTimeout(() => { if (skipResult && phase === 'result') els.stage.appendChild(tip); }, 1000);
      skipResult = () => { if (performance.now() > from) { tip.remove(); show(); } };
    }
  }
  /* ---------- 報紙：把這一關的頭條做成可以存下來的圖片 ---------- */
  let news = null, paperUrl = '', paperFile = null;
  // hl 是頭條；score、note 印在右下角的方塊
  function setNews(hl, score, note) {
    const i = PIN.order.indexOf(scene.id), next = PIN.scenes[PIN.order[(i + 1) % PIN.order.length]], now = new Date();
    news = { no: C.HEADLINES.findIndex(h => h.key === hl.key) + 1, date: `${now.getFullYear()}.${now.getMonth() + 1}.${now.getDate()}`, head: hl.text, scene, items: Live.recap().map(o => [o.t, o.text]), score, note, next: run ? '明日預告：繼續加班' : `明日預告：${next.title}` };
  }
  const paperOpen = () => els.paper.classList.contains('show');
  function closePaper() {
    if (!paperOpen()) return;
    els.paper.classList.remove('show');
    els.result.inert = false;
    resultReadyAt = performance.now() + 400;   // 連點兩下關閉時，第二下不要按到後面的「下一關」
  }
  function showPaper(btn) {
    if (!news) return;
    const [, , w, h] = Art.NEWS, src = new Image(), sorry = () => { btn.textContent = '印刷機卡紙，再按一次'; };
    src.onerror = sorry;
    src.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = w * 1.5; cv.height = h * 1.5;
      const g = cv.getContext('2d');
      g.fillStyle = Art.C.paper; g.fillRect(0, 0, cv.width, cv.height);   // 歪掉的邊緣不要透明
      g.drawImage(src, 0, 0, cv.width, cv.height);
      cv.toBlob(blob => {
        if (!els.result.classList.contains('show')) return;   // 還沒畫好就換關了
        if (!blob) { sorry(); return; }
        URL.revokeObjectURL(paperUrl);
        paperUrl = URL.createObjectURL(blob); paperFile = window.File ? new File([blob], '全球日報.png', { type: 'image/png' }) : null;
        els.paper.querySelector('img').src = els.paper.querySelector('a').href = paperUrl;
        els.paper.classList.add('show');
        els.result.inert = true;   // 鍵盤不要選到被蓋住的按鈕
        els.paper.querySelector('a').focus({ preventScroll: true });
        Sfx.flap();
      }, 'image/png');
    };
    src.src = Art.newspaper(news);
  }
  const CLIP_NEW = '<p class="clipnew">這則頭條收進剪報簿了</p>';
  /* ---------- 加班直播：關卡隨機接著來，耐心共用，撐到大家走光 ---------- */
  const TWIST = {
    dark: ['跳電了', '整條街只剩下你的手電筒'],
    gray: ['訊號不良', '全世界暫時看黑白電視'],
    rush: ['全世界趕時間', '耐心掉兩倍，按到也補兩倍'],
  };
  function startRun() {
    run = { deck: L.createDeck(PIN.order.filter(id => id !== 'finale')), n: 0, patience: 100, old: progress.overtime };
    nextInRun();
  }
  function nextInRun() {
    const id = L.draw(run.deck);
    run.twist = L.overtimeTwist(run.n, id, Math.random);
    loadScene(id);
  }
  // 驗證用：?overtime=1&twist=dark&id=first 直接看某種突發狀況
  function debugTwist() {
    const q = new URLSearchParams(location.search), id = q.get('id');
    if (!TWIST[q.get('twist')]) return;
    const to = PIN.scenes[id] ? id : 'first';
    run.twist = q.get('twist') === 'dark' && L.NO_DARK.includes(to) ? '' : q.get('twist');
    loadScene(to);
  }
  function runNext(res) {
    const before = Math.max(0, patience);
    run.n++;
    progress.overtime = Math.max(progress.overtime, run.n);   // 每按一顆就記，中途離開也算
    run.patience = patience = Math.min(100, before + L.overtimeRefill(run.n - 1, run.twist));
    const plus = Math.round(run.patience - before);
    setHint(`按了 ${run.n} 顆！` + (plus ? `耐心 +${plus}` : '耐心全滿'));
    clearTimeout(resultTimer); skipResult = null;
    resultTimer = setTimeout(() => transitionTo(nextInRun), Math.min(res.delay || 900, 1800) + 900);
  }
  function runOverHtml() {
    const best = run.n > run.old;
    return `<div class="score"><small>加班成績</small><strong>${run.n}</strong> 顆</div><b>${L.overtimeRank(run.n)}</b>`
      + (best ? '<p class="best">新紀錄！</p>' : `<p>最高紀錄 ${progress.overtime} 顆</p>`);
  }
  function levelFail() {
    phase = 'over';
    report('over');
    patience = 0; holding = false;
    Sfx.musicStop(1.2);
    setHint('');
    Sfx.sad();
    chorus('leave', 9);
    people.forEach(pp => setTimeout(() => {
      pp.el.style.transition = 'transform 1.8s ease-in';
      pp.el.style.transform = `translateX(${Math.random() < .5 ? -130 : 130}vw) scale(var(--s))`;
    }, 300 + Math.random() * 1100));
    setTimeout(() => {
      const hl = Live.headline(false), fresh = L.saveClip(progress, hl.key, hl.text, scene.id);
      els.stage.dataset.twist = '';   // 結算恢復彩色
      setNews(hl, run ? `${run.n} 顆` : '散場', run ? `加班成績：${L.overtimeRank(run.n)}` : '全世界都回家了');
      els.resultBody.innerHTML = Live.recapHtml(false) + (run ? runOverHtml() : `${Art.pic('walk')}<b>全世界不等了。</b><p>大家的耐心用完，都回家了。發呆和失手都會扣耐心。</p>${scene.tip ? `<p>訣竅：${scene.tip}</p>` : ''}`) + (fresh ? CLIP_NEW : '');
      writeSave();
      setButtons([['retry', run ? '再加班一次' : '再試一次'], ['select', '選關']]);
      els.result.classList.add('show');
      resultReadyAt = performance.now() + 700;
    }, 2400);
  }
  function setButtons(list) {
    els.resultBtns.innerHTML = list.map(([act, text], k) => `<button data-act="${act}" class="${k === 0 ? 'primary' : ''}">${text}</button>`).join('');
  }
  function act(a) {
    if (performance.now() < resultReadyAt || paperOpen() || !els.result.classList.contains('show')) return;
    if (document.activeElement) document.activeElement.blur();   // 不然換關後按 Enter 會再觸發一次
    const id = scene.id;
    if (a === 'next') transitionTo(() => loadScene(PIN.order[PIN.order.indexOf(id) + 1]));
    else if (a === 'retry') transitionTo(() => run ? startRun() : loadScene(id));
    else if (a === 'select') transitionTo(showSelect);
    else if (a === 'ending') transitionTo(showEnding);
  }

  /* ---------- 暫停 ---------- */
  function pause() {
    if (phase !== 'play') return;
    phase = 'paused';
    els.pause.querySelector('[data-p=retry]').textContent = run ? '重新加班' : '這關重來';
    holding = false; lastPX = null; reach.locked = false;   // 手會自己縮回去，不算失手
    els.stage.classList.add('paused');
    els.pause.classList.add('show');
    Sfx.pause(true);
    els.pause.querySelector('[data-p=resume]').focus({ preventScroll: true });
  }
  function resume() {
    if (phase !== 'paused') return;
    phase = 'play';
    els.stage.classList.remove('paused');
    els.pause.classList.remove('show');
    if (document.activeElement) document.activeElement.blur();
    Sfx.pause(false);
    setHint(reach.state === 'ready' ? '點一下，按下去！' : idleHint(), true);
  }
  function pauseAct(a) {
    if (phase !== 'paused') return;
    if (a === 'music') { Sfx.setMusicOff(!Sfx.musicOff); saveSettings(); return; }
    if (a === 'sound') { Sfx.setMuted(!Sfx.muted); saveSettings(); return; }
    if (a === 'chat') { Live.setChatOff(!Live.chatOff); saveSettings(); return; }
    const id = scene.id;
    resume();
    if (a === 'retry') transitionTo(() => run ? startRun() : loadScene(id));
    if (a === 'select') transitionTo(showSelect);
  }
  function transitionTo(fn) {
    phase = 'transition';
    els.result.classList.remove('show');
    closePaper();
    els.curtain.classList.add('on');
    setTimeout(() => {
      els.stage.querySelectorAll('.fx,.wave').forEach(e => e.remove());   // 回選關時也要清
      els.stage.classList.remove('indark');
      els.stage.classList.remove('hit');
      fn();
      els.curtain.classList.remove('on');
    }, 450);
  }

  /* ---------- 選關 ---------- */
  function showSelect() {
    phase = 'select';
    scene = null; run = null; els.stage.dataset.twist = '';
    els.album.classList.remove('show');
    Sfx.music(THEME);
    els.ending.classList.remove('show');
    els.pauseBtn.classList.add('hide');
    Live.hide();
    setHint('');
    els.pat.classList.add('hide');
    els.count.textContent = '';
    const total = L.totalStars(progress, PIN.order);
    els.selectGrid.innerHTML = PIN.order.map((id, i) => {
      const s = PIN.scenes[id];
      const open = L.isUnlocked(progress, PIN.order, id);
      const st = progress.stars[id] || 0;
      return `<button class="lv${open ? '' : ' locked'}" data-id="${id}" aria-label="第 ${i + 1} 關${open ? ` ${s.title}，${st} 顆星` : '，未解鎖'}" ${open ? '' : 'disabled'}>
        <small>第 ${i + 1} 關</small>${Art.thumb(s, !open)}<b>${open ? s.title : '？？？'}</b>
        <span class="lvstars">${[0, 1, 2].map(k => `<i class="${k < st ? 'on' : ''}">${k < st ? '★' : '☆'}</i>`).join('')}</span>
        </button>`;
    }).join('');
    els.selectTotal.textContent = `★ ${total} / ${PIN.order.length * 3}`;
    const last = PIN.order[PIN.order.length - 1], open = (progress.stars[last] || 0) > 0;
    els.selectMenu.innerHTML = `<button data-m="album">剪報簿 ${C.HEADLINES.filter(h => progress.clips[h.key]).length} / ${C.HEADLINES.length}</button>`
      + `<button data-m="overtime" class="${open ? 'primary' : ''}" ${open ? '' : 'disabled'}>${open ? '加班直播' + (progress.overtime ? `　最高 ${progress.overtime} 顆` : '') : '加班直播：打完最後一關開放'}</button>`;
    els.select.classList.add('show');
  }
  function showAlbum() {
    phase = 'album';
    const got = C.HEADLINES.filter(h => progress.clips[h.key]).length, all = C.HEADLINES.length;
    els.album.querySelector('p').textContent = got === all ? '全部收齊了。報社說他們沒有紙了。' : `你上過 ${got} 種全球頭條，還有 ${all - got} 種。`;
    els.albumGrid.innerHTML = C.HEADLINES.map((h, i) => {
      const o = progress.clips[h.key], s = o && PIN.scenes[o.scene];
      return o ? `<div class="clip"><small>全球日報　第 ${i + 1} 號</small><b></b><span>${s ? s.title : ''}</span></div>` : `<div class="clip no"><small>第 ${i + 1} 號</small><b>？？？</b><span>${h.hint}</span></div>`;
    }).join('');
    // 頭條文字來自存檔，用 textContent 放進去
    C.HEADLINES.forEach((h, i) => { const o = progress.clips[h.key]; if (o) els.albumGrid.children[i].querySelector('b').textContent = o.text; });
    els.select.classList.remove('show');
    els.album.classList.add('show');
    els.album.scrollTop = 0;
  }
  // 全部打完：十二顆按鈕都閉上眼睛睡了
  function showEnding() {
    phase = 'ending';
    scene = null;
    Live.hide();
    setHint('');
    els.pat.classList.add('hide');
    els.pauseBtn.classList.add('hide');
    els.count.textContent = '';
    const total = L.totalStars(progress, PIN.order), max = PIN.order.length * 3;
    els.ending.innerHTML = `<small>全球直播　收播</small><h2>按鈕都睡了。</h2>
      <div class="ed-row">${PIN.order.map((id, i) => `<span style="--d:${(i * .23).toFixed(2)}s">${Art.thumb(PIN.scenes[id], true)}</span>`).join('')}</div>
      <p>${total === max ? '每一顆星星都拿到了。全世界一致同意：今天可以早點睡。' : `你拿到 ${total} 顆星，還有 ${max - total} 顆在等。它們說不急。`}</p>
      <p class="ed-ot">全世界捨不得關電視，要你留下來加班。耐心整場共用，會一直往下掉，每按一顆補一點，看你能撐幾顆。</p>
      <div class="menu"><button data-e="overtime" class="primary">開始加班直播</button><button data-e="select">回到選關</button></div>`;
    els.ending.classList.add('show');
    Sfx.music(PIN.scenes.finale.music);
  }
  function pickLevel(id) {
    if (!L.isUnlocked(progress, PIN.order, id)) return;
    if (phase !== 'select') return;
    if (document.activeElement) document.activeElement.blur();
    Sfx.tick();
    transitionTo(() => { els.select.classList.remove('show'); loadScene(id); });
  }

  function chatter() {
    if (scene.quiet) { chatterT = 1; return; }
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
    } else if (reach.state === 'ready' && !scene.beat) {
      const w = scene.chant || '按！';
      bubbleEl(front.el, w);
      if (Math.random() < .5) bubbleEl(randomPerson(true).el, w);
      Sfx.chant();
      chatterT = .62;
    } else chatterT = .5;
  }

  /* ---------- 輸入 ---------- */
  function down(x) {
    if (phase === 'paused') return;
    Sfx.init();
    away = false;
    if (phase === 'title') { transitionTo(() => { els.title.classList.add('gone'); showSelect(); }); return; }
    if (phase === 'intro') {
      startPlay(); carryX = x;
      carry = setTimeout(() => { carry = 0; if (phase === 'play' && !holding) down(carryX); }, 220);
      return;
    }
    if (phase === 'result' && skipResult) { skipResult(); return; }
    if (phase === 'result' || phase === 'over') {
      const first = els.resultBtns.querySelector('button');
      if (first && els.result.classList.contains('show')) act(first.dataset.act);
      return;
    }
    if (phase !== 'play') return;
    // 失手後要等手完全收回去才能再出手（夾娃娃機）：這次按住不算
    if (reach.wait) { holding = true; lastPX = null; reach.locked = true; setHint('等它回到上面，再按住一次'); return; }
    if (reach.state === 'ready' && !holding) {
      if (!scene.onTap || scene.onTap(ctx)) { doPress(); return; }
      els.btn.classList.add('down');               // 還沒按完：彈一下就好
      setTimeout(() => { if (phase === 'play') els.btn.classList.remove('down'); }, 110);
      return;
    }
    if (!holding && !reach.locked && reach.state !== 'ready') {
      if (!(scene.creep || reach.quiet) || reach.state === 'idle') report('start', { idle: scene.quiet ? 0 : Math.floor(reach.idleT) });
      Live.newAttempt();
      turns = 0; lastDir = 0; missed = false;
    }
    holding = true; lastPX = x === undefined ? null : x;
    if (reach.state !== 'ready') setHint('繼續按住……', true);
  }
  function up() {
    clearTimeout(carry); carry = 0;
    if (!holding) return;
    holding = false; lastPX = null;
    if (phase !== 'play') return;
    const p = reach.p, moving = reach.state === 'reaching' && !reach.locked;
    if (moving && sceneT - lostT < .5) reach.quiet = true;
    if (scene.creep) reach.quiet = true;   // 放開只是停手，不算失手
    if (L.release(reach) === 'fail') { report('release', { cm: C.gapCm(p) }); fail('sad'); }
    else if (moving && !reach.quiet) report('tap');
    if (reach.state === 'ready') setHint('點一下，按下去！', true);
    else if (reach.state === 'idle') idleDue = true;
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
    const target = top + bh * .08 + geo.hs * .08;
    const start = Math.max(geo.hs * .55, scene.rest ? target - scene.rest * vmin() : 0);
    let h = start + (target - start) * ease(reach.p);
    let j = 0;
    if (reach.state === 'pressed') h += bh * .14;
    else if (reach.state === 'ready') { h += Math.sin(now / 160) * 2; j = Math.sin(now / 41) * 1.5; }
    else if (reach.p > .6) j = (reach.p - .6) * 14 * (Math.sin(now / 37) + Math.sin(now / 23)) * .5;
    j += jit * (Math.sin(now / 29) + Math.sin(now / 17) * .7);
    armH = h;
    if (twistDark) twistDark.style.transform = `translate(${armX}px,${h - 2 * vmin()}px)`;   // 光圈跟著手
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
    els.pat.classList.toggle('low', pv < 30);

    // 手越近，四周越暗、配樂越亮
    const near = phase === 'play' && !scene.quiet ? reach.p : 0;
    els.tension.style.opacity = near * .6;
    Sfx.tension(near);
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (scene && (phase === 'play' || phase === 'result' || phase === 'intro' || phase === 'over')) {
      if (phase === 'play') sceneT += dt;
      speedMul = 1; jit = 0;
      if (scene.update) scene.update(ctx, dt, now);
      if (phase === 'play') {
        if (scene.aim && !scene.auto) {
          const steer = STEER_SPEED * dt * (scene.mirror ? -1 : 1);
          if (keys.left) aimX -= steer;
          if (keys.right) aimX += steer;
          aimX = Math.max(-geo.w / 2 + 30, Math.min(geo.w / 2 - 30, aimX));
        }
        const ok = onTarget = !scene.aim || L.aligned(armX, geo.cx + off.x, geo.btnW * off.s);
        if (scene.aim && reach.state === 'ready' && !ok) {
          L.nudge(reach, -(1 - HOVER_CAP));
          if (!holding) reach.quiet = true; else lostT = sceneT;
          if (Math.abs(off.x - prevOffX) > .01) report('dodge');   // 玩家自己拖偏的不算它躲開
          setHint(holding ? '跑掉了！左右拖動對準它' : '跑掉了！再按住，左右拖動對準它', holding && !scene.secret);
        }
        prevOffX = off.x;
        const ev = L.step(reach, holding, dt, cfg(), speedMul, ok ? 1 : HOVER_CAP);
        const nowCapped = !ok && holding && !reach.locked && reach.state === 'reaching' && reach.p >= HOVER_CAP - 1e-6;
        if (nowCapped && !capped) {
          if (scene.secret && !scene.auto) setHint('是這顆嗎？左右拖動換一顆');   // 其他關卡由 during() 直接講往哪邊拖
          const d = armX - (geo.cx + off.x);
          if (!scene.secret && !scene.mirror && sceneT - missT > 2.5) {   // 按鈕會動的關卡一直進出，不要洗版
            missed = true; missT = sceneT;
            report('miss', { side: d < 0 ? '左' : '右', cm: C.sideCm(d / geo.btnW) });
          }
        }
        capped = nowCapped;
        for (const e of ev) {
          if (e === 'ready') { report('ready'); onReady(); }
          else if (e === 'again') { if (!scene.creep) report('start', { idle: 0 }); }
          else if (e === 'tired') { report('tired', { secs: cfg().readyLimit }); fail('tired'); }
          else if (e === 'idle') idleDue = true;
        }
        watch();
        const pc = patienceCfg();
        if (reach.state === 'idle' && reach.idleT > 2) patience -= dt * pc.drain;
        if (run && reach.state !== 'pressed') patience -= dt * L.overtimeDrain(run.n, run.twist);
        if (capped) patience -= dt * pc.missDrain;
        if (patience <= 0) levelFail();
        chatterT -= dt;
        if (chatterT <= 0 && phase === 'play') chatter();
      }
      const m = desiredMood(now);
      if (m !== mood) { mood = m; applyMood(m); }
    }
    const covered = /title|select|album|ending|paused/.test(phase);   // 上方的按鈕被蓋住時，Tab 不要走到
    if (covered !== els.hud.inert) els.hud.inert = covered;
    render(now, dt);
    guide(dt);
    if (scene && (phase === 'play' || phase === 'result')) {
      recT += dt;
      Live.sample(recT, {
        cx: geo.cx, cy: geo.cy, h: armH, x: parseFloat(els.arm.style.left), btn: els.btnWrap.style.transform,
        pupil: els.pupil.style.transform, glow: reach.state === 'pressed' ? 1 : reach.p, btnCls: els.btn.className, eyeCls: els.eye.className,
      });
    }
    if (scene && phase !== 'paused') Live.frame(dt, patience, reach.state, phase === 'over');
    requestAnimationFrame(frame);
  }

  PIN.start = function () {
    els = {
      stage: $('#stage'), props: $('#props'), big: $('#big'), btnWrap: $('#btnWrap'), front: $('#front'), btn: $('#btn'),
      label: $('#btn .label'), eye: $('#btn .eye'), btnArt: $('#btn .btn-art'), pupil: $('#btn .pupil'), arm: $('#arm'), tip: $('#arm .tip'),
      crowd: $('#crowd'), hint: $('#hint'), guide: $('#guide'), gauge: $('#guide .gauge i'), steps: $('#guide .steps'), coach: $('#coach'), say: $('#say'), hud: $('#hud'), count: $('#count'), card: $('#card'), result: $('#result'),
      resultBody: $('#resultBody'), resultBtns: $('#resultBtns'), flash: $('#flash'), curtain: $('#curtain'),
      title: $('#title'), mute: $('#mute'), pat: $('#pat'), patFill: $('#pat .fill'),
      select: $('#select'), selectGrid: $('#selectGrid'), selectTotal: $('#selectTotal'), selectMenu: $('#selectMenu'), album: $('#album'), paper: $('#paper'), albumGrid: $('#albumGrid'),
      tension: $('#tension'), pauseBtn: $('#pauseBtn'), pause: $('#pause'), ending: $('#ending'),
    };
    Art.install();
    loadSave();
    loadSettings();
    showSettings();
    els.pauseBtn.classList.add('hide');
    $('.ti-art').innerHTML = Art.rays() + Art.sun();
    $('.ti-btn .btn-art').innerHTML = Art.titleButton();
    fillCrowd($('.ti-crowd'));
    Sfx.music(THEME);   // 要等玩家點第一下才會真的出聲
    Live.mount(els.stage);
    // iOS 要到手指放開才算使用者操作，這時才叫得醒聲音
    const wake = () => { if (phase !== 'paused' && !document.hidden) Sfx.init(); };
    window.addEventListener('touchend', wake);
    // iOS 連點兩下再按住會跳出放大鏡，只有擋 touchstart 才有用；要捲動和點選的地方不能擋
    els.stage.addEventListener('touchstart', e => { if (e.cancelable && !e.target.closest('button,a,#select,#album,#result,#paper,#pause,#ending')) e.preventDefault(); }, { passive: false });
    els.stage.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (ptr !== null && holding && !e.isPrimary) return;   // 已經有一根手指按著，其他的不算
      ptr = e.pointerId; down(e.clientX);
    });
    window.addEventListener('pointermove', e => {
      if (e.pointerId !== ptr) return;
      carryX = e.clientX;
      if (!holding || lastPX === null || !scene || !scene.aim || scene.auto) return;
      aimX += (e.clientX - lastPX) * (scene.mirror ? -1 : 1); lastPX = e.clientX;
    });
    window.addEventListener('pointerup', e => { wake(); if (e.pointerId === ptr) { ptr = null; up(); } });
    window.addEventListener('pointercancel', e => {   // 系統手勢搶走觸控，不是玩家放手，不算失手
      if (e.pointerId !== ptr) return;
      ptr = null;
      if (reach.state === 'reaching') reach.quiet = true;
      up();
    });
    window.addEventListener('focus', () => { away = false; });
    window.addEventListener('blur', () => { away = true; keys.left = keys.right = false; pause(); ptr = null; up(); });
    const pageTitle = document.title;
    document.addEventListener('visibilitychange', () => {
      document.title = document.hidden && scene ? pick(['喂～你還沒按', '全世界還在等你', '（按鈕看著門口）']) : pageTitle;
      if (document.hidden) pause();
      if (phase !== 'paused') Sfx.pause(document.hidden);   // 選關、結算時切走也要安靜
    });
    // 標題的按鈕也會盯著你
    window.addEventListener('pointermove', e => {
      if (phase !== 'title') return;
      const r = $('.ti-btn .eye').getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      const k = Math.min(1, Math.hypot(dx, dy) / 150) * r.width * .24 / (Math.hypot(dx, dy) || 1);
      $('.ti-btn .pupil').style.transform = `translate(${dx * k}px,${dy * k}px)`;
    });
    els.stage.addEventListener('contextmenu', e => { if (!e.target.closest('#paper img')) e.preventDefault(); });   // 報紙要能長按存圖
    const onButton = e => phase !== 'play' && e.target.closest && e.target.closest('button,a');   // 用鍵盤選到按鈕時，空白鍵交給那顆按鈕
    window.addEventListener('keydown', e => {
      if (e.code === 'Space' && !onButton(e)) { e.preventDefault(); if (!e.repeat && !paperOpen()) down(); }
      if (/Enter$/.test(e.code) && phase !== 'play' && !onButton(e) && !e.repeat && !paperOpen()) down();   // 標題、標題卡、結算：等於「繼續」
      if (e.code === 'Escape' && !e.repeat) { if (paperOpen()) closePaper(); else if (phase === 'paused') resume(); else if (phase === 'album') transitionTo(showSelect); else pause(); }
      if (e.code === 'ArrowLeft') keys.left = true;
      if (e.code === 'ArrowRight') keys.right = true;
    });
    window.addEventListener('keyup', e => {
      if (e.code === 'Space' && !onButton(e)) { e.preventDefault(); up(); }
      if (e.code === 'ArrowLeft') keys.left = false;
      if (e.code === 'ArrowRight') keys.right = false;
    });
    // 滑鼠點過的按鈕不要留著焦點，不然之後的空白鍵會一直按到它（鍵盤操作的 detail 是 0，不受影響）
    els.stage.addEventListener('click', e => { const b = e.detail > 0 && e.target.closest('button'); if (b) b.blur(); }, true);
    // 按鈕類的介面不要觸發「長按伸手」
    [els.mute, els.pauseBtn, els.pause, els.ending, els.result, els.select, els.album, els.paper].forEach(el => el.addEventListener('pointerdown', e => e.stopPropagation()));
    els.mute.addEventListener('click', () => { Sfx.setMuted(!Sfx.muted); saveSettings(); });
    els.pauseBtn.addEventListener('click', pause);
    els.pause.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pauseAct(b.dataset.p); });
    els.ending.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || phase !== 'ending') return;
      transitionTo(b.dataset.e === 'overtime' ? () => { els.ending.classList.remove('show'); startRun(); } : showSelect);
    });
    els.resultBody.addEventListener('click', e => { const b = e.target.closest('.get-paper'); if (b) showPaper(b); });
    // 手機的內建瀏覽器常常不能下載，改開系統的分享選單（裡面有儲存圖片）
    els.paper.querySelector('a').addEventListener('click', e => {
      if (!paperFile || !matchMedia('(pointer:coarse)').matches || !navigator.canShare || !navigator.canShare({ files: [paperFile] })) return;
      e.preventDefault();
      navigator.share({ files: [paperFile] }).catch(() => {});   // 玩家自己關掉選單也會到這裡
    });
    els.paper.addEventListener('click', e => { if (!e.target.closest('a,img')) closePaper(); });
    els.resultBtns.addEventListener('click', e => { const b = e.target.closest('button'); if (b) act(b.dataset.act); });
    els.selectMenu.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled || phase !== 'select') return;
      Sfx.init(); Sfx.tick();
      if (b.dataset.m === 'album') transitionTo(showAlbum);
      else transitionTo(() => { els.select.classList.remove('show'); startRun(); });
    });
    els.album.addEventListener('click', e => { if (e.target.closest('button') && phase === 'album') transitionTo(showSelect); });
    els.selectGrid.addEventListener('click', e => { const b = e.target.closest('button.lv'); if (b) { Sfx.init(); pickLevel(b.dataset.id); } });
    window.addEventListener('resize', () => { if (scene) { if (phase !== 'over') buildCrowd(); cueNow = ''; measure(); Live.rebuild(); } else if (phase === 'title') fillCrowd($('.ti-crowd')); });
    // 開發用：index.html?scene=photo 會跳過開頭與選關，直接進該關（不管有沒有解鎖）
    const q = new URLSearchParams(location.search).get('scene');
    if (new URLSearchParams(location.search).has('overtime')) { els.title.style.display = 'none'; phase = 'transition'; startRun(); debugTwist(); }   // 直接進加班直播
    if (q && PIN.scenes[q]) { els.title.style.display = 'none'; phase = 'transition'; loadScene(q); }
    requestAnimationFrame(frame);
  };
})();
