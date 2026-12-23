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

test('剪報：同一種只收一張，第一次收到才算新；壞掉的存檔當作空的', () => {
  const prog = L.loadProgress('{"stars":{"a":1},"clips":7,"overtime":"x"}');
  assert.deepEqual([prog.stars.a, prog.clips, prog.overtime], [1, {}, 0]);
  assert.equal(L.saveClip(prog, 'once', '舊的', 'a'), true);
  assert.equal(L.saveClip(prog, 'once', '新的', 'b'), false);
  assert.deepEqual(L.loadProgress(JSON.stringify(prog)).clips, { once: { text: '新的', scene: 'b' } });
});

test('加班的突發狀況：每三顆一次，看不到就不公平的關卡不會跳電', () => {
  assert.equal(L.overtimeTwist(0, 'first', Math.random), '');
  assert.equal(L.overtimeTwist(4, 'first', Math.random), '');
  const roll = id => new Set([0, .4, .99].map(r => L.overtimeTwist(3, id, () => r)));
  assert.deepEqual([...roll('first')], ['gray', 'rush', 'dark']);
  for (const id of ['photo', 'strong', 'mirror']) assert.ok(!roll(id).has('dark') && !roll(id).has(''), id);
});

test('全世界趕時間：掉兩倍、補兩倍，前期幫忙、後期吃緊', () => {
  for (const n of [0, 5, 30]) {
    assert.ok(L.overtimeDrain(n, 'rush') > L.overtimeDrain(n));
    assert.ok(L.overtimeRefill(n, 'rush') > L.overtimeRefill(n));
    assert.equal(L.overtimeDrain(n, 'gray'), L.overtimeDrain(n));
  }
  const left = (n, tw) => L.overtimeRefill(n, tw) - 8 * L.overtimeDrain(n, tw);
  assert.ok(left(3, 'rush') > left(3, ''));
  assert.ok(left(12, 'rush') < left(12, ''));
});

test('失手之後連點，不會重複算失手；重新按住再放開才算', () => {
  const cfg = { holdTime: 4, retractTime: 1.1, readyLimit: 4 }, s = L.createReach();
  const run = (hold, secs) => { for (let i = 0; i < secs * 60; i++) L.step(s, hold, 1 / 60, cfg); };
  run(true, 2);
  assert.equal(L.release(s), 'fail');
  assert.equal(L.release(s), null);   // 同一格之內又按又放
  for (let i = 0; i < 3; i++) { run(false, .08); run(true, .05); assert.equal(L.release(s), null); }
  run(true, .5);
  assert.equal(L.release(s), 'fail');
  // 場景判定失手並強迫放開之後，縮回去之前都不再算
  run(true, .5); s.locked = true;
  assert.equal(L.release(s), null);
  run(true, .3);
  assert.equal(L.release(s), null);
  run(true, .6);
  assert.equal(L.release(s), 'fail');   // 手還沒縮完，但又認真按住了
  run(false, 2); run(true, 1);
  assert.equal(L.release(s), 'fail');
});

test('等太久、手自己縮回去的瞬間點下去，不會再多算一次失手', () => {
  const cfg = { holdTime: 1, retractTime: 1.1, readyLimit: 1 }, s = L.createReach();
  while (s.state !== 'ready') L.step(s, true, 1 / 60, cfg);
  L.release(s);
  while (!L.step(s, false, 1 / 60, cfg).includes('tired'));
  for (let i = 0; i < 9; i++) L.step(s, true, 1 / 60, cfg);
  assert.equal(L.release(s), null);
});

test('加班直播：越後面耐心掉越快但有上限，頭銜只升不降', () => {
  assert.equal(L.overtimeRate(0), 1);
  assert.ok(L.overtimeRate(5) > L.overtimeRate(4));
  assert.equal(L.overtimeRate(20), L.overtimeRate(99));
  // 完全不失手、每關花 8 秒的人，也會在 12～40 顆之間結束
  let patience = 100, n = 0;
  while (n < 200 && (patience -= 8 * L.overtimeDrain(n)) > 0) patience = Math.min(100, patience + L.overtimeRefill(n++));
  assert.ok(n >= 12 && n <= 40, `撐了 ${n} 顆`);
  assert.equal(new Set([0, 3, 6, 10, 15].map(L.overtimeRank)).size, 5);
});
