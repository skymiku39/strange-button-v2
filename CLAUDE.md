# strange-button-v2

「全世界在等一顆奇怪的按鈕」網頁小遊戲的第二版：在 v1 的長按伸手之外，加上瞄準、按鈕閃躲、會改變畫面的結果與耐心值。

## 指令
- 執行：用瀏覽器打開 `index.html`
- 測試：`node --test`

## 結構
- `index.html`：整個遊戲（CSS、HTML、JS 都在裡面）。結果清單是 `RESULTS`，節奏參數在檔案開頭的「可調參數」。
- `tests/game.test.mjs`：用 Node 內建的 `node:test`，從 `index.html` 抽出腳本來驗證。

## 慣例
- 保持單一 HTML、零相依套件。
- 測試靠 `index.html` 裡的 `const RESULTS` 與 `/* ---------- 狀態` 註解切出結果清單，改動這兩處要一起改測試。

## 注意事項
- 音效是 Web Audio 即時合成，瀏覽器要等使用者第一次操作後才會出聲。
- 最高紀錄存在 localStorage 的 `strange-button-best`。
