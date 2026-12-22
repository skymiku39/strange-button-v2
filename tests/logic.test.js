const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');

const cfg = { holdTime: 2, retractTime: 1, readyLimit: 4 };

function run(s, holding, seconds, speed) {
  const ev = [];
  for (let t = 0; t < seconds; t += 0.05) ev.push(...L.step(s, holding, 0.05, cfg, speed));
  return ev;
}

test('長按到底會進入 ready，放開不會縮回去', () => {
  const s = L.createReach();
  const ev = run(s, true, 2.1);
  assert.equal(s.state, 'ready');
  assert.ok(ev.includes('ready'));
  assert.equal(L.release(s), null);
  run(s, false, 1);
  assert.equal(s.state, 'ready');
});

test('伸到一半放開會失敗並縮回 idle', () => {
  const s = L.createReach();
  run(s, true, 1);
  assert.equal(s.state, 'reaching');
  assert.equal(L.release(s), 'fail');
  run(s, false, 1.5);
  assert.equal(s.state, 'idle');
  assert.equal(s.p, 0);
});

test('剛按下去就放開不算失敗', () => {
  const s = L.createReach();
  run(s, true, 0.1);
  assert.equal(L.release(s), null);
});

test('停在按鈕上太久會累到縮回去，按住的人要重按', () => {
  const s = L.createReach();
  run(s, true, 2.1);
  const ev = run(s, true, 4.2);
  assert.ok(ev.includes('tired'));
  assert.equal(s.state, 'reaching');
  assert.equal(s.locked, true);
  run(s, true, 0.5);
  assert.ok(s.p < 1, '鎖住時繼續按住不會前進');
  L.release(s);
  assert.equal(s.locked, false);
});

test('只有 ready 才能按下', () => {
  const s = L.createReach();
  assert.equal(L.press(s), false);
  run(s, true, 2.1);
  assert.equal(L.press(s), true);
  assert.equal(s.state, 'pressed');
});

test('速度倍率 0 會讓手停住', () => {
  const s = L.createReach();
  run(s, true, 0.5);
  const p = s.p;
  run(s, true, 1, 0);
  assert.equal(s.p, p);
});

test('nudge 會把 ready 的手推回 reaching', () => {
  const s = L.createReach();
  run(s, true, 2.1);
  L.nudge(s, -0.3);
  assert.equal(s.state, 'reaching');
  assert.ok(Math.abs(s.p - 0.7) < 1e-9);
});

test('抽籤：一輪內每個場景各一次，換輪不連續重複', () => {
  let seed = 1;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ids = ['a', 'b', 'c', 'd'];
  const d = L.createDeck(ids, rng);
  let prev = null;
  for (let round = 0; round < 50; round++) {
    const got = [];
    for (let i = 0; i < ids.length; i++) {
      const id = L.draw(d);
      assert.notEqual(id, prev);
      prev = id;
      got.push(id);
    }
    assert.deepEqual(got.slice().sort(), ids);
  }
});

test('倒數：3、2、1 之後的「～」越拉越長', () => {
  assert.equal(L.stretchCountdown(0), '3');
  assert.equal(L.stretchCountdown(0.9), '2');
  assert.equal(L.stretchCountdown(1.6), '1');
  assert.equal(L.stretchCountdown(2.1), '1～～');
  assert.equal(L.stretchCountdown(999).length, 41);
  assert.equal(L.stretchCountdown(0, { from: 10, prefix: 'T-' }), 'T-10');
});

test('數到 0 的倒數：1 會拖長，只有 0 停留的時間算準', () => {
  const o = { from: 3, step: 1, stretch: .5, hold: .6 };
  assert.equal(L.zeroCountdown(0, o).text, '3');
  assert.equal(L.zeroCountdown(1.2, o).text, '2');
  assert.equal(L.zeroCountdown(2.1, o).text, '1');
  assert.equal(L.zeroCountdown(3.3, o).text, '1～～～～～');
  const early = L.zeroCountdown(3.4, o), hit = L.zeroCountdown(3.6, o), late = L.zeroCountdown(4.2, o);
  assert.ok(!early.zero && !early.passed && early.off < 0);
  assert.ok(hit.zero && !hit.passed && hit.num === 0);
  assert.ok(!late.zero && late.passed && Math.abs(late.off - .7) < 1e-9);
});

test('節奏：太快是負的，太慢是正的', () => {
  assert.ok(Math.abs(L.beatOffset(2.1, 0.7)) < 1e-9);
  assert.ok(Math.abs(L.beatOffset(2.0, 0.7) + 0.1) < 1e-9);
  assert.ok(Math.abs(L.beatOffset(2.3, 0.7) - 0.2) < 1e-9);
});

test('沒對準時手只能伸到上限，不會進入 ready', () => {
  const s = L.createReach();
  for (let t = 0; t < 4; t += 0.05) L.step(s, true, 0.05, cfg, 1, 0.86);
  assert.equal(s.state, 'reaching');
  assert.ok(Math.abs(s.p - 0.86) < 1e-9);
  for (let t = 0; t < 0.5; t += 0.05) L.step(s, true, 0.05, cfg, 1, 1);
  assert.equal(s.state, 'ready');
});

test('瞄準：距離小於按鈕寬度的三分之一才算對準', () => {
  assert.equal(L.aligned(100, 110, 60), true);
  assert.equal(L.aligned(100, 130, 60), false);
});

test('星級：過關、沒失手、關卡挑戰各一顆', () => {
  assert.equal(L.calcStars({ cleared: false, fails: 0, bonus: true }), 0);
  assert.equal(L.calcStars({ cleared: true, fails: 2, bonus: false }), 1);
  assert.equal(L.calcStars({ cleared: true, fails: 0, bonus: false }), 2);
  assert.equal(L.calcStars({ cleared: true, fails: 0, bonus: true }), 3);
});

test('進度：只保留最高星數，前一關有星星才解鎖下一關', () => {
  const order = ['a', 'b', 'c'];
  const prog = L.loadProgress('壞掉的資料');
  assert.deepEqual(prog.stars, {});
  assert.equal(L.isUnlocked(prog, order, 'a'), true);
  assert.equal(L.isUnlocked(prog, order, 'b'), false);
  assert.equal(L.saveStars(prog, 'a', 2), true);
  assert.equal(L.saveStars(prog, 'a', 1), false);
  assert.equal(prog.stars.a, 2);
  assert.equal(L.isUnlocked(prog, order, 'b'), true);
  assert.equal(L.isUnlocked(prog, order, 'c'), false);
  assert.equal(L.totalStars(L.loadProgress(JSON.stringify(prog)), order), 2);
});

test('過關的關卡不會因為前面插入新關卡而鎖回去', () => {
  const prog = L.loadProgress('{"stars":{"a":1,"b":2}}');
  assert.equal(L.isUnlocked(prog, ['a', 'new', 'b', 'c'], 'b'), true);
  assert.equal(L.isUnlocked(prog, ['a', 'new', 'new2', 'c'], 'new2'), false);
});
