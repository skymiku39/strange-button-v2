// 不碰 DOM 的純邏輯：伸手狀態機、場景抽籤、倒數文字、節奏、星級與進度。
// 瀏覽器裡掛在 window.Logic，Node 測試用 require 取得。
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.Logic = m;
})(typeof self !== 'undefined' ? self : this, function () {

  /* ---------- 伸手狀態機 ----------
   * idle：手在上面待命
   * reaching：手在移動（按住時往下，放開時往回縮）
   * ready：手停在按鈕上，等玩家點一下
   * pressed：已按下，等場景結束
   */
  function createReach() {
    return { state: 'idle', p: 0, readyT: 0, idleT: 0, locked: false, quiet: false, wait: false, held: 0 };
  }

  // cfg: { holdTime, retractTime, readyLimit }；speed 是場景給的速度倍率（0 = 暫停）
  // cap：手最多能伸到哪裡（沒對準按鈕時小於 1，手就只能懸在上面）
  function step(s, holding, dt, cfg, speed, cap) {
    const ev = [];
    const eff = holding && !s.locked;
    s.held = eff ? s.held + dt : 0;   // 這一次按了多久
    if (speed === undefined) speed = 1;
    if (cap === undefined) cap = 1;
    if (s.state === 'idle') {
      s.idleT += dt;
      if (eff) { s.state = 'reaching'; ev.push('start'); }
    }
    if (s.state === 'reaching') {
      if (s.quiet && s.held > .5) { s.quiet = false; ev.push('again'); }   // 手還沒縮完又認真按住：算新的一次出手
      if (eff) {
        if (s.p < cap) s.p = Math.min(cap, s.p + dt / cfg.holdTime * speed);
        if (s.p >= 1) { s.p = 1; s.state = 'ready'; s.readyT = 0; ev.push('ready'); }
      } else {
        s.p -= dt / cfg.retractTime;
        if (s.p <= 0) { s.p = 0; s.state = 'idle'; s.idleT = 0; s.quiet = s.wait = false; ev.push('idle'); }
      }
    } else if (s.state === 'ready') {
      s.readyT += dt;
      if (s.readyT > cfg.readyLimit) {
        s.state = 'reaching';
        if (holding) s.locked = true; // 要放開再重按，不然手會立刻又伸回去
        else s.quiet = true;          // 正要點下去的那一下，不能算成又失手一次
        ev.push('tired');
      }
    }
    return ev;
  }

  // 放開時呼叫；手伸到一半被放開會回傳 'fail'。
  // 失手之後、手還在縮回去的時候連點幾下，不會一直重複算失手
  function release(s) {
    const held = s.held;
    s.held = 0;   // 連點可能快到兩次放開之間沒有任何一格
    if (s.locked) { s.locked = false; if (s.state === 'reaching') s.quiet = true; return null; }
    if (s.state === 'reaching' && s.p > 0.1 && held > .12 && !s.quiet) return 'fail';
    return null;
  }

  function press(s) {
    if (s.state !== 'ready') return false;
    s.state = 'pressed';
    return true;
  }

  // 場景把手推回去一點（例如筷子滑掉）
  function nudge(s, amount) {
    if (s.state === 'ready') s.state = 'reaching';
    s.p = Math.max(0, Math.min(1, s.p + amount));
  }

  /* ---------- 場景抽籤：整輪抽完才重洗，換輪時不會連續抽到同一個 ---------- */
  function shuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function createDeck(ids, rng) {
    return { ids: ids.slice(), bag: [], last: null, rng: rng || Math.random };
  }
  function draw(d) {
    if (!d.bag.length) {
      d.bag = shuffle(d.ids, d.rng);
      if (d.bag.length > 1 && d.bag[0] === d.last) {
        [d.bag[0], d.bag[1]] = [d.bag[1], d.bag[0]];
      }
    }
    d.last = d.bag.shift();
    return d.last;
  }

  /* ---------- 「3、2、1～～～～」：最後一個數字後面的「～」會一直變長 ---------- */
  function stretchCountdown(t, opts) {
    const o = Object.assign({ from: 3, step: 0.8, rate: 4, max: 40, prefix: '' }, opts);
    if (t < 0) return '';
    const lastAt = (o.from - 1) * o.step;
    if (t < lastAt) return o.prefix + String(o.from - Math.floor(t / o.step));
    const extra = Math.min(o.max, Math.floor((t - lastAt) * o.rate));
    return o.prefix + '1' + '～'.repeat(extra);
  }

  /* ---------- 數到 0 的倒數：最後的 1 會多拖 stretch 秒，0 停留 hold 秒，之後就算錯過 ----------
   * off：離 0 出現的那一刻差幾秒，負的是還沒到
   */
  function zeroCountdown(t, o) {
    const lastAt = (o.from - 1) * o.step, zeroAt = o.from * o.step + o.stretch, off = t - zeroAt;
    if (off >= 0) return { num: 0, text: '0！', off, zero: off <= o.hold, passed: off > o.hold };
    const num = t < lastAt ? o.from - Math.floor(t / o.step) : 1;
    const text = num + (t < lastAt ? '' : '～'.repeat(Math.floor((t - lastAt) / .25)));
    return { num, text, off, zero: false, passed: false };
  }

  /* ---------- 節奏：離最近的一拍差幾秒，負的是太快、正的是太慢 ---------- */
  function beatOffset(t, beat) {
    return t - Math.round(t / beat) * beat;
  }

  /* ---------- 瞄準：手的位置離按鈕中心夠近才算對準 ---------- */
  function aligned(handX, btnX, btnW, tol) {
    return Math.abs(handX - btnX) < btnW * (tol === undefined ? .33 : tol);
  }

  /* ---------- 星級：過關 1 顆，沒失手 1 顆，達成關卡挑戰 1 顆 ---------- */
  function calcStars(r) {
    if (!r.cleared) return 0;
    return 1 + (r.fails === 0 ? 1 : 0) + (r.bonus ? 1 : 0);
  }

  /* ---------- 進度：每關最高星數；前一關拿到至少一顆星才解鎖下一關 ---------- */
  function loadProgress(raw) {
    try {
      const o = JSON.parse(raw || '{}');
      const obj = v => v && typeof v === 'object' ? v : {};
      return { stars: obj(o && o.stars), clips: obj(o && o.clips), times: obj(o && o.times), goals: obj(o && o.goals), ends: obj(o && o.ends), awards: obj(o && o.awards), plays: obj(o && o.plays),
        presses: (o && +o.presses) || 0, streak: (o && +o.streak) || 0, papers: (o && +o.papers) || 0, overtime: (o && +o.overtime) || 0 };
    } catch (e) { return loadProgress('{}'); }
  }
  function saveStars(prog, id, stars) {
    const before = prog.stars[id] || 0;
    prog.stars[id] = Math.max(before, stars);
    return prog.stars[id] > before;
  }
  // 剪報：同一種頭條只收一張，內容換成最新的。第一次收到時回傳 true
  function saveClip(prog, key, text, scene) {
    const fresh = !prog.clips[key];
    prog.clips[key] = { text, scene };
    return fresh;
  }
  // 加班直播：耐心整場共用，越後面大家越沒耐心
  const overtimeRate = n => 1 + Math.min(n, 20) * .07;
  // 加班時就算手沒停，耐心也會一直流失（每秒），按下去補回一些，補得越來越少
  const overtimeDrain = (n, twist) => .9 * overtimeRate(n) * (twist === 'rush' ? 2 : 1);
  const overtimeRefill = (n, twist) => Math.max(6, 16 - n * .6) * (twist === 'rush' ? 2 : 1);
  // 突發狀況：每按三顆，下一顆就出一次。跳電後看不到就不公平的關卡不會跳電
  const NO_DARK = ['blackout', 'photo', 'bus', 'concert', 'crosswalk', 'vending', 'wire', 'microwave', 'strong', 'mirror', 'cups', 'claw'];
  function overtimeTwist(n, id, rng) {
    if (!n || n % 3) return '';
    const list = ['gray', 'rush'].concat(NO_DARK.includes(id) ? [] : ['dark']);
    return list[Math.floor(rng() * list.length)];
  }
  const overtimeRank = n => n < 3 ? '實習按鈕員' : n < 6 ? '正職按鈕員' : n < 10 ? '資深按鈕員' : n < 15 ? '按鈕部主管' : '全世界的希望';
  function isUnlocked(prog, order, id) {
    const i = order.indexOf(id);
    if (i < 0) return false;
    return i === 0 || (prog.stars[id] || 0) > 0 ||   // 已經過的關，之後插入新關卡也不會鎖回去
      (prog.stars[order[i - 1]] || 0) > 0;
  }
  function totalStars(prog, order) {
    return order.reduce((n, id) => n + (prog.stars[id] || 0), 0);
  }

  return { createReach, step, release, press, nudge, shuffle, createDeck, draw, stretchCountdown, zeroCountdown, beatOffset,
           aligned, calcStars, loadProgress, saveStars, saveClip, overtimeRate, overtimeDrain, overtimeRefill, NO_DARK, overtimeTwist, overtimeRank, isUnlocked, totalStars };
});
