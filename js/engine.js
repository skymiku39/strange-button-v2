// 遊戲引擎：手、群眾、對話泡泡、關卡流程（標題 → 選關 → 關卡 → 結算）。場景本身寫在 js/scenes/。
(function () {
  const L = window.Logic, Sfx = window.Sfx, Live = window.Live, C = window.Commentary, Art = window.Art, K = window.Collect;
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
    early: ['啊～～～', '怎麼放開了！', '不要放手啊！', '差一點！', '欸——！', '都快碰到了欸'],   // 太早放開：每一關都一樣，不能用關卡自己的失手台詞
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
  let tapAt = 0, mashing = false;   // 上一下點擊的時間、是不是還在連點（結算畫面不收連點，免得結局被點掉）
  let resultReadyAt = 0, cardTimer = 0, resultTimer = 0, skipResult = null, last = performance.now();
  let geo = { cx: 0, cy: 0, btnH: 0, btnW: 0, hs: 0, eyeDy: 0, eyeR: 0 };
  let armX = 0, armH = 0, jit = 0, speedMul = 1;
  let progress = L.loadProgress(null);
  let lostT = -9;   // 碰到之後按鈕才跑掉的時間：玩家照指示放開，不算失手
  let prevOffX = 0, away = false;
  let hintUntil = 0, guideOn = false, stepNow = -1, offT = 0;
  let idleDue = false;            // 手收回去了，等上一句（失手原因）看完再換回待機提示
  let ptr = null, carry = 0, carryX = 0;   // 正在用的那根手指；標題卡上按著不放時，接著算按住
  let cueNow = '', coachBar = null, coachW = 0, coachH = 0, coachMax = 0, coachSide = 1, coachX = 0, coachY = 0;
  let twistDark = null;           // 加班突發狀況「跳電」的黑幕
  let hardOn = false;             // 這一關是不是加難版
  let endPic = '';                // 這次結局的圖示
  let newEnd = false;             // 這次的結局是不是第一次看到
  let seats = -1, lastWord = '';  // 群眾離席的比例、失手時蓋的章
  let run = null;                 // 加班直播：{ deck, n（按了幾顆）, patience }，一般關卡是 null
  const keys = { left: false, right: false };
  const off = { x: 0, y: 0, s: 1, r: 0 };
  const people = [];

  const MIXED = { early: 1, angry: 1 };   // 這兩種每一關都會遇到，關卡自己的句子加上共用的
  // 句子可以是函式（依現場決定，例如往左還是往右）
  const lines = k => {
    const raw = scene && scene.lines && scene.lines[k], own = typeof raw === 'function' ? raw(ctx) : raw;
    return own && MIXED[k] && !/cat|pigeon/.test(scene.crowd) ? own.concat(L.shuffle(DEFAULT_LINES[k].slice(), Math.random).slice(0, 2)) : own || DEFAULT_LINES[k];
  };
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
  const isShort = () => els.stage.clientHeight < 480;   // 手機橫拿，畫面很矮
  function bubbleAt(x, y, text, cls) {
    if (document.querySelectorAll('.bubble').length > (isShort() && !cls ? 2 : 14)) return;
    const b = document.createElement('div');
    b.className = 'bubble' + (cls ? ' ' + cls : '');
    b.textContent = text;
    b.style.top = Math.max(30, y) + 'px';
    els.stage.appendChild(b);
    const w = els.stage.clientWidth, half = b.offsetWidth / 2 + 8;   // 整個泡泡都要留在畫面裡
    let left = Math.min(w - half, Math.max(half, x));
    if (!cls && scene) {   // 群眾說話不要蓋住按鈕：往旁邊讓
      const bx = geo.cx + off.x, by = geo.cy + off.y, reachX = geo.btnW / 2 + half;
      if (Math.abs(left - bx) < reachX && y > by - geo.btnH / 2 - 6 && y - b.offsetHeight < by + geo.btnH / 2) {
        left = left < bx ? bx - reachX : bx + reachX;
        if (left < half || left > w - half) { b.remove(); return; }
      }
    }
    b.style.left = left + 'px';
    if (!cls) {   // 群眾的泡泡不要疊在一起：往上讓，讓不開就不說了
      const h = b.offsetHeight + 4, near = [...els.stage.querySelectorAll('.bubble')].filter(o => o !== b && Math.abs(parseFloat(o.style.left) - left) < half + o.offsetWidth / 2);
      let top = Math.max(30, y), tries = 0;
      while (near.some(o => Math.abs(parseFloat(o.style.top) - top) < h) && tries++ < 2) top -= h;
      if (tries > 2) { b.remove(); return; }
      b.style.top = Math.max(30, top) + 'px';
    }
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
    n = Math.min(n || (4 + Math.random() * 4 | 0), isShort() ? 2 : geo.w < els.stage.clientHeight ? 3 : 9);
    const say = L.shuffle([...new Set(lines(kind))], Math.random);
    n = Math.min(n, kind === 'cheer' ? n : say.length);   // 同一時間不要好幾個人講同一句
    const used = new Set();
    for (let i = 0; i < n; i++) {
      let pp, tries = 0;
      do { pp = randomPerson(true); } while (used.has(pp) && tries++ < 10);
      used.add(pp);
      setTimeout(() => bubbleEl(pp.el, say[i % say.length]), i * 90 + Math.random() * 60);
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

  // 按下去的時候，這次結局的東西從按鈕噴出來
  function toss(pic) {
    for (let i = 0; i < 7; i++) {
      const e = document.createElement('div'), a = -Math.PI * (.12 + .76 * i / 6), far = rnd(.28, .42) * Math.min(els.stage.clientWidth * 1.2, els.stage.clientHeight);
      e.className = 'spark bit'; e.innerHTML = Art.icon(pic);
      e.style.cssText = `left:${geo.cx + off.x}px;top:${geo.cy + off.y}px;--dx:${Math.cos(a) * far}px;--dy:${Math.sin(a) * far}px;--rot:${rnd(-200, 200)}deg`;
      els.stage.appendChild(e);
      setTimeout(() => e.remove(), 1700);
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
      const pp = { el, row: +el.style.zIndex, data: {}, stay: Math.random() };
      el.style.setProperty('--out', (parseFloat(el.style.left) < els.stage.clientWidth / 2 ? -1 : 1) * 60 + 'vw');
      people.push(pp);
      if (scene && scene.setupPerson) scene.setupPerson(pp, ctx);
    });
    mood = ''; seats = -1;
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
  // 耐心越低，走掉的人越多；手一碰到按鈕，大家又跑回來
  let crowdY = 0, sulk = 0;
  function seat() {
    const back = reach.state === 'ready' || reach.state === 'pressed' || phase !== 'play';
    const gone = back || scene.quiet ? 0 : Math.max(0, (72 - patience) / 72) * .75, key = Math.round(gone * 40);
    if (key === seats) return;
    if (key > seats && seats >= 0) Sfx.leave();
    seats = key;
    people.forEach(pp => pp.el.classList.toggle('gone', pp.stay < gone));
    if (mood === 'bored') applyMood(mood);
  }
  function applyMood(m) {
    people.forEach(pp => {
      // 畫出來的臉分批換表情，不會整片同時跳
      const as = m === 'bored' && patience < 75 && pp.stay < (75 - patience) / 45 ? 'angry' : m;   // 沒耐心的人先生氣
      setTimeout(() => { if (mood === m) pp.el.dataset.mood = as; }, Math.random() * 220);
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
    if (patience < 40 && !scene.quiet) return 'angry';
    return reach.idleT > 3 || patience < 70 ? 'bored' : 'idle';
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
      else if (idleDue || stuck || (st === 'idle' && !holding && reach.idleT > 8)) setHint(idleHint(), true);
    }
    let k = st === 'pressed' ? 3 : st === 'ready' ? (holding ? 1 : 2) : scene.step ? scene.step(ctx) : 0;
    if (st === 'ready' && scene.steps && scene.steps[1][0] !== 'up') k = 2;
    if (st === 'ready' && scene.follow && scene.follow(ctx)) k = scene.step ? scene.step(ctx) : 0;   // 前兩步都在伸手的關卡：碰到就是最後一步
    if (k !== stepNow) {
      stepNow = k;
      [...els.steps.children].forEach((e, i) => { e.className = i === k ? 'on' : i < k ? 'done' : ''; });
    }
    const g = (st === 'ready' || scene.gaugeAll) && scene.gauge ? scene.gauge(ctx) : st === 'ready' || st === 'pressed' ? 1 : reach.p;
    els.gauge.style.transform = `scaleX(${g.toFixed(3)})`;
    els.guide.classList.toggle('touch', st === 'ready');
    coach(g);
  }

  /* ---------- 手旁邊的大字指令：眼睛看著手，要做的動作就寫在手旁邊 ---------- */
  const CUES = {
    hold: ['hold', '按住'], up: ['up', '放開！'], tap: ['tap', '點！'], wait: ['look', '先等等'], look: ['look', '看清楚'],
    left: ['left', '往左拖'], right: ['right', '往右拖'], drag: ['drag', '左右拖'], beat: ['tap', '跟拍點'], mash: ['tap', '狂點！'],
  };
  function cueOf() {
    const st = reach.state;
    if (st === 'pressed') return '';
    if (holding && (reach.locked || (st === 'ready' && !(scene.follow && scene.follow(ctx))))) return 'up';
    if (reach.wait) return 'wait';
    const own = scene.cue && scene.cue(ctx);
    if (own) return own;
    // 抓時機的關卡：過關以後再玩就不報答案了，失手兩次才講
    if (st === 'ready' && scene.waits && !ctx.tell) return 'look';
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
    e.classList.toggle('urge', reach.state === 'idle' && !holding && reach.idleT > 7);   // 一直沒動：牌子跳大一點
    const tall = geo.w < els.stage.clientHeight, far = tall ? 0 : (scene.cueFar || 0) * vmin();   // cueFar：電腦與橫拿時離手遠一點，讓開招牌
    const gapR = geo.hs * .5 + far, gapL = geo.hs * .65 + far;
    const replay = tall && Live.replaying();   // 直拿時重播小窗在右上，指令牌讓到左邊，放不下就往下
    const at = scene.cueAt ? scene.cueAt(ctx) : 0;   // 關卡指定指令牌的高度（px），0 是跟著手
    const edge = isShort() && at < 84 ? 196 : 8;   // 橫拿時右上角是關卡編號與暫停鍵
    const spare = geo.w - edge - (armX + gapR + coachW), fitsL = armX - gapL - coachW > 8;
    // 平常在右邊；放不下、重播中或關卡指定時換到左邊（多留 16px 才換回來，免得一直跳）
    if (fitsL && (replay || scene.cueLeft || spare < 0)) coachSide = -1;
    else if (!fitsL || spare > 16) coachSide = 1;
    let x = Math.max(8, Math.min(geo.w - coachW - edge, coachSide > 0 ? armX + gapR : armX - gapL - coachW));
    const top = !tall ? 8 : coachSide < 0 ? 146 : replay ? 132 + Math.min(280, geo.w * .42) * .625 : 96;   // 直拿時上方有狀態列，讓開
    const dy = typeof scene.cueDy === 'function' ? scene.cueDy(ctx) : scene.cueDy || 0;
    let y = Math.max(top, Math.min(coachMax, armH - geo.hs * .55 - coachH / 2 + dy * vmin()));
    // 不要壓到按鈕的臉：往上讓
    const bx = geo.cx + off.x, by = geo.cy + off.y, bh = geo.btnH * off.s / 2, bw = geo.btnW * off.s / 2;
    if (at) {
      y = Math.min(coachMax, at);
      if (y < by + bh && x < bx + bw + 8 && x + coachW > bx - bw) x = Math.max(8, Math.min(geo.w - coachW - 8, coachSide > 0 ? bx + bw + 8 : bx - bw - coachW - 8));
    } else if (!dy && x < bx + bw && x + coachW > bx - bw && y < by + bh && y + coachH > by - bh) y = Math.max(top, by - bh - coachH - 8);
    coachX = x; coachY = y;
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    coachBar.style.transform = `scaleX(${g.toFixed(3)})`;
  }
  function idleHint() {
    if (holding && reach.locked) return '先放開，再重新按住';   // 失手後手指還壓著
    if (fails >= 2 && scene.tip) return '訣竅：' + scene.tip;   // 一直失手就直接講清楚
    return scene.hint || (scene.aim ? '按住畫面，同時左右拖動對準按鈕' : reach.idleT > 8 ? '按住不放，手會伸下去，碰到再放開' : '按住畫面不放，手就會伸過去');
  }
  function patienceCfg() {
    const pc = Object.assign({ drain: 3, failCost: 10, tiredCost: 12, missDrain: 1.5 }, scene.patience);
    if (run) for (const k of Object.keys(pc)) pc[k] *= L.overtimeRate(run.n);
    if (hardOn) for (const k of Object.keys(pc)) pc[k] *= 1.4;
    return pc;
  }

  // 關卡自己的失手，章上寫什麼
  const STAMP = { caught: '被抓到了', scared: '嚇到它了', pushed: '頂回來了', fooled: '被騙了！', ignored: '錯過了', zapped: '滋——！', empty: '空的！', grab: '又掉了！', wrong: '按錯了！', offbeat: '掉拍！', offzero: '時間不對', passed: '錯過了', slip: '滑掉了！', blink: '還沒握手' };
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
    get btnY() { return geo.cy + off.y; },
    get hard() { return hardOn; },   // 加難版：拿到三星以後再玩這一關，各關自己把時間縮短、缺口變窄
    get tell() { return !!run || !progress.stars[scene.id] || fails >= 2; },   // 要不要直接講答案：過關後再玩就不講，失手兩次才講
    tipAt(p) {   // 伸到 p 時指尖的高度（px）
      const to = geo.cy - geo.btnH / 2 + geo.btnH * .08 + geo.hs * .08, from = geo.hs * .55;
      return from + (to - from) * ease(p);
    },
    get locked() { return holding && reach.locked; },   // 失手了，手指還壓著
    get tall() { return geo.w < els.stage.clientHeight; },   // 直拿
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
    report(kind, facts) { if (STAMP[kind]) lastWord = (facts && facts.word) || STAMP[kind]; report(kind, facts); },   // 告訴直播剛剛發生什麼事（種類見 commentary.js）
    // 這一關的結局：不指定就挑還沒看過的，並收進相簿。回傳 { pic, t, html }
    ending(i) {
      if (i === undefined) i = K.choose(progress, scene, ctx);
      const [pic, t] = scene.endings[i];
      newEnd = K.saveEnd(progress, scene.id + '-' + i);
      return { pic, t, html: `${endPic = pic, scene.id === 'first' ? Art.pressed() : Art.pic(pic)}<b>${t}</b>` };
    },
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
      const mark = reach.idleT >= 33 ? 5 : reach.idleT >= 27 ? 4 : reach.idleT >= 20 ? 3 : reach.idleT >= 12 ? 2 : reach.idleT >= 5 ? 1 : 0;
      if (mark > idleMark && !scene.quiet) report('idle', { secs: Math.floor(reach.idleT) });
      if (mark > idleMark && !scene.quiet && !scene.secret) nag(mark);
      idleMark = mark;
    }
    if (reach.state !== 'idle' || holding) els.eye.classList.remove('doze');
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
  // 太早放開的原因：沒對準就停在旁邊，或是還沒到底
  function whyEarly() {
    if (scene.aim && !scene.auto && !onTarget && reach.p > .6) {
      const right = geo.cx + off.x > armX;
      if (scene.secret) return ['換一個位置', '沒對準！換一個位置再伸手', 'miss'];
      return [right ? '偏左了' : '偏右了', scene.mirror ? `沒對準！它在${right ? '右' : '左'}邊，要往${right ? '左' : '右'}拖` : `沒對準！它在你的${right ? '右' : '左'}邊`, 'miss'];
    }
    return [`差 ${C.gapCm(reach.p)} 公分`, scene.early || '太早放開了！要按到碰到按鈕', 'early'];
  }
  function fail(kind, why) {
    fails++;
    const pc = patienceCfg();
    patience -= kind === 'tired' ? pc.tiredCost : pc.failCost;
    sadUntil = performance.now() + 1600;
    const own = scene.crowd === 'cat' || scene.crowd === 'pigeon' || scene.quiet;
    chorus(kind === 'tired' ? 'tired' : kind === 'early' && !own ? why[2] : 'sad');
    if (!scene.quiet) { Sfx.oops(kind); buzz([25, 40, 25]); flinch(kind === 'tired' ? '縮回去了' : lastWord || '失手！'); } else Sfx.sad(.3);
    lastWord = '';
    setHint(kind === 'tired' ? '撐太久縮回去了！碰到之後要記得點一下' : why ? why[1] : '失手了！再試一次');
  }
  // 沒人按它，按鈕自己先受不了
  const NAG = [null, ['……？', '我在這裡喔', '哈囉'], ['你有看到我嗎', '這邊這邊', '不按嗎'], ['（打哈欠）', '我腳麻了', '要不要先坐'], ['我快睡著了', '你手機沒電了嗎', '我自己按自己好了'], ['我先瞇一下', '好了叫我', '（打呼）']];
  function nag(mark) {
    const b = els.btn;
    if (!/cat|pigeon/.test(scene.crowd || '')) btnSay(pick(NAG[mark]));
    b.classList.remove('nag'); void b.offsetWidth; b.classList.add('nag');
    if (mark >= 3) els.eye.classList.add('doze');
  }
  // 失手的樣子：手抖一下、按鈕縮一下、旁邊蓋一個章
  function flinch(word) {
    [[els.tip, 'ouch'], [els.btn, 'ouch']].forEach(([el, k]) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); });
    const e = document.createElement('div');
    e.className = 'stamp'; e.textContent = word;
    els.stage.appendChild(e);
    const half = e.offsetWidth / 2 + 14, hh = e.offsetHeight / 2 + 12, side = armX > half * 2 ? -1 : 1;
    // 幾個位置裡挑一個最不擋的：不蓋按鈕的臉，也不蓋指令牌（直拿時重播會把牌子擠到左邊，那裡也算）
    const W = geo.w, tall = W < els.stage.clientHeight, top = isShort() ? 90 : tall ? 220 : 130;
    const bx = geo.cx + off.x, by = geo.cy + off.y;
    const no = [[bx, by, geo.btnW / 2, geo.btnH / 2, 3], [coachX + coachW / 2, coachY + coachH / 2, coachW / 2, coachH / 2, 2]];
    if (els.big.textContent) no.push([W / 2, els.big.offsetTop, els.big.offsetWidth / 2, els.big.offsetHeight / 2, 1.5]);   // 倒數和老師說的字
    const keep = scene.avoid && els.stage.querySelector(scene.avoid);   // 這一關一定要看得到的東西
    if (keep) { const a = keep.getBoundingClientRect(), o = els.stage.getBoundingClientRect(); no.push([a.left - o.left + a.width / 2, a.top - o.top + a.height / 2, a.width / 2, a.height / 2, 3]); }
    if (tall) no.push([armX - geo.hs * .65 - coachW / 2, 146 + coachH / 2, coachW / 2, coachH / 2, 1]);
    const lap = (a, b, gap) => Math.max(0, a + b - Math.abs(gap));
    const y0 = Math.max(top, Math.min(by - geo.btnH / 2 - hh, armH - geo.hs * .1));
    let x = half, y = y0, best = 1e9;
    for (const cy of [y0, y0 + hh * 1.6, top, by]) for (const cx of [armX + side * (half + geo.hs * .25), W / 2, W * .3, W * .7, half, W - half]) {
      const px = Math.max(half, Math.min(W - half, cx)), py = Math.max(top, cy);
      let bad = Math.abs(px - armX) / W * 20 + Math.abs(py - y0) / 20;
      for (const [ox, oy, ow, oh, k] of no) bad += k * lap(half, ow, px - ox) * lap(hh, oh, py - oy);
      if (bad < best) { best = bad; x = px; y = py; }
    }
    e.style.left = x + 'px';
    e.style.top = y + 'px';
    setTimeout(() => e.remove(), 1500);
  }
  function buzz(p) { if (!Sfx.muted && navigator.vibrate) try { navigator.vibrate(p); } catch (err) { /* 不支援就算了 */ } }
  function onReady() {
    if (scene.quiet) { setHint(holding ? '放開，再點一下。' : '點一下。', true); return; }
    chatterT = .5;
    chorus('ready', 5);
    Sfx.gasp(); Sfx.touch(); buzz(12);
    say('碰到了，放開');
    const wait = scene.waits || scene.beat;   // 這些關卡碰到之後不是馬上點，點法由關卡自己提示
    setHint(holding ? (wait ? '碰到了！先放開手指' : '碰到了！放開，再點一下') : wait ? '碰到了！' : '點一下，按下去！', true);
  }

  function loadScene(id) {
    els.stage.querySelectorAll('.fx,.wave').forEach(e => e.remove());
    scene = PIN.scenes[id];
    hardOn = !run && !scene.quiet && !scene.noHard && (progress.stars[id] || 0) === 3;
    els.stage.classList.toggle('hard', hardOn);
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
    els.eye.classList.remove('closed', 'doze');
    Sfx.crowd = Object.assign({ pitch: scene.voicePitch || 1 }, scene.voice);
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
    Live.begin(scene.live, { quiet: scene.quiet, idle: scene.crowd ? null : lines('bored').filter(t => !/^（/.test(t)), ready: (scene.lines && scene.lines.ready) || (scene.chant && [scene.chant]) });
    Sfx.music(scene.music || null);
    els.pauseBtn.classList.remove('hide');
    els.count.textContent = run ? `加班第 ${run.n + 1} 顆` : `第 ${levelNo(id)} 關${hardOn ? '・難' : ''}`;
    els.pat.classList.remove('hide');
    showCard();
    Art.bake(els.stage).then(() => { if (scene && phase === 'intro') Live.rebuild(); });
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
      + (hardOn ? '<p class="tip">三星都拿了，這次動作更快，也不會提示時機</p>' : '') + (run && !run.n ? '<p class="tip">耐心整場共用，會一直掉。每按一顆補一點</p>' : '');
    els.steps.innerHTML = stepsHtml(scene);
    stepNow = -1; hintUntil = 0;
    els.card.innerHTML = `<small>${run ? `加班直播　第 ${run.n + 1} 顆` : `第 ${levelNo(scene.id)} 關　${hardOn ? '加難版' : '全球直播'}`}</small><h1>${scene.title}</h1><p>${scene.subtitle || ''}</p>${aimTip}${run ? (run.twist ? `<p class="twist"><b>突發狀況：${TWIST[run.twist][0]}</b>${TWIST[run.twist][1]}</p>` : '') : goalsHtml()}<div class="go">點一下開始</div>`;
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
    Sfx.press(); buzz(45);
    shockwave();
    if (!scene.quiet) { els.stage.classList.remove('hit'); void els.stage.offsetWidth; els.stage.classList.add('hit'); }
    setHint('');
    if (scene.cheer !== false) {
      Sfx.cheer(1 - patience / 100, scene.crowd || scene.hush);   // 等得越久，叫得越大聲
      chorus('cheer', 8);
      burst(18);
    }
    newEnd = false; endPic = '';
    const res = (scene.onPress && scene.onPress(ctx)) || { html: '<b>按下去了。</b>' };
    const hl = res.clip ? { key: res.clip, text: res.headline } : Live.headline(true);
    if (res.headline) hl.text = res.headline;
    if (endPic && !scene.quiet) toss(endPic);
    const fresh = L.saveClip(progress, hl.key, hl.text, scene.id);
    K.count(progress, scene.id, fails);
    if (run) { runNext(res); award(); writeSave(); return; }
    const bonus = !!(scene.bonus && scene.bonus.check(ctx));
    const stars = L.calcStars({ cleared: true, fails, bonus });
    const best = L.saveStars(progress, scene.id, stars), old = progress.times[scene.id], secs = Math.round(sceneT * 10) / 10;
    const goals = [true, fails === 0, bonus];
    progress.goals[scene.id] = (progress.goals[scene.id] || 0) | goals.reduce((n, ok, i) => n + (ok ? 1 << i : 0), 0) | (hardOn && !fails ? 8 : 0);   // 三個目標各自做到過沒有
    if (!(old <= secs)) progress.times[scene.id] = secs;
    const won = award({ secs, stars }, true);
    writeSave();
    const i = PIN.order.indexOf(scene.id);
    const next = PIN.order[i + 1];
    setNews(hl, '★'.repeat(stars) + '☆'.repeat(3 - stars), `全世界等了 ${sceneT.toFixed(1)} 秒`);
    const show = () => {
      clearTimeout(resultTimer); skipResult = null;
      els.stage.querySelectorAll('.fx.skip').forEach(x => x.remove());   // 自己播完的時候也要收掉
      els.resultBody.innerHTML = Live.recapHtml(true, hl.text) + res.html
        + `<div class="stars" role="img" aria-label="${stars} 顆星，共 3 顆">${[0, 1, 2].map(k => `<span class="${k < stars ? 'on' : ''}" style="animation-delay:${.15 + k * .25}s">${k < stars ? '★' : '☆'}</span>`).join('')}</div>`
        + `<p class="best">${old === undefined ? `${secs.toFixed(1)} 秒` : secs < old ? `最快紀錄！${secs.toFixed(1)} 秒（之前 ${old.toFixed(1)} 秒）` : `${secs.toFixed(1)} 秒　最快 ${old.toFixed(1)} 秒`}${best && old !== undefined ? '　星星變多了！' : ''}</p>`
        + gotHtml(fresh, newEnd, won)
        + goalsHtml([true, fails === 0, bonus]);
      setButtons(next ? [['next', '下一關'], ['retry', '再玩一次'], ['select', '選關']]
                      : [['ending', '結束直播'], ['retry', '再玩一次'], ['select', '選關']]);
      els.result.classList.add('show');
      for (let k = 0; k < stars; k++) setTimeout(() => Sfx.star(k), 300 + k * 250);
      resultReadyAt = performance.now() + 700;
    };
    resultTimer = setTimeout(show, res.delay || 1400);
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
    els.result.inert = els.album.inert = false;
    resultReadyAt = performance.now() + 400;   // 連點兩下關閉時，第二下不要按到後面的「下一關」
  }
  function showPaper(btn) {
    if (!news) return;
    print(Art.newspaper(news), Art.NEWS, '全球日報', btn, () => els.result.classList.contains('show'));
    progress.papers++; award(); writeSave();
  }
  // 把一張 SVG 畫成圖片，打開可以儲存的大圖。still 回傳 false 表示玩家已經離開，不用開了
  function print(svg, [, , w, h], name, btn, still) {
    const src = new Image(), sorry = () => { if (btn && btn.matches('.get-paper')) btn.textContent = '印刷機卡紙，再按一次'; };
    src.onerror = sorry;
    src.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = w * 1.5; cv.height = h * 1.5;
      const g = cv.getContext('2d');
      g.fillStyle = Art.C.paper; g.fillRect(0, 0, cv.width, cv.height);   // 歪掉的邊緣不要透明
      g.drawImage(src, 0, 0, cv.width, cv.height);
      cv.toBlob(blob => {
        if (!still()) return;   // 還沒畫好就換關了
        if (!blob) { sorry(); return; }
        URL.revokeObjectURL(paperUrl);
        const pic = els.paper.querySelector('img'), link = els.paper.querySelector('a');
        paperUrl = URL.createObjectURL(blob); paperFile = window.File ? new File([blob], name + '.png', { type: 'image/png' }) : null;
        pic.src = link.href = paperUrl; pic.alt = name; link.download = name + '.png';
        els.paper.classList.add('show');
        els.result.inert = els.album.inert = true;   // 鍵盤不要選到被蓋住的按鈕
        link.focus({ preventScroll: true });
        Sfx.flap();
      }, 'image/png');
    };
    src.src = svg;
  }
  // 這一次多收了什麼：頭條、相片、成就，寫在結算卡上
  function gotHtml(clip, end, won) {
    const list = [end && '新結局收進相簿', clip && '新頭條'].filter(Boolean).map(t => `<span>${t}</span>`).concat(won.map(a => `<span class="aw">${Art.icon(a.pic)}成就：${a.name}</span>`));
    list.reverse();   // 成就比較少見，排前面；最多列兩個，不要搶過結局
    const more = list.length - 2;
    return list.length ? `<p class="clipnew">${list.slice(0, 2).join('')}${more > 0 ? `<span>還有 ${more} 個</span>` : ''}</p>` : '';
  }
  const totals = () => ({ levels: PIN.order.length, ends: K.album(PIN.order.map(id => PIN.scenes[id])).length, clips: C.HEADLINES.length });
  // 檢查成就。quiet 時不跳通知（結算卡會列出來）
  function award(e, quiet) {
    const d = new Date(), won = K.judge(progress, Object.assign(e ? { id: scene && scene.id, fails, patience, stats: Live.stats(), hour: d.getHours(), month: d.getMonth() + 1, day: d.getDate() } : {}, e), totals());
    if (!quiet) won.forEach((a, i) => setTimeout(() => {
      const t = document.createElement('div');
      t.className = 'toast'; t.innerHTML = `${Art.icon(a.pic)}<b>成就：${a.name}</b>`;
      els.stage.appendChild(t); Sfx.star(2); setTimeout(() => t.remove(), 2600);
    }, i * 2700));
    return won;
  }
  /* ---------- 加班直播：關卡隨機接著來，耐心共用，撐到大家走光 ---------- */
  const TWIST = {
    dark: ['跳電了', '這條街停電，用手電筒找'],
    gray: ['訊號不良', '天線歪掉了，先看黑白的'],
    rush: ['大家在趕時間', '耐心掉兩倍，按到也補兩倍'],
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
    }, 100 + Math.random() * 700));
    setTimeout(() => {
      const hl = Live.headline(false), fresh = L.saveClip(progress, hl.key, hl.text, scene.id);
      const end = K.saveEnd(progress, run ? K.rankKey(run.n) : 'over'), won = award({ over: !run }, true);
      if (!run) progress.streak = 0;
      els.stage.dataset.twist = '';   // 結算恢復彩色
      setNews(hl, run ? `${run.n} 顆` : '散場', run ? `加班成績：${L.overtimeRank(run.n)}` : '全世界都回家了');
      els.resultBody.innerHTML = Live.recapHtml(false) + (run ? runOverHtml() : `${Art.pic('walk')}<b>大家回家了。</b><p>耐心用完了。發呆和失手都會扣耐心。</p>${scene.tip ? `<p>訣竅：${scene.tip}</p>` : ''}`) + gotHtml(fresh, end, won);
      writeSave();
      setButtons([['retry', run ? '再加班一次' : '再試一次'], ['select', '選關']]);
      els.result.classList.add('show');
      resultReadyAt = performance.now() + 700;
    }, 1500);
  }
  // 重來：剛剛才看過標題卡，直接開始
  function again(id) { if (run) startRun(); else { loadScene(id); startPlay(); } }
  function setButtons(list) {
    els.resultBtns.innerHTML = list.map(([act, text], k) => `<button data-act="${act}" class="${k === 0 ? 'primary' : ''}">${text}</button>`).join('');
  }
  function act(a) {
    if (mashing || performance.now() < resultReadyAt || paperOpen() || !els.result.classList.contains('show')) return;
    if (document.activeElement) document.activeElement.blur();   // 不然換關後按 Enter 會再觸發一次
    const id = scene.id;
    if (a === 'next') transitionTo(() => loadScene(PIN.order[PIN.order.indexOf(id) + 1]));
    else if (a === 'retry') transitionTo(() => again(id));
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
    if (a === 'retry') transitionTo(() => again(id));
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
  // 選關卡片：還差哪一顆星
  function lack(id) {
    const g = progress.goals[id];
    if (!g) return '';   // 舊存檔沒有記
    return !(g & 2) ? '差：都不失手' : !(g & 4) ? '差：' + PIN.scenes[id].bonus.label : '差：一次全做到';
  }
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
        ${open && progress.times[id] ? `<em>最快 ${progress.times[id].toFixed(1)} 秒</em>` : ''}${open && st && st < 3 ? `<em class="lack">${lack(id)}</em>` : ''}${st === 3 && !s.quiet && !s.noHard ? `<em class="lack hard">${progress.goals[id] & 8 ? '加難版：零失手' : '加難版開放'}</em>` : ''}</button>`;
    }).join('');
    els.selectTotal.textContent = `★ ${total} / ${PIN.order.length * 3}`;
    const last = PIN.order[PIN.order.length - 1], open = (progress.stars[last] || 0) > 0;
    photos = K.album(PIN.order.map(id => PIN.scenes[id]));
    const g = got(), have = g.photos[0] + g.awards[0] + g.clips[0], most = g.photos[1] + g.awards[1] + g.clips[1];
    els.selectMenu.innerHTML = `<button data-m="album">收藏　${have} / ${most}</button>`
      + `<button data-m="overtime" class="${open ? 'primary' : ''}" ${open ? '' : 'disabled'}>${open ? '加班直播' + (progress.overtime ? `　最高 ${progress.overtime} 顆` : '') : '加班直播：打完最後一關開放'}</button>`;
    els.select.classList.add('show');
  }
  // 收藏：相簿（結局與照片）、成就、頭條，三個分頁
  let tab = 'photos', photos = [];
  function got() {
    const all = totals(), n = o => Object.keys(o).length;
    return { photos: [photos.length ? photos.filter(o => progress.ends[o.key]).length : n(progress.ends), all.ends], awards: [K.AWARDS.filter(a => progress.awards[a.id]).length, K.AWARDS.length], clips: [C.HEADLINES.filter(h => progress.clips[h.key]).length, all.clips] };
  }
  function showAlbum(to) {
    phase = 'album';
    if (typeof to === 'string') tab = to;
    photos = K.album(PIN.order.map(id => PIN.scenes[id]));
    const g = got(), say = {
      photos: g.photos[0] === g.photos[1] ? '全部看過了，沒有藏的了。' : '同一關會有不同的結局。點照片可以放大、存起來。',
      awards: g.awards[0] === g.awards[1] ? '全部拿到了。沒有獎品。' : '還沒拿到的，底下有寫怎麼拿。',
      clips: g.clips[0] === g.clips[1] ? '全部收齊了。' : '每次上全球頭條，都會剪下來貼在這裡。',
    };
    els.album.querySelector('p').textContent = say[tab];
    els.album.querySelectorAll('[data-tab]').forEach(b => {
      const k = b.dataset.tab;
      b.setAttribute('aria-pressed', k === tab); b.querySelector('span').textContent = `${g[k][0]} / ${g[k][1]}`;
    });
    els.albumGrid.className = tab;
    if (tab === 'photos') els.albumGrid.innerHTML = photos.map((o, i) => progress.ends[o.key]
      ? `<button class="snap" data-i="${i}"><img src="${Art.snap(Object.assign({ no: i }, o))}" alt="" draggable="false"><b>${o.text}</b><small>${o.title}</small></button>`
      : `<div class="snap no${o.secret || !o.scene ? ' secret' : ''}"><i>？</i><b>${o.hint}</b><small>${o.scene && !L.isUnlocked(progress, PIN.order, o.scene.id) ? '？？？' : o.title}</small></div>`).join('');
    else if (tab === 'awards') els.albumGrid.innerHTML = K.AWARDS.map(a => `<div class="award${progress.awards[a.id] ? '' : ' no'}">${Art.icon(a.pic)}<b>${a.name}</b><span>${a.desc}</span></div>`).join('');
    else {
      els.albumGrid.innerHTML = C.HEADLINES.map((h, i) => {
        const o = progress.clips[h.key], s = o && PIN.scenes[o.scene];
        return o ? `<div class="clip"><small>全球日報　第 ${i + 1} 號</small><b></b><span>${s ? s.title : ''}</span></div>` : `<div class="clip no"><small>第 ${i + 1} 號</small><b>？？？</b><span>${h.hint}</span></div>`;
      }).join('');
      // 頭條文字來自存檔，用 textContent 放進去
      C.HEADLINES.forEach((h, i) => { const o = progress.clips[h.key]; if (o) els.albumGrid.children[i].querySelector('b').textContent = o.text; });
    }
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
      <p>${total === max ? '星星全部拿到了，去睡覺。' : `你拿到 ${total} 顆星，還差 ${max - total} 顆。`}</p>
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
        bubbleEl(randomPerson().el, pick(lines(patience < 40 ? 'angry' : 'bored')));
        const fed = 1 - patience / 100;   // 越沒耐心，嘆得越多人、越低、越密
        // 一階一階來：嘆氣 → 跺腳 → 碎念 → 一起喊
        const turn = sulk++ % 2;
        if (patience > 74) Sfx.sigh(fed);
        else if (patience > 56) turn ? Sfx.sigh(fed) : Sfx.stomp();
        else if (patience > 38) turn ? Sfx.murmur() : Sfx.stomp();
        else { Sfx.demand(); if (turn) Sfx.sigh(fed); }
        chatterT = rnd(1.3, 3) * (1 - fed * .5);
      } else chatterT = .8;
    } else if (reach.state === 'reaching' && holding && !reach.locked) {
      if (capped) bubbleEl(front.el, pick(lines('miss')));
      else if (Math.random() < .5) { bubbleEl(front.el, pick(lines('hope'))); Sfx.hope(); }
      chatterT = rnd(.6, 1.2);
    } else if (reach.state === 'ready' && !scene.beat) {
      const w = (typeof scene.chant === 'function' ? scene.chant(ctx) : scene.chant) || '按！';
      bubbleEl(front.el, w);
      if (Math.random() < .5) bubbleEl(randomPerson(true).el, w);
      Sfx.chant(Math.min(1, reach.readyT / 4));   // 等越久喊得越急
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
    if (phase === 'result' && skipResult) { if (!mashing) skipResult(); return; }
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
      if (reach.state === 'idle') Sfx.reach();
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
    if (scene.onSkip && reach.p < .2) scene.onSkip(ctx);   // 輕點一下
    const p = reach.p, moving = reach.state === 'reaching' && !reach.locked;
    if (moving && sceneT - lostT < .5) reach.quiet = true;
    if (scene.creep) reach.quiet = true;   // 放開只是停手，不算失手
    const why = whyEarly();
    if (L.release(reach) === 'fail') { report('release', { cm: C.gapCm(p) }); lastWord = why[0]; fail('early', why); }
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
    const H = els.stage.clientHeight, sit = reach.state === 'pressed' ? geo.w < H * .75 ? Math.min(112, H * .14) - 44 : -6 : -(reach.state === 'ready' ? 16 : reach.p * 12);   // 直拿時引導牌收掉了，群眾往下補滿
    crowdY += (sit - crowdY) * Math.min(1, dt * 10);
    els.crowd.style.transform = `translateY(${crowdY.toFixed(1)}px)`;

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
    const dull = phase === 'play' && !scene.quiet && reach.state === 'idle' ? Math.min(.55, Math.max(0, reach.idleT - 3) * .045) : 0;   // 沒人動的時候，四周也慢慢暗下來
    els.tension.style.opacity = Math.max(near * .6, dull);
    Sfx.tension(near, phase === 'play' && !scene.quiet ? Math.max(0, 1 - patience / 80) : 0);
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
          if (scene.missHint) setHint(scene.missHint);   // 其他關卡由 during() 直接講往哪邊拖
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
      if (phase !== 'over') seat();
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
    K.judge(progress, {}, totals());   // 以前就做到的成就直接補上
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
    const beat = e => { if (e.repeat) return; mashing = performance.now() - tapAt < 600; tapAt = performance.now(); };
    window.addEventListener('pointerdown', beat, true); window.addEventListener('keydown', beat, true);
    window.addEventListener('focus', () => { away = false; });
    window.addEventListener('blur', () => { away = true; keys.left = keys.right = false; pause(); ptr = null; up(); });
    const pageTitle = document.title;
    document.addEventListener('visibilitychange', () => {
      document.title = document.hidden && scene ? pick(['喂～你還沒按', '全世界還在等你', '（按鈕打了個哈欠）']) : pageTitle;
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
      if (b.dataset.m === 'album') transitionTo(() => showAlbum());
      else transitionTo(() => { els.select.classList.remove('show'); startRun(); });
    });
els.album.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || phase !== 'album' || paperOpen()) return;
      if (b.dataset.tab) { Sfx.tick(); showAlbum(b.dataset.tab); }
      else if (b.dataset.i) { const i = +b.dataset.i, o = Object.assign({ no: i }, photos[i]); print(Art.snapBig(o), Art.SNAPBIG, '相簿-' + o.title, b, () => phase === 'album'); }
      else transitionTo(showSelect);
    });
    els.selectGrid.addEventListener('click', e => { const b = e.target.closest('button.lv'); if (b) { Sfx.init(); pickLevel(b.dataset.id); } });
    window.addEventListener('resize', () => { if (scene) { if (phase !== 'over') buildCrowd(); cueNow = ''; measure(); Live.rebuild(); Art.bake(els.stage); } else if (phase === 'title') fillCrowd($('.ti-crowd')); });
    // 開發用：index.html?scene=photo 會跳過開頭與選關，直接進該關（不管有沒有解鎖）
    const q = new URLSearchParams(location.search).get('scene');
    if (new URLSearchParams(location.search).has('overtime')) { els.title.style.display = 'none'; phase = 'transition'; startRun(); debugTwist(); }   // 直接進加班直播
    if (q && PIN.scenes[q]) { els.title.style.display = 'none'; phase = 'transition'; loadScene(q); }
    requestAnimationFrame(frame);
  };
})();
