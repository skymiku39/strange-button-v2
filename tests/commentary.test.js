const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/commentary.js');

const info = { who: '貓掌', place: '一台微波爐' };
const FACTS = {
  release: { cm: 4.2 }, tired: { secs: 4 }, miss: { side: '左', cm: 3 }, idle: { secs: 5 },
  start: { idle: 4 }, wobble: { times: 5 }, pause: { cm: 9 }, wrong: { what: '紅茶' }, offbeat: { word: '快了 0.2 秒' }, offzero: { word: '早了 0.4 秒' },
};

test('每一種操作的每一句播報都沒有缺數字', () => {
  for (const kind of Object.keys(C.NEWS)) {
    assert.ok(C.REACT[kind], kind + ' 沒有各地反應');
    if (kind === 'closer' || kind === 'farther') continue; // 由 release 觸發，下面測
    const log = C.create(info);
    for (let i = 0; i < 30; i++) {
      const r = C.report(log, kind, i, FACTS[kind]);
      assert.doesNotMatch(r.news, /undefined|null|NaN/, r.news);
    }
  }
});

test('放開時會拿上一次來比較', () => {
  const log = C.create(info, () => 0);
  C.report(log, 'release', 1, { cm: 10 });
  assert.equal(C.report(log, 'release', 2, { cm: 4 }).news, '比上次近了 6 公分，但還是放開了');
  assert.equal(C.report(log, 'release', 3, { cm: 9 }).news, '比上次還遠了 5 公分，全球專家看不懂');
});

test('同一種快訊不會連續播同一句', () => {
  const log = C.create(info);
  let prev = '';
  for (let i = 0; i < 50; i++) {
    const n = C.report(log, 'tap', 1).news;
    assert.notEqual(n, prev);
    prev = n;
  }
});

test('頭條與回顧來自實際操作', () => {
  const log = C.create(info);
  C.report(log, 'start', 1, { idle: 1 });
  C.report(log, 'release', 2, { cm: 3.1 });
  C.report(log, 'start', 4, { idle: 0 });
  C.report(log, 'ready', 6);
  C.report(log, 'press', 7);
  assert.equal(C.headline(log, true), '曾在 3.1 公分前放開，全世界至今無法釋懷');
  assert.deepEqual(C.recap(log, 4).map(o => o.kind), ['release', 'press']);
  const clean = C.create(info);
  C.report(clean, 'start', 1, { idle: 1 });
  C.report(clean, 'press', 3);
  assert.equal(C.headline(clean, true), '一次就按下去，主播來不及喝水');
  assert.equal(C.headline(C.create(info), false), '全球直播落幕：從頭到尾沒有人伸手');
});

test('回顧太多時留下重要的，並照時間排列', () => {
  const log = C.create(info);
  for (let i = 0; i < 6; i++) C.report(log, 'tap', i);
  C.report(log, 'tired', 7, { secs: 4 });
  C.report(log, 'press', 9);
  const r = C.recap(log, 3);
  assert.deepEqual(r.map(o => o.kind), ['tap', 'tired', 'press']);
});
