import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];

test('遊戲腳本可以解析', () => {
  assert.doesNotThrow(() => new Function(script));
});

test('每個結果都有文字', () => {
  const src = script.slice(script.indexOf('const RESULTS'), script.indexOf('/* ---------- 狀態'));
  const results = new Function(src + '; return RESULTS;')();
  assert.ok(results.length > 10);
  for (const r of results) assert.equal(typeof r.t, 'string');
});
