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
      f => `${f.word}！還沒跨年，煙火先不要`,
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
    hide: [
      f => `按鈕躲進洞裡了！${f.who}守在洞口`,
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
  const PLACES = [
    { name: '東京', face: '🧑‍💼' }, { name: '紐約', face: '👮' }, { name: '巴黎', face: '🧑‍🎨' },
    { name: '台北', face: '🧋' }, { name: '開羅', face: '🐪' }, { name: '里約', face: '💃' },
    { name: '南極', face: '🐧' }, { name: '太空站', face: '🧑‍🚀' }, { name: '海底', face: '🐙' },
    { name: '你家隔壁', face: '👵' }, { name: '按鈕的媽媽', face: '🔘' },
  ];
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
    hide: ['守住！', '不要放開！', '它在偷看'],
    pause: ['現在嗎？', '好可愛（可是快按）', '等牠一下'],
    idle: ['唉～', '他睡著了嗎', '我先去煮麵', '畫面卡住了？'],
    press: ['啊啊啊啊！！', '我哭了', '歷史性的一刻'],
    over: ['散了散了', '下次再說', '唉～'],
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
    return { kind, facts: f, news: choose(log, 'n:' + voice, NEWS[voice])(f), place, react: choose(log, 'r:' + voice, REACT[voice]) };
  }

  /* ---------- 賽後回顧 ---------- */
  function stats(log) {
    const of = k => log.entries.filter(e => e.kind === k);
    const cms = of('release').map(e => e.facts.cm);
    const idles = of('idle').map(e => e.facts.secs).concat(of('start').map(e => e.facts.idle || 0));
    return {
      attempts: log.n, releases: cms.length, closest: cms.length ? Math.min(...cms) : null,
      tired: of('tired').length, misses: of('miss').length, slips: of('slip').length,
      offbeats: of('offbeat').length, offzeros: of('offzero').length, passed: of('passed').length, caught: of('caught').length, wrong: of('wrong').length,
      longestIdle: idles.length ? Math.max(...idles) : 0,
    };
  }
  function headline(log, cleared) {
    const s = stats(log);
    if (!cleared) {
      if (!s.attempts) return '全球直播落幕：從頭到尾沒有人伸手';
      if (s.closest !== null) return `最接近的一次只差 ${s.closest} 公分，直播黯然收場`;
      return `出手 ${s.attempts} 次，按鈕還在原地`;
    }
    if (s.tired) return `明明早就碰到了，拖到第 ${s.attempts} 次出手才按`;
    if (s.wrong) return `買了 ${s.wrong} 瓶飲料之後，終於找到按鈕`;
    if (s.caught) return `吵醒它 ${s.caught} 次，還是按到了`;
    if (s.closest !== null && s.closest <= 6) return `曾在 ${s.closest} 公分前放開，全世界至今無法釋懷`;
    if (s.releases) return `放開 ${s.releases} 次之後，終於按下去了`;
    if (s.longestIdle >= 5) return `發呆 ${s.longestIdle} 秒，然後改變了世界`;
    if (s.offbeats) return `掉拍 ${s.offbeats} 次，全世界還是跟著他拍`;
    if (s.offzeros) return `時間沒抓準 ${s.offzeros} 次，新年還是來了`;
    if (s.passed) return `錯過 ${s.passed} 次新年，總算趕上一次`;
    if (s.slips) return `滑掉 ${s.slips} 次，還是按到了`;
    if (s.misses) return `歪了 ${s.misses} 次，最後還是找到了按鈕`;
    if (s.attempts <= 1) return '一次就按下去，主播來不及喝水';
    return `出手 ${s.attempts} 次，按下去了`;
  }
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
    press: () => '按下去了！',
    over: () => '全世界關掉直播',
  };
  const WEIGHT = { press: 9, over: 9, tired: 6, release: 5, caught: 5, wrong: 5, slip: 4, miss: 3, dodge: 3, hide: 3, offbeat: 4, offzero: 5, passed: 4, idle: 2, tap: 1 };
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

  return { NEWS, REACT, PLACES, gapCm, sideCm, create, report, stats, headline, recap, viewers };
});
