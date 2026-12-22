# strange-button-v2

「全世界在等一顆奇怪的按鈕」網頁小遊戲的第二版：關卡制，每關一個情境。場景架構來自 `D:\github\press-it-now`，再加上 V2 原型的瞄準與耐心值，以及選關、星級、進度儲存。

## 指令
- 執行：直接用瀏覽器開 `index.html`；`index.html?scene=<id>` 跳過標題與選關直接進某關（不管有沒有解鎖）。
- 測試：`pnpm test`（等同 `node --test "tests/*.test.js"`；寫成 `node --test tests/` 在 Node 24 會失敗）

## 結構
- `js/logic.js`：不碰 DOM 的純邏輯（伸手狀態機、瞄準判定、星級、進度、倒數文字、合照計分），瀏覽器掛在 `window.Logic`、Node 用 `require`。測試只測這個檔。
- `js/audio.js`：Web Audio 合成的群眾聲音（`window.Sfx`），沒有音效檔。
- `js/engine.js`：手、群眾、泡泡、耐心值、關卡流程（title → select → intro → play → result / over）（`window.PIN`）。
- `js/scenes/*.js`：每關一個檔，呼叫 `PIN.register({...})`。
- `index.html`：依序載入上面的檔案，**`<script>` 的順序就是關卡順序**。
- `prototype.html`：關卡制之前的單檔原型，不再維護。

## 場景欄位
`PIN.register` 收的物件：
- 必要：`id`、`title`。
- 外觀：`subtitle`、`bg`（CSS background）、`props`（插進 `#props` 的 HTML）、`css`（字串，註冊時注入；用 `[data-scene=<id>]` 改按鈕造型與位置）、`button.label`、`tool: { tip: 表情符號, kind }`（`#arm` 會加上 `tool-<kind>` class）。
- 群眾：`crowd: { faces: {idle,bored,hope,ready,sad,cheer}, body: false, hues, sat, light, ownFaces }`、`lines`（同樣幾種心情再加 `tired`、`angry`、`miss`、`leave`）、`chant`、`voicePitch`、`confetti`。
- 節奏：`holdTime`、`retractTime`、`readyLimit`（秒）；`patience: { drain, failCost, tiredCost, missDrain }`（預設 3／10／12／1.5）。
- 關卡：`aim: true` 讓手改由玩家左右控制，沒對準時手只能伸到 86%；`bonus: { label, check(ctx) }` 是第三顆星的挑戰，在 `onPress` 之後判定。
- 行為：`init(ctx)`、`setupPerson(person, ctx)`、`update(ctx, dt)`（每幀，標題卡與結算時也會跑）、`onPress(ctx)` 回傳 `{ html, delay }`。
- `update` 裡可以改 `ctx.off.{x,y,s,r}`（按鈕位移、縮放、旋轉）；每幀設定 `ctx.speed`（0 = 手暫停）與 `ctx.jitter`；`ctx.nudge(-0.3)` 把手推回去。可讀 `ctx.fails`、`ctx.patience`、`ctx.onTarget`（瞄準關卡裡手是否對準）。

## 慣例
- 不用打包工具與 ES module：`file://` 開啟時瀏覽器擋 module，所以全部用一般 `<script>` 與全域物件。
- 「每一顆按鈕都有同一隻眼睛」是貫穿所有關卡的設定，新關卡保留 `.eye`，只調位置大小。
- 群眾臉的表情符號要用「臉」，不要放手勢（🙏、🤞 會變成頭是一隻手）。
- 瞄準關卡裡按鈕跳開時，不要再用 `nudge` 把手推回去：玩家本來就得重新對準。

## 注意事項
- 進度存在 localStorage 的 `strange-button-v2-progress`。
- 無頭 Chrome 截圖時 CSS transition 可能停在一半，看起來像遮罩沒消失；驗證畫面用 `?scene=` 並等標題卡結束。
