// 不碰 DOM 的純邏輯：伸手狀態機、場景抽籤、倒數文字、合照計分。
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
    return { state: 'idle', p: 0, readyT: 0, idleT: 0, locked: false, quiet: false };
  }

  // cfg: { holdTime, retractTime, readyLimit }；speed 是場景給的速度倍率（0 = 暫停）
  // cap：手最多能伸到哪裡（沒對準按鈕時小於 1，手就只能懸在上面）
  function step(s, holding, dt, cfg, speed, cap) {
    const ev = [];
    const eff = holding && !s.locked;
    if (speed === undefined) speed = 1;
    if (cap === undefined) cap = 1;
    if (s.state === 'idle') {
      s.idleT += dt;
      if (eff) { s.state = 'reaching'; ev.push('start'); }
    }
    if (s.state === 'reaching') {
      if (eff) {
        if (s.p < cap) s.p = Math.min(cap, s.p + dt / cfg.holdTime * speed);
        if (s.p >= 1) { s.p = 1; s.state = 'ready'; s.readyT = 0; ev.push('ready'); }
      } else {
        s.p -= dt / cfg.retractTime;
        if (s.p <= 0) { s.p = 0; s.state = 'idle'; s.idleT = 0; s.quiet = false; ev.push('idle'); }
      }
    } else if (s.state === 'ready') {
      s.readyT += dt;
      if (s.readyT > cfg.readyLimit) {
        s.state = 'reaching';
        if (holding) s.locked = true; // 要放開再重按，不然手會立刻又伸回去
        ev.push('tired');
      }
    }
    return ev;
  }

  // 放開時呼叫；手伸到一半被放開會回傳 'fail'
  function release(s) {
    if (s.locked) { s.locked = false; return null; }
    if (s.state === 'reaching' && s.p > 0.1 && !s.quiet) return 'fail';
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

  /* ---------- 合照：體力決定表情 ---------- */
  function smileFace(stamina) {
    if (stamina > 0.75) return '😁';
    if (stamina > 0.5) return '😊';
    if (stamina > 0.3) return '😬';
    if (stamina > 0.12) return '😑';
    return '😵';
  }
  function photoScore(faces) {
    const good = faces.filter(f => f === '😁' || f === '😊').length;
    return { good, total: faces.length, ratio: faces.length ? good / faces.length : 0 };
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
      return { stars: o && o.stars && typeof o.stars === 'object' ? o.stars : {} };
    } catch (e) { return { stars: {} }; }
  }
  function saveStars(prog, id, stars) {
    const before = prog.stars[id] || 0;
    prog.stars[id] = Math.max(before, stars);
    return prog.stars[id] > before;
  }
  function isUnlocked(prog, order, id) {
    const i = order.indexOf(id);
    if (i < 0) return false;
    return i === 0 || (prog.stars[order[i - 1]] || 0) > 0;
  }
  function totalStars(prog, order) {
    return order.reduce((n, id) => n + (prog.stars[id] || 0), 0);
  }

  return { createReach, step, release, press, nudge, shuffle, createDeck, draw, stretchCountdown, smileFace, photoScore,
           aligned, calcStars, loadProgress, saveStars, isUnlocked, totalStars };
});
