# strange-button-v2

「全世界在等一顆奇怪的按鈕」網頁小遊戲的第二版：關卡制，每關一個情境。場景架構來自 `D:\github\press-it-now`，再加上 V2 原型的瞄準與耐心值，以及選關、星級、進度儲存。整個遊戲包在「全球直播」裡：全世界在看玩家剛剛做的操作。

## 指令
- 執行：直接用瀏覽器開 `index.html`；`index.html?scene=<id>` 跳過標題與選關直接進某關（不管有沒有解鎖）；`index.html?overtime=1` 直接進加班直播。
- 測試：`pnpm test`（等同 `node --test "tests/*.test.js"`；寫成 `node --test tests/` 在 Node 24 會失敗）

## 部署
- GitHub Pages 直接發布 `feat/level-scenes` 分支的根目錄，推送後約一分鐘就會更新 https://skymiku39.github.io/strange-button-v2/ 。`index.html` 的 `og:` 標籤寫死這個網址；`img/share.png`（1200×630）與 `img/icon.png` 是連結預覽與主畫面圖示。
- 要支援 Safari 15：不要用 `safe center`、`:has()` 這類更新的語法。

## 結構
- `js/logic.js`：不碰 DOM 的純邏輯（伸手狀態機、瞄準判定、星級、進度、倒數文字、節奏），瀏覽器掛在 `window.Logic`、Node 用 `require`。測試只測這個檔、`commentary.js`，以及每一關的資料有沒有齊全（`tests/scenes.test.js`）。
- `js/audio.js`：Web Audio 合成的群眾聲音、音效與配樂（`window.Sfx`），沒有音效檔。
- `js/commentary.js`：直播的播報邏輯，不碰 DOM（`window.Commentary`，Node 可 `require`）：操作紀錄、快訊與各地反應的句子、結算的頭條與回顧。
- `js/collect.js`：收藏的規則，不碰 DOM（`window.Collect`，Node 可 `require`）：相簿的結局清單、挑哪一個結局、成就 `AWARDS`。
- `js/broadcast.js`：直播畫面（`window.Live`）：觀看人數、REC 時碼與取景框、彈幕、快訊列、各地連線、慢動作重播小窗。
- `js/art.js`、`css/riso.css`：復古印刷畫風（`window.Art`），圖全部是程式寫的 SVG。`style.css` 管版面與動作，`riso.css` 管顏色與形狀。
- `js/engine.js`：手、群眾、泡泡、耐心值、關卡流程（title → select → intro → play ⇄ paused → result / over，最後一關之後是 ending；另有 album 收藏頁：相簿、成就、頭條三個分頁）（`window.PIN`）。
- `js/scenes/*.js`：每關一個檔，呼叫 `PIN.register({...})`。
- `index.html`：依序載入上面的檔案，**`<script>` 的順序就是關卡順序**。
- 加班直播：`engine.js` 的 `run`（一般關卡是 null），過關走 `runNext` 不出結算卡。耐心流失、回補與頭銜在 `logic.js` 的 `overtime*`，測試會確認完全不失手、每顆花 8 秒的人撐不過 40 顆（更快的人可以撐更久）。突發狀況（`run.twist`）每三顆一次，「跳電」共用停電關的 `.bo-dark`；看不到全貌就不公平的新關卡要加進 `NO_DARK`。網址加 `&twist=dark&id=first` 可以指定。
- 相簿：結局寫在每一關的 `endings`，編號是「關卡-第幾個」，存進玩家的進度，**只能往後加、不要改順序或刪**。成就加在 `AWARDS`，`check(進度, 這一次, 總數)`；編號一樣不要改名。加了結局要更新 README 的張數。
- 頭條：頭條清單是 `commentary.js` 的 `HEADLINES`，由上往下第一個符合的上報；`own: true` 的由關卡 `onPress` 回傳 `clip`（編號）與 `headline`。編號存進玩家的進度，不要改名。「做成報紙」是 `Art.newspaper` 排成 SVG 再畫進 canvas 存 PNG，不連網。
- `prototype.html`：關卡制之前的單檔原型，不再維護。

## 場景欄位
`PIN.register` 收的物件：
- 必要：`id`、`title`、`props(A)`、`buttonArt(A)`、`eye`、`music`（配樂，格式寫在 `audio.js` 的「配樂」段；`bass`、`lead` 每半拍一格）。
- 直播：`live: { who, place, once }`，播報裡伸過去的東西（手、貓掌、筷子）、地點，以及一次就過關時的頭條（兩句輪流）。
- 外觀：`subtitle`、`at`（場景錨點的高度 %，要和按鈕中心一致）、`props(A)`（回傳插進 `#props` 的 HTML，座標以錨點為原點；`A` 就是 `Art`）、`buttonArt(A)`（回傳 `{ box, svg }`，原點是按鈕中心；選關與結尾的小圖也用它）、`eye: [x, y, 半徑]`、`css`（字串，註冊時注入；用 `[data-scene=<id>]` 改 `#btnWrap` 的位置與大小，那也是判定範圍）、`button.label`、`tool`（`Art` 裡的畫法名稱：`hand`（預設）、`paw`、`chopsticks`、`claw`，接觸點在原點）。
- 前景：`front(A)`（可省略）畫在按鈕前面、手後面，用來擋住按鈕（博物館的展示台）；`buttonArt` 可加 `thumb` 指定小圖的取景範圍；`bg` 是背景圖蓋不到時的底色。
- 群眾：`crowd`（`Art` 裡的畫法名稱：`person`（預設）、`cat`、`pigeon`、`mission`）、`lines`（同樣幾種心情再加 `early`、`tired`、`angry`、`miss`、`leave`；太早放開預設用共用的 `early`，`sad` 只留給這一關自己的失手）、`chant`（字串或 `ctx =>` 字串）、`voicePitch`。
- `waits: true`：本來就要停在按鈕上等時機的關卡（跨年、拍照、老師說、安可），直播不播「為什麼不按」。
- 引導牌（`#guide`，`engine.js` 的 `guide()`）：`steps: [[圖示, 文字] × 3]` 是標題卡與關卡下方的三個步驟（圖示 `hold`／`up`／`tap`／`drag`／`look`，文字最多 7 個字；省略時用一般或瞄準的預設）；`step(ctx)` 回傳手還沒碰到按鈕時在第幾步（0 或 1）；`during`（字串或 `ctx =>` 字串）是伸手途中每一格的大字提示，要講「現在該做什麼」；`gauge(ctx)` 是碰到之後進度條改顯示的量（安可的拍數、大力士的力氣）。`cue(ctx)` 決定手旁邊那塊大字指令（`#coach`，字表在 `CUES`），回傳空字串就用預設（按住／放開／點／往左右拖）；指令牌會擋到關卡重點時用 `cueDy`（vmin，或 `ctx =>` 數字）上下移，或 `cueLeft: true` 改放左邊。`#hint` 每一格都在換，不給報讀器念；失手原因等非 `soft` 訊息會另外寫進 `#say`。玩家眼睛看著手，動作指令一定要在這裡看得到，角落只放狀態。`setHint` 的事件訊息至少留 1.6 秒才會被 `during` 換掉。失手兩次後，待機提示會直接顯示 `tip`。
- 規則不直覺的關卡一定要寫 `steps` 與 `during`；玩家反映過「搞不懂怎麼玩」，提示要直說，不要打啞謎。
- 節奏：`rest`（手平常停在按鈕上方幾 vmin，預設停在畫面上緣）、`holdTime`、`retractTime`、`readyLimit`（秒）；`patience: { drain, failCost, tiredCost, missDrain }`（預設 3／10／12／1.5）。
- 關卡：`aim: true` 讓手改由玩家左右控制，沒對準時手只能伸到 86%，加上 `mirror: true` 則左右相反，加上 `auto: true` 則玩家不能拖動、由場景用 `ctx.steer(px)` 決定手的位置（夾娃娃機）；`bonus: { label, check(ctx) }` 是第三顆星的挑戰（盡量考這一關的技巧，不要都是限時），在 `onPress` 之後判定。
- 特殊規則：`tip`（標題卡上的提示）；`creep: true` 放開不算失手，手停在半空慢慢縮（公車、火箭）；`secret: true` 沒對準時不報方向，避免洩漏答案（販賣機）；`quiet: true` 群眾不出聲、不播報發呆（最後一關）；`cheer: false` 按下時不歡呼（用 `ctx.mood` 指定群眾心情）；`beat: true` 碰到按鈕後不自動喊口號。
- 多次點擊：`onTap(ctx)` 在手停在按鈕上、玩家每點一下時呼叫，回傳 true 才真的按下（跨年倒數用來擋掉不是 0 的點擊）；沒按完時用 `ctx.stay()` 重新計算停留時間（安可）。
- 按下後的全螢幕演出：把 class 含 `fx` 的元素加進 `ctx.stage`，換場時引擎會移除；`onPress` 的 `delay` 超過 3000 時玩家可以點一下跳過，所以計時器裡要先檢查 `isConnected`。
- `endings: [[圖示, 文字, 提示, 條件(ctx)], …]`：這一關的各種結局，至少兩個；後兩項是要做到特定的事才會出現的結局。`onPress` 裡用 `ctx.ending()` 挑一個（條件達成的優先，再來是沒看過的），或 `ctx.ending(第幾個)` 指定，回傳 `{ pic, t, html }` 並收進相簿。
- `follow(ctx)` 回傳 true 時，手碰到按鈕後不要叫玩家放開（過馬路的綠燈、最後一關還在說話）。
- 失手時手會抖、按鈕縮一下、旁邊蓋一個章。章上的字在 `engine.js` 的 `STAMP`，依 `ctx.report` 的種類決定，也可以在 facts 裡給 `word`。
- `cueAt(ctx)` 回傳指令牌的固定高度（px，0 是跟著手），給手會經過重點的關卡（拍照、跨年）。`onSkip(ctx)`：手還沒伸出去時輕點一下（最後一關跳下一句）。
- 行為：`init(ctx)`、`setupPerson(person, ctx)`、`update(ctx, dt)`（每幀，標題卡與結算時也會跑）、`onPress(ctx)` 回傳 `{ html, delay, headline, clip }`（後兩個可省略，用來取代自動產生的全球頭條）。
- `ctx.busy()`：現在輪不到玩家動手，不算發呆。`auto` 的關卡失手後，手完全收回去之前的長按都不算。前景（`front`）裡會動的元素加 class `mv`，慢動作重播才會跟著錄。
- `ctx.touch()`：按鈕自己來碰手，直接算碰到（博物館）。
- `update` 裡可以改 `ctx.off.{x,y,s,r}`（按鈕位移、縮放、旋轉）；每幀設定 `ctx.speed`（0 = 手暫停）與 `ctx.jitter`；`ctx.nudge(-0.3)` 把手推回去；`ctx.fail()` 加 `ctx.lock()` 是「失手並強迫放開」。場景自己的事件用 `ctx.report(kind, facts)` 告訴直播（種類是 `commentary.js` 的 `NEWS`；`nudge` 會自動報 `slip`，第二個參數給 `null` 就不報）。可讀 `ctx.playing`（標題卡與結算時為 false）、`ctx.fails`、`ctx.patience`、`ctx.onTarget`（瞄準關卡裡手是否對準）。

## 畫風（復古印刷）
- 不用表情符號與漸層（`tests/scenes.test.js` 會擋表情符號）。顏色只用 `Art.C`；陰影用網點（`url(#dk)`、`Art.shaded`、`--art-dots`）；邊緣歪斜靠 `rough` 濾鏡。
- 會用到濾鏡的圖一律經過 `Art.put`、`Art.back` 或 `Art.icon` 變成 `<img>`，瀏覽器只算一次。不要把濾鏡直接掛在會動的元素上，要動就動外面那層。
- 效能：樣式不要用 `:has()`，改在 `#stage` 掛 class（停電用 `ctx.darken()`／`ctx.lightUp()` 掛 `indark`）；每一格都會變的文字用 `setText` 原地改字。兩者曾讓整個舞台每一格重算，降速 4 倍時只剩 18 fps。
- 座標 1 單位 = .125vmin（樣張是 1280×800），CSS 尺寸照這個比例換算。背景用 `Art.back`，範圍 ±1000，直式與寬螢幕都蓋得滿。
- 關卡檔在測試裡沒有 `Art` 也要能載入，所以 `Art` 只能在函式裡用（`props(A)`、`buttonArt(A)`、`onPress` 裡的 `window.Art`）。
- 表情由 `data-mood` 切換，每種心情各有一張嘴（`.m.idle` 等）。小圖示在 `ICON`：`Art.icon(名稱)`，結算大圖用 `Art.pic(名稱)`。
- 結算卡是米白色，白色的東西要有底色（`Art.pic` 已經墊了圓底）。

## 直播畫面
- 彈幕只跑上緣三排，排在道具之後、按鈕與手之前，兩側淡出；按下的那一刻才整片洗版。`quiet` 的關卡沒有彈幕，暫停選單可以關掉，系統設定減少動態時也不跑。
- 彈幕的句子在 `commentary.js`：`CHAT` 是閒聊、`REACT` 是事件反應、`ECHO` 把玩家的數字刷出來。關卡有 `lines.ready` 或 `chant` 時會取代「按！」這類催促，才不會誤導要等時機的關卡。
- 手碰到按鈕時取景框變紅（`#live.tally`）。耐心值畫成電池，低於三成會閃。

## 慣例
- 不用打包工具與 ES module：`file://` 開啟時瀏覽器擋 module，所以全部用一般 `<script>` 與全域物件。
- 「每一顆按鈕都有同一隻眼睛」是貫穿所有關卡的設定，新關卡保留 `.eye`，只調位置大小。
- 瞄準關卡裡按鈕跳開時，不要再用 `nudge` 把手推回去：玩家本來就得重新對準。
- 新情境的按鈕要「在普通的地方，只有它不對勁」：旁邊看得到正常的同類、一關只怪一件事、怪要影響按法、按下去的結果回應它的怪。
- 各關的怪：第一關刻意什麼都不怪（只教操作）、跨年倒數要等到 0（「1～～」拖多久是隨機的）、歷史性的一刻抓時機（照片一定拍壞：大臉或鏡頭蓋，然後開戰；國家虛構）、安可跟節奏點六下、大力士會頂回來（要連點壓過它）、老師說要忍住假口令、微波爐的「開」是老鼠（躲洞，要守著）、公車鈴在睡覺、販賣機的混在飲料裡、停電的開關怕黑（只看得到手電筒照到的地方）、過馬路的長了腳、夜市的躲在杯子裡（等太久會自己偷看）、鏡子裡左右相反、電流急急棒要穿過鐵條、夾娃娃機的戴著耳朵假裝是娃娃（沒夾到會自己跳過來）、博物館的很怕生（手停住它才會過來）、火箭的是滷蛋（按太久筷子會抖到滑掉）、最後一關有話要說（會提起玩家真的上過的兩則頭條）。新關卡不要重複。
- 每關可以寫：`voice: { pitch, shift, wave }`（這一關是誰在叫，`wave: 'whisper'` 是氣音）、`early`（太早放開時的引導句）、`live.open`（開場快訊）。`lines` 裡的項目可以是 `c => [...]`，會講方向的句子一定要照現場算，不能隨機。
- `ctx.tell`：現在可不可以直接講答案（過關後再玩是 false，失手兩次又變 true），抓時機的關卡寫「就是現在」前要看它。`ctx.tipAt(p)` 是手伸到 p 時指尖的高度。
- 橫拿的手機很矮（`isShort()`）：群眾泡泡最多三個、彈幕一排、指令牌避開右上角；泡泡和失手的章都不能蓋到按鈕。
- 台詞要像真人隨口講的（使用者反映過「有 AI 味」）：寫具體的小事（末班車、雞排、超重嗶嗶嗶），不要「某某表示遺憾」「專家看不懂」「全世界至今無法釋懷」這種套句，不要讓每件東西都嘆氣，也不要講道理或硬收一個漂亮的尾巴。每關寫自己的 `early`（太早放開）和 `angry`（沒耐心）各兩句，會和共用的混著出現。
- 播報只講玩家真的做過的事，數字（公分、秒數、次數）都從操作紀錄來，不要寫死或編造。新增播報種類要同時加 `NEWS` 與 `REACT`。
- 加難版（`ctx.hard`）：拿到三星後重玩會開。新關卡要自己縮短時間或縮小範圍；做不出差別就寫 `noHard: true`，不要讓標題卡講了卻沒變。
- `scene.avoid`：失手的章要避開的東西（選擇器）。`Art.bake` 只在 Safari 執行，把 SVG 轉成點陣圖，不然每次重畫都會重算濾鏡。

- 玩家要照拍子或數字點的關卡（跨年倒數、安可），配樂不能有自己的節奏：前者只用長音，後者由 `update` 照拍子打。
- 手臂會從畫面正中央上方伸下來，重要的字（樓層、紅綠燈、倒數）放旁邊，或像跨年倒數加底板。
- 轉場一律用 `transitionTo`（眼皮闔上再張開），畫面要在它的 callback 裡換。

## 注意事項
- 重播小窗用 `cloneNode` 複製 `#props`、`#btnWrap`、`#front`、`#arm`，所以頁面上會有重複的 id；`#live` 必須排在原本的元素後面，`querySelector` 才會先找到現場那一份。
- 進度存在 localStorage 的 `strange-button-v2-progress`，聲音與配樂的開關在 `strange-button-v2-settings`。
- 無頭 Chrome 截圖時 CSS transition 可能停在一半，看起來像遮罩沒消失；驗證畫面用 `?scene=` 並等標題卡結束。
