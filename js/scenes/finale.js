// 最後一關：沒有機關，全世界也安靜下來。換它有話要說，聽完才按得到第三顆星。
// 它會提起玩家真的做過的事：從剪報簿挑兩件（MEMO 的編號是 commentary.js 的 HEADLINES）。
(function () {
const MEMO = {
  idle: '有一次你發呆了很久。我以為你在想我。',
  cruel: '有一次你停在離我很近的地方，然後放開了。',
  tired: '有一次你碰到了我，卻一直沒有按。你的手很溫暖。',
  none: '有一次你什麼都沒做。那次我們對看了很久。',
  released: '你放開過好幾次。每一次我都以為是最後一次。',
  once: '有一次你一下子就按到我了。我還沒準備好。',
  wrong: '你買過別的飲料。我沒有生氣。',
  caught: '在公車上，我其實沒有睡著。',
  scared: '在博物館你嚇到我了。可是你有等我。',
  pushed: '在馬戲團比力氣那次，最後我有偷偷讓你。',
  fooled: '在教室裡我騙過你。你每一次都相信我。',
  ignored: '在教室裡我說「按」，你沒有動。我以為你不想理我。',
  grab: '在娃娃機裡，我有偷偷跳過去一點。你有發現嗎？',
  empty: '在夜市我躲在杯子裡。其實我一直希望你猜對。',
  wrongway: '在鏡子裡，你往反方向找我找了好久。',
  zapped: '在攝影棚電到你，對不起。我笑得太大聲了。',
  slip: '那顆滷蛋是我。你夾了好多次都沒有放棄。',
  passed: '有一年新年過去了，只有你跟我沒有動。',
  offbeat: '演唱會那天你沒跟上拍子。我覺得那樣比較好聽。',
  'photo-selfie': '那張照片拍到的全是你的臉。我留了一張。',
  'photo-cap': '那張照片一片黑。可是我知道你在那裡。',
};
PIN.register({
  id: 'finale',
  music: { bpm: 52, root: 220, lead: [0, null, 7, null, 12, null, null, null, -4, null, 3, null, 8, null, null, null, -5, null, 2, null, 7, null, null, null, null, null, null, null, null, null, null, null] },
  title: '只剩它',
  subtitle: '它不躲了。',
  cue: c => c.data.i < c.data.story.length ? 'wait' : '',   // 想提早按還是可以
  hint: '它有話想說，聽完再按',
  tip: '不用急，這一關耐心不會因為等待下降',
  live: { who: '手', place: '一片空白' },
  at: 50,          // 場景錨點與按鈕中心的高度（%）
  eye: [4, -5, 34],
  buttonArt: A => (A.dome()),
  props(A) {
    const C = A.C;
    return A.back(A.box(-1000, -1000, 2000, 2000, C.paper) + [900, 640, 420, 250].map((r, i) => `<circle r="${r}" fill="${i % 2 ? C.paper : '#fbeccb'}"/>`).join('') + A.oval(0, 78, 150, 24, C.sand) + '<ellipse cx="0" cy="78" rx="150" ry="24" fill="url(#dk)" opacity=".5"/>') + '<div class="fn-say"></div>';
  },
  quiet: true,
  holdTime: 3.2,
  readyLimit: 40,   // 話要說二十幾秒，手可以先停在上面聽
  patience: { drain: 0 },
  bonus: { label: '聽它把話說完', check: c => c.data.i >= c.data.story.length },
  lines: { sad: ['…', '沒關係'], tired: ['…'], cheer: ['……', '謝謝', '晚安', '回家吧'] },
  init(c) {
    const memo = c.L.shuffle(c.clips.filter(k => MEMO[k]), Math.random).slice(0, 2).map(k => MEMO[k]);
    c.data.story = ['你來了。', ...memo, '全世界都在等我被按下去。', '可是從來沒有人問我，我在等什麼。', '其實我也在等。',
      '等一個人，不是因為大家在催，才伸手。', '……好了，我說完了。', '你可以按了。'];
    c.data.i = 0; c.data.left = 1;
  },
  update(c, dt) {
    const d = c.data;
    c.off.s = 1 + Math.sin(c.t * 1.6) * .02;
    if (!c.playing || c.state === 'pressed' || d.i >= d.story.length) return;
    if ((d.left -= dt) <= 0) {
      const say = c.$('.fn-say');
      say.textContent = d.story[d.i++];
      say.classList.remove('on'); void say.offsetWidth; say.classList.add('on');
      d.left = 2.7;
    }
  },
  onPress(c) {
    c.$('.fn-say').textContent = '';
    const heard = c.data.i >= c.data.story.length;
    return { delay: 1800, clip: heard ? 'finale-heard' : 'finale-early', headline: heard ? '第一次有人先聽它說完，才伸手' : '全世界等到了，它還沒等到', html: heard
      ? `${window.Art.pic('heart')}<b>它閉上眼睛。全世界安靜了一秒，然後各自回家，做自己的事。</b><p>這是第一次，沒有人在等任何東西。</p>`
      : `${window.Art.pic('button')}<b>按下去了。它好像還有話沒說完。</b>` };
  },
  css: `
[data-scene=finale] #btnWrap{width:27.5vmin;height:20.75vmin;top:50%}
.fn-say{position:absolute;left:0;top:-23vmin;transform:translate(-50%,-50%);width:min(88vw,900px);text-align:center;color:#17323d;font-weight:900;font-size:clamp(20px,5vmin,40px);line-height:1.5}
.fn-say.on{animation:fnin .8s ease-out}
@keyframes fnin{0%{opacity:0}100%{opacity:1}}
`,
});
})();
