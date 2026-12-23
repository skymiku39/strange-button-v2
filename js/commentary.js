// 直播的播報邏輯（不碰 DOM）：記下玩家做了什麼，產生對應的快訊、各地反應與賽後回顧。
// 播報裡的數字都要來自玩家真的做過的操作，不要編。
// 瀏覽器裡掛在 window.Commentary，Node 測試用 require 取得。
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.Commentary = m;
})(typeof self !== 'undefined' ? self : this, function () {
  const REACH_CM = 30;   // 手從待命到按鈕，在播報裡算 30 公分
  const BTN_CM = 8;      // 按鈕在播報裡算 8 公分寬

  const r1 = n => Math.round(n * 10) / 10;
  const gapCm = p => Math.max(.1, r1((1 - p) * REACH_CM));
  const sideCm = widths => Math.max(.1, r1(Math.abs(widths) * BTN_CM));

  /* ---------- 快訊：f 是這次操作的事實，f.who 是伸過去的東西（手、貓掌、筷子） ---------- */
  const NEWS = {
    open: [
      f => `現場連線：${f.place}。全世界正在等這顆按鈕被按下去`,
      f => `各國暫停手邊工作，鏡頭全部對準${f.place}`,
    ],
    start: [
      f => f.n === 1 ? `${f.who}動了！第一次出手` : `第 ${f.n} 次出手！${f.who}又伸過去了`,
      f => f.idle >= 3 ? `想了 ${f.idle} 秒之後，${f.who}終於動了` : `${f.who}往下移動中，請各位先不要眨眼`,
    ],
    release: [
      f => `${f.who}在距離按鈕 ${f.cm} 公分處放開了`,
      f => `只差 ${f.cm} 公分！專家正在研究當事人為什麼要放開`,
      f => `「差 ${f.cm} 公分」登上全球熱搜第一名`,
    ],
    closer: [
      f => `比上次近了 ${f.diff} 公分，但還是放開了`,
      f => `有進步：這次剩 ${f.cm} 公分，上次剩 ${f.prev} 公分`,
    ],
    farther: [
      f => `比上次還遠了 ${f.diff} 公分，全球專家看不懂`,
      f => `退步了：上次剩 ${f.prev} 公分，這次剩 ${f.cm} 公分`,
    ],
    tap: [
      f => `剛剛那一下算什麼？${f.who}只動了一點點`,
      () => '當事人輕輕點了一下。提醒您：要按住',
    ],
    tired: [
      f => `${f.who}停在按鈕上 ${f.secs} 秒，然後……縮回去了`,
      f => `已經碰到了！撐了 ${f.secs} 秒卻沒有按`,
    ],
    dither: [
      f => `${f.who}就停在按鈕上。為什麼不按？`,
      () => '碰到了、碰到了！全球屏息中',
    ],
    ready: [
      f => `${f.who}碰到按鈕了！只剩最後一下`,
      f => `第 ${f.n} 次出手，成功碰到按鈕！`,
    ],
    miss: [
      f => `偏${f.side} ${f.cm} 公分！全世界一起往${f.other}指`,
      f => `太${f.side}邊了，差 ${f.cm} 公分`,
    ],
    aligned: [
      f => `修正成功，${f.who}對準了！`,
      () => '回來了！導播請把鏡頭拉近',
    ],
    wobble: [
      f => `左右晃了 ${f.times} 次，評審給出高分`,
      f => `${f.who}來回擺動 ${f.times} 次，各國解讀不一`,
    ],
    dodge: [
      f => `按鈕第 ${f.times} 次躲開了！`,
      () => '按鈕閃開了！這不是當事人的錯',
    ],
    slip: [
      f => `${f.who}滑掉了，這是第 ${f.times} 次`,
      f => `慢動作顯示：${f.who}真的滑掉了`,
    ],
    caught: [
      f => `被抓到了！按鈕睜開眼睛，${f.who}還在半空中`,
      f => `第 ${f.times} 次吵醒按鈕，全世界請保持安靜`,
    ],
    wrong: [
      f => `按錯了！那真的是${f.what}`,
      f => `當事人買了一瓶${f.what}。全世界沒有人要喝`,
    ],
    offbeat: [
      f => `${f.word}！全場的拍子亂了一下`,
      f => `沒跟上拍子：${f.word}`,
    ],
    offzero: [
      f => `${f.word}！${f.late ? '新年自己先過去了' : '還沒跨年，煙火先不要'}`,
      f => `點火時間${f.word}，各國時鐘表示遺憾`,
    ],
    passed: [
      f => `數到 0 了，${f.who}停在按鈕上，沒有按。全世界重新倒數`,
      f => `新年來過了，又走了。${f.who}還在按鈕上`,
    ],
    war: [
      () => '和平協議破局！雙方已經開始互丟東西',
      () => '最新消息：剛剛那張照片引發了戰爭',
    ],
    shy: [
      f => `${f.who}伸過去，按鈕就縮進去了。專家：它怕生`,
      f => `第 ${f.times} 次縮回去。全世界同時放輕呼吸`,
    ],
    peek: [
      f => `${f.who}停下來之後，按鈕自己探出頭了`,
      () => '它靠過來了！請各位不要出聲',
    ],
    scared: [
      f => `嚇到它了，這是第 ${f.times} 次。館方表示遺憾`,
      f => `按鈕已經在靠近，${f.who}卻突然動了`,
    ],
    push: [
      f => `壓下去 ${f.pct}% 了！大力士臉色變了`,
      f => `${f.pct}%！帳篷開始搖晃`,
    ],
    pushed: [
      f => `${f.who}被頂回來了，這是第 ${f.times} 次`,
      () => '力氣不夠！大力士趁機又秀了一次肌肉',
    ],
    fooled: [
      f => `${f.who}聽到「${f.what}」就按了。老師沒有說`,
      f => `第 ${f.times} 次被騙！全班笑成一團`,
    ],
    ignored: [
      f => `老師真的說了，${f.who}卻沒有動`,
      f => `錯過真正的口令，這是第 ${f.times} 次`,
    ],
    grab: [
      f => `爪子夾起${f.what}，${f.what}又掉了回去`,
      f => `第 ${f.times} 次落空，這次是${f.what}。按鈕看起來有點吃醋`,
    ],
    empty: [
      f => `${f.where}的杯子是空的。老闆露出微笑`,
      f => `第 ${f.times} 次猜錯。${f.where}那個杯子表示它已經說過了`,
    ],
    peekout: [
      () => '按鈕自己掀開杯子偷看，專家：它比我們還急',
      f => `按鈕第 ${f.times} 次偷看外面，確認${f.who}還在不在`,
    ],
    wrongway: [
      f => `${f.who}往${f.side}邊走遠了。提醒您：這是鏡子`,
      f => `第 ${f.times} 次走反。鏡子表示不是它的錯`,
    ],
    gate: [
      f => f.left ? `穿過去了！還剩 ${f.left} 道鐵條` : '三道全部通過！終點就在前面',
      f => f.left ? `${f.who}通過缺口，主持人笑容消失了` : '前面沒有鐵條了，全世界開始倒數',
    ],
    zapped: [
      f => `滋！${f.who}在第 ${f.gate} 道觸電了`,
      f => `第 ${f.times} 次觸電。攝影棚聞到一點焦味`,
    ],
    hide: [
      f => `按鈕躲進洞裡了！${f.held === false ? '大家等它再出來' : f.who + '守在洞口'}`,
      f => `第 ${f.times} 次躲起來。全世界的貓都沒有眨眼`,
    ],
    pause: [
      f => `${f.who}半路停下來舔了舔自己`,
      f => `距離 ${f.cm} 公分，${f.who}決定先理毛`,
    ],
    idle: [
      f => `當事人已經 ${f.secs} 秒沒有任何動作`,
      f => `直播第 ${f.t} 秒：還是沒有人按`,
      f => `${f.secs} 秒了。主播已經把稿子唸完第二遍`,
    ],
    press: [
      f => `按下去了！！全世界等了 ${f.t} 秒`,
      f => `第 ${f.n} 次出手，按下去了！！`,
    ],
    over: [
      f => `等了 ${f.t} 秒，各國陸續關掉直播`,
    ],
  };

  /* ---------- 各地連線 ---------- */
  const PLACES = ['東京', '紐約', '巴黎', '台北', '開羅', '里約', '南極', '太空站', '海底', '你家隔壁', '按鈕的媽媽'].map(name => ({ name }));
  const REACT = {
    open: ['看得到嗎？', '我請假來看的', '開始了開始了'],
    start: ['動了！', '噓——', '不要說話'],
    release: ['啊～～～', '他放開了！', '我不敢看重播'],
    closer: ['有近一點！', '下次一定可以', '啊～～～'],
    farther: ['怎麼更遠了？', '倒退了啦', '啊～～～'],
    tap: ['就這樣？', '是要按住啦', '剛剛那是什麼'],
    tired: ['都碰到了欸！！', '為什麼不按！', '啊～～～'],
    dither: ['按啊！！', '我不能呼吸了', '就一下！'],
    ready: ['碰到了！！', '按！', '全體起立'],
    miss: ['另一邊！', '歪了歪了', '我用指的好了'],
    aligned: ['對！就是那裡', '不要動！', '穩住'],
    wobble: ['我頭暈', '在跳舞嗎', '選一邊好嗎'],
    dodge: ['它會動！？', '抓住它！', '作弊啦'],
    slip: ['啊～～～', '換個工具啦', '好滑'],
    caught: ['噓——！', '它醒了！', '裝沒事！'],
    wrong: ['不是那顆！', '我想喝', '它在偷笑'],
    offbeat: ['聽拍子！', '我阿嬤都比較準', '啊～～～'],
    offzero: ['是數到 0！', '我鏡頭都沒開', '啊～～～'],
    passed: ['點啊！！', '又要重數？', '我的葡萄都吃完了'],
    war: ['誰請他來拍的！', '我就知道', '三百年白等了'],
    shy: ['你嚇到它了', '慢一點啦', '它好小'],
    peek: ['出來了出來了', '不要動！！', '好可愛'],
    scared: ['啊～～～', '你動了對不對', '它躲起來了'],
    push: ['壓下去！！', '不要停！', '它在流汗'],
    pushed: ['啊～～～', '要不要換人', '再點快一點'],
    fooled: ['老師沒有說！', '我也差點按了', '哈哈哈哈'],
    ignored: ['剛剛那句是真的！', '啊～～～', '他太緊張了'],
    grab: ['爪子太鬆了', '再換十塊！', '那隻也很可愛啦'],
    empty: ['空的！！', '十塊錢沒了', '我就說是旁邊'],
    peekout: ['我看到了！！', '它自己出來了', '太明顯了吧'],
    wrongway: ['反了反了', '另一邊！', '我頭好暈'],
    gate: ['過了過了！', '好穩', '不要抖'],
    zapped: ['滋～～～', '頭髮站起來了', '主持人笑死'],
    hide: ['守住！', '它會再出來的', '它在偷看'],
    pause: ['現在嗎？', '好可愛（可是快按）', '等牠一下'],
    idle: ['唉～', '他睡著了嗎', '我先去煮麵', '畫面卡住了？'],
    press: ['啊啊啊啊！！', '我哭了', '歷史性的一刻'],
    over: ['散了散了', '下次再說', '唉～'],
  };

  /* ---------- 彈幕 ---------- */
  // 沒有事發生時的閒聊，照手的狀態分
  const CHAT = {
    idle: ['有人嗎', '按了嗎', '剛來，按了嗎', '還沒', '卡住了？', '我在上班', '老闆也在看', '排隊 +1', '等', '晚餐吃什麼', '？'],
    reaching: ['動了動了', '噓', '穩住', '不要放開', '慢慢來', '來了來了', '我手心在流汗'],
    ready: ['按！', '按按按', '就一下', '拜託', '全班都在看'],
    press: ['終於！！', '截圖了', '媽我在電視上', '我等到了', '全辦公室在尖叫', '按了按了按了', '+1', '再按一次', '我錯過了嗎'],
  };
  // 某些事會有人把數字刷出來，數字一樣來自操作紀錄
  const ECHO = {
    release: f => `${f.cm} 公分……`, closer: f => `${f.cm} 公分！`, farther: f => `${f.cm} 公分？？`,
    tired: f => `停了 ${f.secs} 秒欸`, idle: f => `${f.secs} 秒了`, miss: f => `往${f.other}！往${f.other}！`, press: f => `等了 ${f.t} 秒！！`,
  };

  /* ---------- 直播紀錄 ---------- */
  function create(info, rng) {
    return {
      info: Object.assign({ who: '手', place: '現場' }, info), rng: rng || Math.random,
      entries: [], n: 0, lastCm: null, count: {}, lastText: {},
    };
  }
  function choose(log, key, list) {
    let i = Math.floor(log.rng() * list.length);
    if (list.length > 1 && i === log.lastText[key]) i = (i + 1) % list.length;
    log.lastText[key] = i;
    return list[i];
  }
  // 記下一件事，回傳 { kind, facts, news, place, react }。t 是關卡經過的秒數。
  function report(log, kind, t, extra) {
    const f = Object.assign({ t: r1(t) }, log.info, extra);
    if (kind === 'start') log.n++;
    f.n = Math.max(1, log.n);
    f.times = f.times || (log.count[kind] || 0) + 1;
    let voice = kind;
    if (kind === 'release') {
      f.prev = log.lastCm;
      if (log.lastCm !== null) {
        f.diff = r1(Math.abs(log.lastCm - f.cm));
        if (f.diff >= .5) voice = f.cm < log.lastCm ? 'closer' : 'farther';
      }
      log.lastCm = f.cm;
    }
    if (kind === 'miss') f.other = f.side === '左' ? '右' : '左';
    log.count[kind] = (log.count[kind] || 0) + 1;
    log.entries.push({ kind, t: f.t, facts: f });
    const place = choose(log, 'place', PLACES);
    return { kind, voice, facts: f, news: choose(log, 'n:' + voice, NEWS[voice])(f), place, react: choose(log, 'r:' + voice, REACT[voice]) };
  }

  // 一則彈幕。key 是手的狀態或 report 的 voice；own 是關卡自己的句子（例如「等他們握手！」）
  function chat(log, key, facts, own) {
    let list = own || CHAT[key] || REACT[key];
    if (facts && REACT[key]) list = REACT[key].concat(CHAT[key] || [], ECHO[key] ? ECHO[key](facts) : []);
    return choose(log, 'c:' + key, list);
  }

  /* ---------- 賽後回顧 ---------- */
  function stats(log) {
    const of = k => log.entries.filter(e => e.kind === k);
    const cms = of('release').map(e => e.facts.cm);
    const idles = of('idle').map(e => e.facts.secs).concat(of('start').map(e => e.facts.idle || 0));
    return {
      attempts: log.n, releases: cms.length, closest: cms.length ? Math.min(...cms) : null,
      tired: of('tired').length, misses: of('miss').length, slips: of('slip').length,
      offbeats: of('offbeat').length, offzeros: of('offzero').length, passed: of('passed').length, scared: of('scared').length, pushed: of('pushed').length, fooled: of('fooled').length, zaps: of('zapped').length, ignored: of('ignored').length, wrongways: of('wrongway').length, empties: of('empty').length, grabs: of('grab').length, caught: of('caught').length, wrong: of('wrong').length,
      longestIdle: idles.length ? Math.max(...idles) : 0,
    };
  }
  // 頭條：由上往下，第一個符合的上報。hint 是剪報簿裡還沒收集到時的提示
  const HEADLINES = [
    { key: 'none', over: true, hint: '從頭到尾都不伸手', when: s => !s.attempts, text: () => '全球直播落幕：從頭到尾沒有人伸手' },
    { key: 'almost', over: true, hint: '差一點點，然後大家都走了', when: s => s.closest !== null, text: s => `最接近的一次只差 ${s.closest} 公分，直播黯然收場` },
    { key: 'gaveup', over: true, hint: '試了又試，耐心還是用完', when: () => true, text: s => `出手 ${s.attempts} 次，按鈕還在原地` },
    { key: 'tired', hint: '明明碰到了卻不按', when: s => s.tired, text: s => s.attempts > 1 ? `明明早就碰到了，拖到第 ${s.attempts} 次出手才按` : '明明早就碰到了，拖了好久才肯按' },
    { key: 'wrong', hint: '買一瓶沒有人要喝的飲料', when: s => s.wrong, text: s => `買了 ${s.wrong} 瓶飲料之後，終於找到按鈕` },
    { key: 'caught', hint: '在公車上吵醒誰', when: s => s.caught, text: s => `吵醒它 ${s.caught} 次，還是按到了` },
    { key: 'scared', hint: '在博物館太心急', when: s => s.scared, text: s => `嚇到它 ${s.scared} 次，它還是願意靠過來` },
    { key: 'pushed', hint: '比力氣輸過一次再贏回來', when: s => s.pushed, text: s => `被頂回來 ${s.pushed} 次，最後還是壓倒了大力士` },
    { key: 'fooled', hint: '沒聽清楚是誰說的就按', when: s => s.fooled, text: s => `被騙 ${s.fooled} 次之後，終於聽懂老師說的話` },
    { key: 'ignored', hint: '老師都說了還不按', when: s => s.ignored, text: s => `老師說了 ${s.ignored + 1} 次，這隻手才肯按` },
    { key: 'grab', hint: '在娃娃機夾到別的', when: s => s.grabs, text: s => `夾錯 ${s.grabs} 次之後，終於把按鈕帶回家` },
    { key: 'empty', hint: '在夜市猜錯杯子', when: s => s.empties, text: s => `翻開 ${s.empties} 個空杯子，終於找到按鈕` },
    { key: 'wrongway', hint: '在鏡子裡走反', when: s => s.wrongways, text: s => `在鏡子裡走反 ${s.wrongways} 次，最後遇見了按鈕` },
    { key: 'zapped', hint: '在攝影棚觸電', when: s => s.zaps, text: s => `觸電 ${s.zaps} 次，頭髮和獎金都有了` },
    { key: 'cruel', hint: '在非常近的地方放開', when: s => s.closest !== null && s.closest <= 6, text: s => `曾在 ${s.closest} 公分前放開，全世界至今無法釋懷` },
    { key: 'released', hint: '伸到一半放開，再重來', when: s => s.releases, text: s => `放開 ${s.releases} 次之後，終於按下去了` },
    { key: 'idle', hint: '先發呆一陣子再按', when: s => s.longestIdle >= 5, text: s => `發呆 ${s.longestIdle} 秒，然後改變了世界` },
    { key: 'offbeat', hint: '在演唱會上掉拍', when: s => s.offbeats, text: s => `掉拍 ${s.offbeats} 次，全世界還是跟著他拍` },
    { key: 'offzero', hint: '太早或太晚跨年', when: s => s.offzeros, text: s => `時間沒抓準 ${s.offzeros} 次，新年還是來了` },
    { key: 'passed', hint: '看著新年過去，沒有按', when: s => s.passed, text: s => `錯過 ${s.passed} 次新年，總算趕上一次` },
    { key: 'slip', hint: '把滷蛋夾到滑掉', when: s => s.slips, text: s => `滑掉 ${s.slips} 次，還是按到了` },
    { key: 'miss', hint: '先歪一次，再對準', when: s => s.misses, text: s => `歪了 ${s.misses} 次，最後還是找到了按鈕` },
    { key: 'once', hint: '一次就按到', when: s => s.attempts <= 1, text: () => '一次就按下去，主播來不及喝水' },
    { key: 'many', hint: '分好幾次慢慢伸過去', when: () => true, text: s => `出手 ${s.attempts} 次，按下去了` },
    // 關卡自己的頭條：由 onPress 回傳 clip 與 headline
    { key: 'photo-selfie', own: true, hint: '拍下歷史性的一刻（鏡頭朝哪邊？）' },
    { key: 'photo-cap', own: true, hint: '拍下歷史性的一刻（鏡頭有打開嗎？）' },
    { key: 'finale-heard', own: true, hint: '最後一關，聽它把話說完' },
    { key: 'finale-early', own: true, hint: '最後一關，不讓它說完' },
  ];
  function headlineOf(log, cleared) {
    const s = stats(log), h = HEADLINES.find(o => !o.own && !!o.over === !cleared && o.when(s));
    return { key: h.key, text: h.text(s) };
  }
  const headline = (log, cleared) => headlineOf(log, cleared).text;
  const RECAP = {
    release: f => `放開了，只差 ${f.cm} 公分`,
    tired: f => `碰到按鈕 ${f.secs} 秒，卻沒有按`,
    slip: f => `${f.who}滑掉了`,
    caught: () => '吵醒了按鈕',
    wrong: f => `按成${f.what}`,
    miss: f => `偏${f.side} ${f.cm} 公分`,
    idle: f => `已經 ${f.secs} 秒沒有動作`,
    tap: () => '只輕輕點了一下',
    dodge: () => '按鈕自己躲開了',
    offbeat: f => `沒跟上拍子：${f.word}`,
    offzero: f => `點火${f.word}`,
    passed: () => '數到 0 了，沒有按',
    hide: () => '按鈕躲進洞裡',
    gate: f => f.left ? `穿過鐵條，還剩 ${f.left} 道` : '三道鐵條全部通過',
    zapped: f => `在第 ${f.gate} 道觸電`,
    fooled: f => `被「${f.what}」騙了`,
    ignored: () => '老師說了，卻沒有按',
    grab: f => `夾到${f.what}，又掉了`,
    empty: f => `${f.where}的杯子是空的`,
    peekout: () => '按鈕掀開杯子偷看',
    wrongway: () => '在鏡子裡走反了',
    shy: () => '按鈕縮了回去',
    peek: () => '按鈕自己靠過來',
    scared: () => '又嚇到它了',
    pushed: f => `${f.who}被頂回來`,
    push: f => `壓下去 ${f.pct}%`,
    press: () => '按下去了！',
    over: () => '全世界關掉直播',
  };
  const WEIGHT = { press: 9, over: 9, tired: 6, release: 5, caught: 5, wrong: 5, slip: 4, miss: 3, dodge: 3, hide: 3, gate: 1, zapped: 5, fooled: 5, ignored: 5, wrongway: 4, grab: 5, empty: 5, peekout: 3, shy: 2, peek: 4, scared: 5, pushed: 5, push: 3, offbeat: 4, offzero: 5, passed: 4, idle: 2, tap: 1 };
  // 挑最值得回顧的幾件事，再照時間排回去
  function recap(log, max) {
    return log.entries
      .map((e, i) => ({ e, i }))
      .filter(o => RECAP[o.e.kind])
      .sort((a, b) => WEIGHT[b.e.kind] - WEIGHT[a.e.kind] || b.i - a.i)
      .slice(0, max || 4)
      .sort((a, b) => a.i - b.i)
      .map(o => ({ t: o.e.t, kind: o.e.kind, text: RECAP[o.e.kind](o.e.facts) }));
  }

  // 觀看人數（億）：跟著耐心走，碰到按鈕時全部的人都回來看
  function viewers(patience, state) {
    if (state === 'ready' || state === 'pressed') return 82;
    return Math.max(0, r1(30 + .5 * Math.max(0, patience)));
  }

  return { NEWS, REACT, PLACES, gapCm, sideCm, create, report, chat, stats, HEADLINES, headline, headlineOf, recap, viewers };
});
