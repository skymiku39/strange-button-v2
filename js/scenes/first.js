// 第一關：就一顆按鈕，按下去就好。沒有機關，只教「長按、放開、點一下」。
PIN.register({
  id: 'first',
  noHard: true,   // 只教操作，沒有加難版
  music: { bpm: 66, root: 220, bass: [0, null, null, null, null, null, null, null, -4, null, null, null, null, null, null, null], lead: [null, null, 7, null, null, null, 12, null, null, null, 8, null, null, 3, null, null] },
  title: '一顆按鈕',
  subtitle: '按下去就好。',
  tip: '左上角是全世界的耐心。發呆或失手都會下降，用完就失敗',
  live: { who: '手', place: '一間什麼都沒有的房間', open: '全世界的電視都切到這裡：一顆按鈕，沒有說明',
    news: { idle: ['{s} 秒了，房間裡就一顆按鈕，他在看哪裡', '{s} 秒，工作人員把箭頭貼紙拿出來了'], release: ['差 {c} 公分，第一次難免', '手停在 {c} 公分，椅子都還沒坐熱'] }, once: ['一次就按到，便當都還沒發完', '開播不到一分鐘，收工'] },
  at: 46,          // 場景錨點與按鈕中心的高度（%）
  eye: [4, -5, 34],
  buttonArt: A => (A.dome()),
  props(A) {
    return A.rays() + A.sun() + '<div class="fs-floor"></div>' + A.stand() + A.drape('l') + A.drape('r');
  },
  readyLimit: 6,
  bonus: { label: '10 秒內按下', check: c => c.t < 10 },
  lines: {
    early: ['我椅子都坐暖了', '再下來一點就好啦'],
    angry: ['我從早上排到現在', '他是不是跑掉了'],
  },
  endings: [
    ['question', '喀。什麼事都沒發生。後面有人哭了，問他哭什麼，他說不知道。'],
    ['button', '喀。就這樣？對，就這樣。椅子可以收了。'],
    ['sleep', '喀。睡著的人被吵醒，問說輪到幾號了。', '讓全世界等超過 20 秒再按', c => c.t > 20],
  ],
  onPress(c) {
    c.sfx.click();
    return { html: c.ending().html + '<p>欸，等一下，那邊好像還有一顆。</p>' };
  },
  css: `
[data-scene=first] #btnWrap{width:27.5vmin;height:20.75vmin;top:46%}
.fs-floor{position:absolute;left:-150vmax;width:300vmax;top:calc(54vh - 24vh);height:100vh;background:#1f4e5f;border-top:1.4vmin solid #e8462f}
`,
});
