# strange-button-v2

「全世界在等一顆奇怪的按鈕」網頁小遊戲的第二版：關卡制，每關一個情境。場景架構來自 `D:\github\press-it-now`，再加上 V2 原型的瞄準與耐心值，以及選關、星級、進度儲存。整個遊戲包在「全球直播」裡：全世界在看玩家剛剛做的操作。

## 指令
- 執行：直接用瀏覽器開 `index.html`；`index.html?scene=<id>` 跳過標題與選關直接進某關（不管有沒有解鎖）。
- 測試：`pnpm test`（等同 `node --test "tests/*.test.js"`；寫成 `node --test tests/` 在 Node 24 會失敗）

## 結構
- `js/logic.js`：不碰 DOM 的純邏輯（伸手狀態機、瞄準判定、星級、進度、倒數文字、節奏），瀏覽器掛在 `window.Logic`、Node 用 `require`。測試只測這個檔、`commentary.js`，以及每一關的資料有沒有齊全（`tests/scenes.test.js`）。
- `js/audio.js`：Web Audio 合成的群眾聲音、音效與配樂（`window.Sfx`），沒有音效檔。
- `js/commentary.js`：直播的播報邏輯，不碰 DOM（`window.Commentary`，Node 可 `require`）：操作紀錄、快訊與各地反應的句子、結算的頭條與回顧。
- `js/broadcast.js`：直播畫面（`window.Live`）：觀看人數、快訊列、各地連線、慢動作重播小窗。
- `js/engine.js`：手、群眾、泡泡、耐心值、關卡流程（title → select → intro → play ⇄ paused → result / over，最後一關之後是 ending）（`window.PIN`）。
- `js/scenes/*.js`：每關一個檔，呼叫 `PIN.register({...})`。
- `index.html`：依序載入上面的檔案，**`<script>` 的順序就是關卡順序**。
- `prototype.html`：關卡制之前的單檔原型，不再維護。

## 場景欄位
`PIN.register` 收的物件：
- 必要：`id`、`title`、`color`（選關與結尾小按鈕的顏色）、`music`（配樂，格式寫在 `audio.js` 的「配樂」段；`bass`、`lead` 每半拍一格）。
- 直播：`live: { who, place }`，播報裡伸過去的東西（手、貓掌、筷子）與地點。
- 外觀：`subtitle`、`bg`（CSS background）、`props`（插進 `#props` 的 HTML）、`css`（字串，註冊時注入；用 `[data-scene=<id>]` 改按鈕造型與位置）、`button.label`、`tool: { tip: 表情符號, kind }`（`#arm` 會加上 `tool-<kind>` class）。
- 群眾：`crowd: { faces: {idle,bored,hope,ready,sad,cheer}, body: false, hues, sat, light, ownFaces }`、`lines`（同樣幾種心情再加 `tired`、`angry`、`miss`、`leave`）、`chant`、`voicePitch`、`confetti`。
- 節奏：`holdTime`、`retractTime`、`readyLimit`（秒）；`patience: { drain, failCost, tiredCost, missDrain }`（預設 3／10／12／1.5）。
- 關卡：`aim: true` 讓手改由玩家左右控制，沒對準時手只能伸到 86%；`bonus: { label, check(ctx) }` 是第三顆星的挑戰，在 `onPress` 之後判定。
- 特殊規則：`tip`（標題卡上的提示）；`creep: true` 放開不算失手，手停在半空慢慢縮（公車、火箭）；`secret: true` 沒對準時不報方向，避免洩漏答案（販賣機）；`quiet: true` 群眾不出聲、不播報發呆（最後一關）；`cheer: false` 按下時不歡呼（用 `ctx.mood` 指定群眾心情）；`beat: true` 碰到按鈕後不自動喊口號。
- 多次點擊：`onTap(ctx)` 在手停在按鈕上、玩家每點一下時呼叫，回傳 true 才真的按下（跨年倒數用來擋掉不是 0 的點擊）；沒按完時用 `ctx.stay()` 重新計算停留時間（安可）。
- 按下後的全螢幕演出：把 class 含 `fx` 的元素加進 `ctx.stage`，換場時引擎會移除；`onPress` 的 `delay` 超過 3000 時玩家可以點一下跳過，所以計時器裡要先檢查 `isConnected`。
- 行為：`init(ctx)`、`setupPerson(person, ctx)`、`update(ctx, dt)`（每幀，標題卡與結算時也會跑）、`onPress(ctx)` 回傳 `{ html, delay, headline }`（`headline` 可省略，用來取代自動產生的全球頭條）。
- `update` 裡可以改 `ctx.off.{x,y,s,r}`（按鈕位移、縮放、旋轉）；每幀設定 `ctx.speed`（0 = 手暫停）與 `ctx.jitter`；`ctx.nudge(-0.3)` 把手推回去；`ctx.fail()` 加 `ctx.lock()` 是「失手並強迫放開」。場景自己的事件用 `ctx.report(kind, facts)` 告訴直播（種類是 `commentary.js` 的 `NEWS`；`nudge` 會自動報 `slip`，第二個參數給 `null` 就不報）。可讀 `ctx.playing`（標題卡與結算時為 false）、`ctx.fails`、`ctx.patience`、`ctx.onTarget`（瞄準關卡裡手是否對準）。

## 慣例
- 不用打包工具與 ES module：`file://` 開啟時瀏覽器擋 module，所以全部用一般 `<script>` 與全域物件。
- 「每一顆按鈕都有同一隻眼睛」是貫穿所有關卡的設定，新關卡保留 `.eye`，只調位置大小。
- 群眾臉的表情符號要用「臉」，不要放手勢（🙏、🤞 會變成頭是一隻手）。
- 瞄準關卡裡按鈕跳開時，不要再用 `nudge` 把手推回去：玩家本來就得重新對準。
- 新情境的按鈕要「在普通的地方，只有它不對勁」：旁邊看得到正常的同類、一關只怪一件事、怪要影響按法、按下去的結果回應它的怪。
- 各關的怪：第一關刻意什麼都不怪（只教操作）、跨年倒數要等到 0（「1～～」拖多久是隨機的）、歷史性的一刻抓時機（照片一定拍壞：大臉或鏡頭蓋，然後開戰；國家虛構）、安可跟節奏點六下、微波爐的「開」是老鼠（躲洞，要守著）、公車鈴在睡覺、販賣機的混在飲料裡、過馬路的長了腳、火箭的是滷蛋（按太久筷子會抖到滑掉）、最後一關有話要說。新關卡不要重複。
- 播報只講玩家真的做過的事，數字（公分、秒數、次數）都從操作紀錄來，不要寫死或編造。新增播報種類要同時加 `NEWS` 與 `REACT`。

- 玩家要照拍子或數字點的關卡（跨年倒數、安可），配樂不能有自己的節奏：前者只用長音，後者由 `update` 照拍子打。
- 手臂會從畫面正中央上方伸下來，重要的字（樓層、紅綠燈、倒數）放旁邊，或像跨年倒數加底板。
- 轉場一律用 `transitionTo`（眼皮闔上再張開），畫面要在它的 callback 裡換。

## 注意事項
- 重播小窗用 `cloneNode` 複製 `#props`、`#btnWrap`、`#arm`，所以頁面上會有重複的 id；`#live` 必須排在原本的元素後面，`querySelector` 才會先找到現場那一份。
- 進度存在 localStorage 的 `strange-button-v2-progress`，聲音與配樂的開關在 `strange-button-v2-settings`。
- 無頭 Chrome 截圖時 CSS transition 可能停在一半，看起來像遮罩沒消失；驗證畫面用 `?scene=` 並等標題卡結束。
