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

test('每一關都有標題、直播資料、挑戰、代表色與配樂', () => {
  for (const s of scenes) {
    for (const k of ['title', 'subtitle', 'live', 'bonus', 'color', 'music', 'onPress']) assert.ok(s[k], `${s.id} 少了 ${k}`);
    assert.ok(s.live.who && s.live.place, s.id);
    assert.ok(s.music.root > 0 && (s.music.pad || s.music.bpm > 0), s.id + ' 的配樂不會響');
    for (const n of [...(s.music.bass || []), ...(s.music.lead || [])]) assert.ok(n === null || Number.isInteger(n), s.id);
  }
});
