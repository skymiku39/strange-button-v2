const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const K = require('../js/collect.js'), L = require('../js/logic.js');

const root = path.join(__dirname, '..'), scenes = [], box = vm.createContext({ PIN: { register: s => scenes.push(s) }, Math, window: {}, encodeURIComponent });
for (const m of fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/src="(js\/scenes\/[^"]+)"/g)) vm.runInContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), box);
vm.runInContext(fs.readFileSync(path.join(root, 'js/art.js'), 'utf8'), box);
const Art = box.window.Art, all = { levels: scenes.length, ends: K.album(scenes).length, clips: 28 };

test('每一關都有兩種以上的結局，編號不重複，圖示都畫得出來', () => {
  const list = K.album(scenes);
  assert.equal(new Set(list.map(o => o.key)).size, list.length);
  for (const s of scenes) assert.ok(s.endings.length >= 2, s.id);
  list.forEach((o, no) => {
    for (const svg of [Art.snap({ no, ...o }), Art.snapBig({ no, ...o })]) assert.doesNotMatch(decodeURIComponent(svg).replace(/fill="undefined"/g, ''), /undefined|NaN/, o.key);
    assert.ok(o.text && o.hint, o.key);
  });
  for (const a of K.AWARDS) assert.ok(Art.icon(a.pic), a.id);
});

test('結局：條件達成的優先，再挑沒看過的，都看過才會重複', () => {
  const p = L.loadProgress('{}'), s = { id: 'x', endings: [['a', '1'], ['a', '2'], ['a', '3', '提示', c => c.t > 20]] };
  assert.equal(K.choose(p, s, { t: 30 }), 2);
  const seen = new Set();
  for (let i = 0; i < 2; i++) { const k = K.choose(p, s, { t: 1 }); seen.add(k); assert.ok(K.saveEnd(p, 'x-' + k)); }
  assert.deepEqual([...seen].sort(), [0, 1]);   // 沒達成條件時不會出現第三個
  assert.ok(K.choose(p, s, { t: 1 }) < 2);
  assert.equal(K.saveEnd(p, 'x-0'), false);
});

test('成就：做到才給，同一個只給一次，壞掉的進度不會出錯', () => {
  const p = L.loadProgress('{"ends":3,"awards":null}');
  assert.equal(K.judge(p, {}, all).length, 0);
  K.count(p, 'first', 0); p.stars.first = 3;
  const e = { id: 'first', secs: 2.5, fails: 0, patience: 90, stats: { longestIdle: 0, closest: null }, hour: 14, month: 12, day: 25 };
  assert.deepEqual(K.judge(p, e, all).map(a => a.id).sort(), ['click', 'fast', 'three']);
  assert.equal(K.judge(p, e, all).length, 0);
  assert.deepEqual(K.judge(p, { ...e, secs: 40, fails: 5, patience: 9 }, all).map(a => a.id).sort(), ['edge', 'stubborn']);
  assert.deepEqual(K.judge(p, { ...e, id: 'newyear', day: 31 }, all).map(a => a.id), ['realyear']);
});

test('成就都拿得到：全部做到時一個都不漏', () => {
  const p = L.loadProgress('{}'), ids = scenes.map(s => s.id);
  ids.forEach(id => { p.stars[id] = 3; p.plays[id] = 5; });
  K.album(scenes).forEach(o => { p.ends[o.key] = 1; });
  for (let i = 0; i < 28; i++) p.clips[i] = {};
  Object.assign(p, { presses: 100, streak: 5, papers: 1, overtime: 10 });
  K.judge(p, { id: 'newyear', secs: 2, fails: 5, patience: 5, stats: { longestIdle: 25, closest: .5 }, hour: 1, month: 1, day: 1 }, all);
  assert.deepEqual(K.AWARDS.filter(a => !p.awards[a.id]).map(a => a.id), []);
});
