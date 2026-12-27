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
      f => `記者現在在${f.place}，按鈕還沒有人按`,
      f => `插播：畫面轉到${f.place}，請先不要轉台`,
      f => `記者擠進${f.place}了，鞋子掉一隻`,
      f => `${f.place}，現場的人說從昨天就在等`,
    ],
    start: [
      f => f.n === 1 ? `${f.who}動了！第一次出手` : `第 ${f.n} 次出手！${f.who}又伸過去了`,
      f => f.idle >= 3 ? `想了 ${f.idle} 秒之後，${f.who}終於動了` : `${f.who}下去了，下去了，攝影大哥跟上`,
    ],
    release: [
      f => `${f.who}在距離按鈕 ${f.cm} 公分處放開了`,
      f => `只差 ${f.cm} 公分！啊你是在放什麼手`,
      f => `熱搜第一名：「${f.cm} 公分」。第二名：「他在幹嘛」`,
      f => `${f.who}收回去了，差 ${f.cm} 公分。旁邊阿姨罵了一聲`,
      f => `剛剛拿尺量過了，差 ${f.cm} 公分`,
      f => `差 ${f.cm} 公分！導播在副控室摔耳機`,
      f => `差 ${f.cm} 公分放開。我們打去問，他沒接`,
      f => `剩 ${f.cm} 公分，香檳都開了，先塞回去`,
      f => `${f.cm} 公分是多遠？記者用便當盒比給你看`,
    ],
    closer: [
      f => `比上次近了 ${f.diff} 公分，但還是放開了`,
      f => `有進步：這次剩 ${f.cm} 公分，上次剩 ${f.prev} 公分`,
    ],
    farther: [
      f => `比上次還遠了 ${f.diff} 公分，越按越回去`,
      f => `退步了：上次剩 ${f.prev} 公分，這次剩 ${f.cm} 公分`,
    ],
    tap: [
      f => `${f.who}只抖了一下，不算`,
      () => '點一下沒有用喔，要按住',
    ],
    tired: [
      f => `${f.who}停在按鈕上 ${f.secs} 秒，然後……縮回去了`,
      f => `已經碰到了！撐了 ${f.secs} 秒卻沒有按`,
    ],
    dither: [
      f => `${f.who}就停在按鈕上。為什麼不按？`,
      () => '碰到了碰到了！然後咧？',
    ],
    ready: [
      f => f.many ? `${f.who}碰到按鈕了！再來要${f.many}` : `${f.who}碰到按鈕了！只剩最後一下`,
      f => `第 ${f.n} 次出手，成功碰到按鈕！`,
    ],
    miss: [
      f => `偏${f.side} ${f.cm} 公分！全世界一起往${f.other}指`,
      f => `太${f.side}邊了，差 ${f.cm} 公分`,
    ],
    aligned: [
      f => `喬回來了，${f.who}有對到！`,
      () => '回來了！導播請把鏡頭拉近',
    ],
    wobble: [
      f => `左右晃了 ${f.times} 次，是在擦玻璃嗎`,
      f => `${f.who}晃來晃去第 ${f.times} 次，攝影師說他會暈`,
    ],
    dodge: [
      f => `按鈕第 ${f.times} 次躲開了！`,
      () => '按鈕閃開了！這次真的不能怪他',
    ],
    slip: [
      f => `${f.who}滑掉了，這是第 ${f.times} 次`,
      f => `我們看一下重播……對，${f.who}滑掉了`,
    ],
    caught: [
      f => `被抓到了！按鈕睜開眼睛，${f.who}還在半空中`,
      f => `第 ${f.times} 次吵醒它，旁邊的可以小聲一點嗎`,
    ],
    wrong: [
      f => `按錯了！那真的是${f.what}`,
      f => `掉出來一瓶${f.what}。有人要嗎？沒有？`,
    ],
    offbeat: [
      f => `${f.word}！鼓手回頭看了一眼`,
      f => `沒跟上拍子：${f.word}`,
    ],
    offzero: [
      f => `${f.word}！${f.late ? '都一月一號了大哥' : '還沒啦，煙火先放下'}`,
      f => `點火${f.word}，主持人尷尬乾笑中`,
    ],
    passed: [
      f => `數到 0 了，${f.who}停在按鈕上，沒有按。全世界重新倒數`,
      f => `零都喊完了，${f.who}還放在那邊`,
    ],
    blink: [
      () => '拍早了！照片裡只有桌子',
      f => `第 ${f.times} 次拍早，兩邊隨扈都在看你`,
      () => '手都還沒牽到，閃光燈先閃了',
    ],
    war: [
      () => '和平協議破局！有人先丟了鞋子',
      () => '快訊：因為剛剛那張照片，又打起來了',
    ],
    shy: [
      f => `${f.who}一伸過去它就縮。館員說它見誰都這樣`,
      f => `第 ${f.times} 次縮回去了，後面的不要擠`,
    ],
    peek: [
      f => `${f.who}停下來之後，按鈕自己探出頭了`,
      () => '它靠過來了！請各位不要出聲',
    ],
    scared: [
      f => `第 ${f.times} 次嚇到它，館員走過來了`,
      f => `按鈕已經在靠近，${f.who}卻突然動了`,
    ],
    push: [
      f => `壓下去 ${f.pct}% 了！它開始流汗`,
      f => `${f.pct}%！它嘴巴在抖，有在抖`,
    ],
    pushed: [
      f => `${f.who}被頂回來了，這是第 ${f.times} 次`,
      () => '輸了！它還跑去跟觀眾擊掌',
    ],
    fooled: [
      f => `${f.who}聽到「${f.what}」就按了。老師沒有說`,
      f => `第 ${f.times} 次被騙！班長笑到趴在桌上`,
    ],
    ignored: [
      f => `老師真的說了，${f.who}卻沒有動`,
      f => `就是剛剛那句啊！第 ${f.times} 次沒按到`,
    ],
    grab: [
      f => `爪子夾起${f.what}，${f.what}又掉了回去`,
      f => `第 ${f.times} 次夾錯，這次是${f.what}`,
    ],
    empty: [
      f => `${f.where}是空的。老闆：再來再來，十塊`,
      f => `第 ${f.times} 次猜錯，不是${f.where}。老闆越笑越大聲`,
    ],
    peekout: [
      () => '按鈕自己掀杯子偷看，老闆趕快蓋回去',
      f => `又偷看了，第 ${f.times} 次。它是不想贏嗎`,
    ],
    wrongway: [
      f => `${f.who}往${f.side}邊跑掉了。那是鏡子啦`,
      f => `第 ${f.times} 次走反，設計師剪刀都放下來了`,
    ],
    gate: [
      f => f.left ? `穿過去了！還剩 ${f.left} 道鐵條` : '三道全部通過！終點就在前面',
      f => f.left ? `${f.who}過了！主持人的臉有點難看` : '後面沒鐵條了，直接過去！',
    ],
    zapped: [
      f => `滋！${f.who}在第 ${f.gate} 道觸電了`,
      f => `第 ${f.times} 次觸電，工作人員拿毛巾上來了`,
    ],
    hide: [
      f => `按鈕躲進洞裡了！${f.held === false ? '大家等它再出來' : f.who + '守在洞口'}`,
      f => `第 ${f.times} 次躲起來。貓的屁股開始扭了`,
    ],
    pause: [
      f => `${f.who}半路停下來舔了舔自己`,
      f => `剩 ${f.cm} 公分，牠突然開始理毛`,
    ],
    idle: [
      f => `${f.secs} 秒了，人還在嗎`,
      f => `開播 ${f.t} 秒，沒有進度，先進一段廣告`,
      f => `${f.secs} 秒了，主播稿子唸完了，開始聊他家的狗`,
      f => `${f.secs} 秒，後面有人在問便當訂了沒`,
      f => `${f.place}沒有動靜，${f.secs} 秒了。棚內先聊`,
      f => `${f.secs} 秒了，已經有人去泡麵`,
      f => `${f.secs} 秒，導播問可不可以先下班`,
      f => `等了 ${f.secs} 秒，記者借了一張椅子`,
      f => `${f.secs} 秒了，樓下的滷味攤都推過來了`,
      f => `${f.secs} 秒，攝影機電池換了一顆`,
      f => `${f.secs} 秒，有人開始猜拳決定誰去催`,
    ],
    press: [
      f => `按下去了！！全世界等了 ${f.t} 秒`,
      f => `第 ${f.n} 次出手，按下去了！！`,
      f => `按了按了！${f.place}現在整個吵到聽不見`,
      f => `按了！${f.t} 秒！主播站起來了！`,
    ],
    over: [
      f => `等了 ${f.t} 秒，我們把畫面還給氣象`,
    ],
  };

  /* ---------- 各地連線 ---------- */
  const PLACES = ['東京', '紐約', '巴黎', '台北', '開羅', '里約', '南極', '太空站', '海底', '你家隔壁', '按鈕的媽媽'].map(name => ({ name }));
  const REACT = {
    open: ['看得到嗎？', '我請假來看的', '開始了開始了', '我媽叫我來看', '坐好了坐好了', '有沒有字幕', '我泡麵剛泡好', '這次是哪一顆'],
    start: ['動了！', '噓——', '不要說話', '來了來了', '快去叫我媽', '大家坐好'],
    release: ['啊～～～', '他放開了！', '厚——', '手滑喔', '我剛站起來欸', '不要嚇我', '差一點點而已'],
    closer: ['有近一點！', '下次一定可以', '啊～～～'],
    farther: ['怎麼更遠了？', '倒退了啦', '啊～～～'],
    tap: ['就這樣？', '是要按住啦', '剛剛那是什麼'],
    tired: ['都碰到了欸！！', '為什麼不按！', '啊～～～'],
    dither: ['按啊！！', '我不能呼吸了', '就一下！'],
    ready: ['碰到了！！', '按！', '不要手滑！'],
    miss: ['另一邊！', '歪了歪了', '我用指的好了'],
    aligned: ['對！就是那裡', '不要動！', '穩住'],
    wobble: ['我頭暈', '在跳舞嗎', '選一邊好嗎'],
    dodge: ['它會動！？', '抓住它！', '作弊啦'],
    slip: ['啊～～～', '換個工具啦', '好滑'],
    caught: ['噓——！', '它醒了！', '裝沒事！'],
    wrong: ['不是那顆！', '我想喝', '它在偷笑'],
    offbeat: ['聽拍子！', '我阿嬤都比較準', '啊～～～'],
    offzero: ['是數到 0！', '我手機才剛拿起來', '啊～～～'],
    passed: ['點啊！！', '又要重數？', '我的葡萄都吃完了'],
    blink: ['還沒握！', '重拍重拍', '底片很貴欸'],
    war: ['誰請他來拍的！', '我就知道', '我西裝白燙了'],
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
    idle: ['唉～', '他睡著了嗎', '我先去煮麵', '畫面卡住了？', '我去上個廁所', '換我來好不好', '他是不是在滑手機', '我阿嬤都比他快', '是不是要投錢', '我晾完衣服了還沒按', '有人去叫他嗎', '我便當都吃完了'],
    press: ['啊啊啊啊！！', '我哭了', '我截圖了'],
    over: ['散了散了', '下次再說', '唉～'],
  };

  /* ---------- 彈幕 ---------- */
  // 沒有事發生時的閒聊，照手的狀態分
  const CHAT = {
    idle: ['有人嗎', '按了嗎', '剛來，按了嗎', '還沒', '卡住了？', '我在上班', '老闆也在看', '排隊 +1', '等', '晚餐吃什麼', '？'],
    reaching: ['動了動了', '噓', '穩住', '不要放開', '慢慢來', '來了來了', '我手心在流汗'],
    ready: ['按！', '按按按', '就一下', '拜託', '拜託拜託'],
    press: ['終於！！', '截圖了', '媽我在電視上', '我等到了', '全辦公室在尖叫', '按了按了按了', '+1', '再按一次', '我錯過了嗎'],
  };
  // 某些事會有人把數字刷出來，數字一樣來自操作紀錄
  const ECHO = {
    release: f => `${f.cm} 公分……`, closer: f => `${f.cm} 公分！`, farther: f => `${f.cm} 公分？？`,
    tired: f => `停了 ${f.secs} 秒欸`, idle: f => `${f.secs} 秒了`, miss: f => `往${f.other}！往${f.other}！`, press: f => `等了 ${f.t} 秒！！`,
  };

  /* ---------- 直播紀錄 ---------- */
  function create(info, rng) {
    const i = Object.assign({ who: '手', place: '現場' }, info);
    if (Array.isArray(i.once)) i.once = i.once[Math.floor((rng || Math.random)() * i.once.length)];   // 一次就過關的頭條，每關自己寫
    return {
      info: i, rng: rng || Math.random,
      entries: [], n: 0, lastCm: null, count: {}, lastText: {}, said: {}, pool: {},
    };
  }
  const recent = {};
  function choose(log, key, list) {
    let i = Math.floor(log.rng() * list.length);
    const seen = log.rng === Math.random ? recent : log.lastText;   // 正式遊戲跨關記住，測試用自己的亂數時各算各的
    const used = seen[key] || (seen[key] = []);
    while (used.includes(list[i]) && list.length > 1) i = (i + 1) % list.length;
    used.push(list[i]);
    if (used.length >= Math.max(2, Math.ceil(list.length * .75))) used.shift();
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
    // 這一關自己寫的快訊優先（{s} 秒數、{c} 公分），講完才輪到共用的
    const own = (log.info.news || {})[voice];
    const mine = own && (log.said[voice] = (log.said[voice] || 0) + 1) <= own.length;
    if (mine) log.pool[voice] = log.pool[voice] || own.slice(Math.floor(log.rng() * own.length)).concat(own);
    const place = choose(log, 'place', PLACES);
    return { kind, voice, facts: f, news: kind === 'open' && log.info.open ? log.info.open : mine ? log.pool[voice][log.said[voice] - 1].replace('{s}', f.secs).replace('{c}', f.cm) : choose(log, 'n:' + voice, NEWS[voice])(f), place, react: choose(log, 'r:' + voice, REACT[voice]) };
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
    { key: 'none', over: true, hint: '從頭到尾都不伸手', when: s => !s.attempts, text: () => '收播了，他從頭到尾沒有伸手' },
    { key: 'almost', over: true, hint: '差一點點，然後大家都走了', when: s => s.closest !== null, text: s => `最近的一次剩 ${s.closest} 公分，然後大家就走了` },
    { key: 'gaveup', over: true, hint: '試了又試，耐心還是用完', when: () => true, text: s => `伸了 ${s.attempts} 次手，一次都沒按到` },
    { key: 'tired', hint: '明明碰到了卻不按', when: s => s.tired, text: s => s.attempts > 1 ? `早就碰到了，硬要拖到第 ${s.attempts} 次才按` : '早就碰到了，放在上面放到大家發火才按' },
    { key: 'wrong', hint: '買一瓶沒有人要喝的飲料', when: s => s.wrong, text: s => `多買了 ${s.wrong} 瓶沒人要喝的，才找到按鈕` },
    { key: 'caught', hint: '在公車上吵醒誰', when: s => s.caught, text: s => `吵醒它 ${s.caught} 次，還是按到了` },
    { key: 'scared', hint: '在博物館太心急', when: s => s.scared, text: s => `嚇到它 ${s.scared} 次，館員差點請他出去` },
    { key: 'pushed', hint: '比力氣輸過一次再贏回來', when: s => s.pushed, text: s => `被頂回來 ${s.pushed} 次，手痠死了，還是贏了` },
    { key: 'fooled', hint: '沒聽清楚是誰說的就按', when: s => s.fooled, text: s => `被騙 ${s.fooled} 次，全班都記得他名字了` },
    { key: 'ignored', hint: '老師都說了還不按', when: s => s.ignored, text: s => `老師講了 ${s.ignored + 1} 次他才按，沒睡飽吧` },
    { key: 'grab', hint: '在娃娃機夾到別的', when: s => s.grabs, text: s => `夾錯 ${s.grabs} 次，老闆都想直接送他了` },
    { key: 'empty', hint: '在夜市猜錯杯子', when: s => s.empties, text: s => `猜錯 ${s.empties} 次，老闆今天生意不錯` },
    { key: 'wrongway', hint: '在鏡子裡走反', when: s => s.wrongways, text: s => `走反 ${s.wrongways} 次，設計師等到去掃地` },
    { key: 'zapped', hint: '在攝影棚觸電', when: s => s.zaps, text: s => `觸電 ${s.zaps} 次，走到終點頭髮是豎的` },
    { key: 'cruel', hint: '在非常近的地方放開', when: s => s.closest !== null && s.closest <= 6, text: s => `剩 ${s.closest} 公分的時候，他把手放開了` },
    { key: 'released', hint: '伸到一半放開，再重來', when: s => s.releases, text: s => `中途放手 ${s.releases} 次，總算是按了` },
    { key: 'idle', hint: '先發呆一陣子再按', when: s => s.longestIdle >= 5, text: s => `先發呆 ${s.longestIdle} 秒，問他在想什麼，他說沒有` },
    { key: 'offbeat', hint: '在演唱會上掉拍', when: s => s.offbeats, text: s => `掉拍 ${s.offbeats} 次，隔壁的人先不跟他一起拍了` },
    { key: 'offzero', hint: '太早或太晚跨年', when: s => s.offzeros, text: s => `煙火點錯 ${s.offzeros} 次，主持人喉嚨喊啞了` },
    { key: 'passed', hint: '看著新年過去，沒有按', when: s => s.passed, text: s => `數到零忘了點，整場重數 ${s.passed} 次` },
    { key: 'slip', hint: '把滷蛋夾到滑掉', when: s => s.slips, text: s => `滷蛋掉了 ${s.slips} 次，撿起來繼續用` },
    { key: 'miss', hint: '先歪一次，再對準', when: s => s.misses, text: s => `歪了 ${s.misses} 次，沙發上的人都在喊另一邊` },
    { key: 'once', hint: '一次就按到', when: s => s.attempts <= 1, text: (s, i) => i && i.once || '一次就按到，便當都還沒發完' },
    { key: 'many', hint: '分好幾次慢慢伸過去', when: () => true, text: s => `伸了 ${s.attempts} 次手，按到了` },
    // 關卡自己的頭條：由 onPress 回傳 clip 與 headline
    { key: 'photo-selfie', own: true, hint: '拍下歷史性的一刻（鏡頭朝哪邊？）' },
    { key: 'photo-cap', own: true, hint: '拍下歷史性的一刻（鏡頭有打開嗎？）' },
    { key: 'finale-heard', own: true, hint: '最後一關，聽它把話說完' },
    { key: 'finale-early', own: true, hint: '最後一關，不讓它說完' },
  ];
  function headlineOf(log, cleared) {
    const s = stats(log), h = HEADLINES.find(o => !o.own && !!o.over === !cleared && o.when(s));
    return { key: h.key, text: h.text(s, log.info) };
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
    blink: () => '還沒握手就按了快門',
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
    over: () => '觀眾走光了',
  };
  const WEIGHT = { blink: 5, press: 9, over: 9, tired: 6, release: 5, caught: 5, wrong: 5, slip: 4, miss: 3, dodge: 3, hide: 3, gate: 1, zapped: 5, fooled: 5, ignored: 5, wrongway: 4, grab: 5, empty: 5, peekout: 3, shy: 2, peek: 4, scared: 5, pushed: 5, push: 3, offbeat: 4, offzero: 5, passed: 4, idle: 2, tap: 1 };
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
