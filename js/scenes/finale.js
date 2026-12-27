// 最後一關：沒有機關，全世界也安靜下來。換它有話要說，聽完才按得到第三顆星。
// 它會提起玩家真的做過的事：從剪報簿挑兩件（MEMO 的編號是 commentary.js 的 HEADLINES）。
(function () {
const MEMO = {
  idle: '你上次發呆好久。我還以為你去上廁所。',
  cruel: '有一次你都快碰到了，結果放手。我有點氣。',
  tired: '有一次你手放在我頭上，一直不按。很重。',
  none: '有一次你什麼都沒做，我們就在那邊互看。',
  released: '你放手放好幾次了，我有在數。',
  once: '有一次你一下就按到了，我眼睛還沒閉。',
  wrong: '你那次買了別的飲料。我有看到。',
  caught: '公車那次，我是裝睡的。',
  scared: '博物館那次你嚇到我了。後來有好一點。',
  pushed: '比力氣那次我有讓你。真的。',
  fooled: '當老師那次我騙你，你怎麼每次都信。',
  ignored: '當老師那次我都喊「按」了，你還不動。',
  grab: '娃娃機那次，我有往你那邊跳，你有看到嗎？',
  empty: '夜市那次我在杯子裡一直敲，你都沒聽到。',
  wrongway: '鏡子那次你一直往反邊跑，我笑到不行。',
  zapped: '電到你那次對不起，不過你頭髮很好笑。',
  slip: '那顆滷蛋是我。你夾得我好痛。',
  passed: '跨年那次都喊到零了，你在發什麼呆。',
  offbeat: '演唱會那天你拍子好爛。',
  'photo-selfie': '那張大臉照我有洗出來，貼在冰箱上。',
  'photo-cap': '那張照片整張黑的，我還是洗出來了。',
};
PIN.register({
  id: 'finale',
  music: { bpm: 52, root: 220, lead: [0, null, 7, null, 12, null, null, null, -4, null, 3, null, 8, null, null, null, -5, null, 2, null, 7, null, null, null, null, null, null, null, null, null, null, null] },
  title: '只剩它',
  subtitle: '這次它沒有躲。',
  steps: [['look', '聽它說完'], ['hold', '按住不放'], ['tap', '放開再點']],
  step: c => c.data.i < c.data.story.length ? 0 : 1,
  creep: true, retractTime: 5,   // 聽到一半放手沒關係，手慢慢縮回去
  onSkip(c) { if (c.data.i < c.data.story.length) c.data.left = Math.min(c.data.left, .1); },   // 點一下聽下一句
  follow: c => c.data.i < c.data.story.length,   // 還在說：手指按著也沒關係
  cue: c => c.data.i < c.data.story.length ? c.holding ? 'hold' : 'wait' : c.holding && c.state === 'ready' ? 'up' : '',   // 想提早按還是可以
  during: c => c.data.i < c.data.story.length ? c.holding ? '手可以先伸過去，聽它說完' : '聽它說完。點一下，聽下一句' : c.holding ? '' : '它說完了。按住，把手伸過去',
  hint: '它有話想說。點一下，聽下一句',
  tip: '不用急，這一關不會扣耐心。嫌它講太慢就點一下',
  live: { who: '手', place: '一片空白' },
  at: 50,          // 場景錨點與按鈕中心的高度（%）
  eye: [4, -5, 34],
  buttonArt: A => (A.dome()),
  props(A) {
    const C = A.C;
    return A.back(A.box(-1000, -1000, 2000, 2000, C.sand) + [900, 640, 420, 250].map((r, i) => `<circle r="${r}" fill="${i % 2 ? C.sand : C.cream}"/>`).join('') + A.oval(0, 78, 150, 24, C.wood) + '<ellipse cx="0" cy="78" rx="150" ry="24" fill="url(#dk)" opacity=".5"/>') + '<div class="fn-say"></div>';
  },
  quiet: true,
  holdTime: 3.2,
  readyLimit: 40,   // 話要說二十幾秒，手可以先停在上面聽
  patience: { drain: 0 },
  bonus: { label: '聽它把話說完', check: c => c.data.i >= c.data.story.length },
  lines: { sad: ['…', '沒關係'], tired: ['…'], cheer: ['……', '謝謝', '晚安', '回家吧'] },
  init(c) {
    const memo = c.L.shuffle(c.clips.filter(k => MEMO[k]), Math.random).slice(0, 2).map(k => MEMO[k]);
    c.data.story = ['你來了。', ...memo, '全世界都在等我被按下去。', '可是我每次都不知道會被誰按。', '前面那十九顆，都是我。',
      '換裝很累，尤其是滷蛋那次。', '好，講完了。', '按吧，小力一點。'];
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
  endings: [
    ['heart', '它閉上眼睛睡著了。大家小聲地把椅子收一收。', '最後一關，聽它把話說完', () => true],
    ['button', '按下去了。它話講到一半，嘴巴還開著。', '最後一關，不讓它說完', () => true],
  ],
  onPress(c) {
    c.$('.fn-say').textContent = '';
    const heard = c.data.i >= c.data.story.length;
    c.ending(heard ? 0 : 1);
    return { delay: 1800, clip: heard ? 'finale-heard' : 'finale-early', headline: heard ? '他先聽它把話講完，才按下去' : '它話都還沒講完，他就按了', html: heard
      ? `${window.Art.pic('heart')}<b>它閉上眼睛睡著了。大家小聲地把椅子收一收。</b><p>回家記得關燈。</p>`
      : `${window.Art.pic('button')}<b>按下去了。它話講到一半，嘴巴還開著。</b>` };
  },
  css: `
[data-scene=finale] #btnWrap{width:27.5vmin;height:20.75vmin;top:50%}
.fn-say{position:absolute;right:20vmin;top:-14vmin;transform:translateY(-50%);width:min(34vw,56vmin);text-align:right;z-index:2;color:#17323d;font-weight:900;font-size:clamp(20px,5vmin,40px);line-height:1.5}
@media (max-aspect-ratio:3/4){.fn-say{right:auto;left:0;top:22vmin;transform:translate(-50%,-50%);width:88vw;text-align:center}}
.fn-say.on{animation:fnin .8s ease-out}
@keyframes fnin{0%{opacity:0}100%{opacity:1}}
`,
});
})();
