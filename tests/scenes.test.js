// 關卡檔不碰 DOM 就能註冊，所以可以在 Node 裡檢查每一關的資料有沒有齊全。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/src="(js\/scenes\/[^"]+)"/g)].map(m => m[1]);
const scenes = [];
const box = vm.createContext({ PIN: { register: s => scenes.push(s) }, Math });
files.forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), box, { filename: f }));

test('scenes 資料夾裡的每一關都有載入，id 不重複', () => {
  assert.deepEqual(files.map(f => path.basename(f)).sort(), fs.readdirSync(path.join(root, 'js/scenes')).sort());
  assert.equal(new Set(scenes.map(s => s.id)).size, files.length);
});

test('每一關都有標題、直播資料、挑戰、按鈕的圖與配樂', () => {
  for (const s of scenes) {
    for (const k of ['title', 'subtitle', 'live', 'bonus', 'music', 'onPress', 'props', 'buttonArt']) assert.ok(s[k], `${s.id} 少了 ${k}`);
    assert.equal(s.eye.length, 3, s.id + ' 的眼睛要有位置與大小');
    assert.ok(s.live.who && s.live.place, s.id);
    assert.ok(s.music.root > 0 && (s.music.pad || s.music.bpm > 0), s.id + ' 的配樂不會響');
    for (const n of [...(s.music.bass || []), ...(s.music.lead || [])]) assert.ok(n === null || Number.isInteger(n), s.id);
  }
});

test('樣式不用 :has()，它會讓舞台每一格都整個重算，手機會卡', () => {
  const css = ['css/style.css', 'css/riso.css'].map(f => fs.readFileSync(path.join(root, f), 'utf8'));
  for (const s of scenes) css.push(s.css || '');
  for (const c of css) assert.doesNotMatch(c, /:has\(/);
});

test('引導牌：步驟剛好三個，文字短到手機放得下', () => {
  const icons = ['hold', 'up', 'tap', 'drag', 'look'];
  for (const s of scenes.filter(x => x.steps)) {
    assert.equal(s.steps.length, 3, s.id);
    for (const [icon, text] of s.steps) assert.ok(icons.includes(icon) && text.length <= 7, `${s.id}：${text}`);
    assert.equal(s.steps[2][0], 'tap', s.id + ' 最後一步都是點下去');
  }
});

test('畫面裡沒有表情符號，圖都用 Art 畫', () => {
  const list = ['index.html', ...['js', 'js/scenes'].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f))];
  for (const f of list) assert.equal((fs.readFileSync(path.join(root, f), 'utf8').match(/[\u{1F000}-\u{1FAFF}]|\uFE0F/gu) || []).length, 0, f);
});

test('最後一關記得的事，編號都是真的頭條', () => {
  const src = fs.readFileSync(path.join(root, 'js/scenes/finale.js'), 'utf8');
  const keys = [...src.slice(src.indexOf('const MEMO'), src.indexOf('};')).matchAll(/^  '?([\w-]+)'?: '/gm)].map(m => m[1]);
  const all = require('../js/commentary.js').HEADLINES.map(h => h.key);
  assert.ok(keys.length > 10);
  for (const k of keys) assert.ok(all.includes(k), k);
});

test('不跳電的名單都是真的關卡', () => {
  const L = require('../js/logic.js');
  for (const id of L.NO_DARK) assert.ok(scenes.some(s => s.id === id), id);
});

test('每一關、每種頭條都排得出報紙，玩家的字會跳脫', () => {
  const w = {}, artBox = vm.createContext({ window: w, Math, encodeURIComponent });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/art.js'), 'utf8'), artBox);
  const { HEADLINES } = require('../js/commentary.js');
  const stats = new Proxy({}, { get: () => 12 });
  HEADLINES.forEach((h, i) => {
    const scene = scenes[i % scenes.length], head = h.own ? '歷史性的一刻：<一張>大臉' : h.text(stats);
    const svg = decodeURIComponent(w.Art.newspaper({ no: i + 1, date: '2026.12.23', head, scene, items: [[1.2, 'A & B']], score: '★★☆', note: 'x', next: 'y' }));
    assert.ok(!/undefined|NaN|<一張>|A & B/.test(svg.replace(/fill="undefined"/g, '')), h.key);
    // 標題每一行都要在 720 寬的版面內（中文一個字寬，數字與空白約半個）
    for (const [, size, line] of svg.matchAll(/<text x="400" y="(?:2[5-9]\d|3\d\d|4\d\d)" font-size="(\d+)"[^>]*>([^<]*)</g)) {
      const width = [...line].reduce((n, c) => n + (c < '\x7f' ? .56 : 1), 0) * size;
      assert.ok(width <= 720, `${h.key}：${line}`);
    }
  });
});
