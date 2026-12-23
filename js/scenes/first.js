// 第一關：就一顆按鈕，按下去就好。沒有機關，只教「長按、放開、點一下」。
PIN.register({
  id: 'first',
  music: { bpm: 66, root: 220, bass: [0, null, null, null, null, null, null, null, -4, null, null, null, null, null, null, null], lead: [null, null, 7, null, null, null, 12, null, null, null, 8, null, null, 3, null, null] },
  title: '一顆按鈕',
  subtitle: '按下去就好。真的。',
  tip: '左上角是全世界的耐心。發呆或失手都會下降，用完就失敗',
  live: { who: '手', place: '一間什麼都沒有的房間' },
  at: 46,          // 場景錨點與按鈕中心的高度（%）
  eye: [4, -5, 34],
  buttonArt: A => (A.dome()),
  props(A) {
    return A.rays() + A.sun() + '<div class="fs-floor"></div>' + A.stand() + A.drape('l') + A.drape('r');
  },
  readyLimit: 6,
  bonus: { label: '10 秒內按下', check: c => c.t < 10 },
  onPress(c) {
    c.sfx.click();
    return { html: `${window.Art.pressed()}<b>喀。</b><p>${c.pick([
      '什麼事都沒有發生。全世界還是哭了。',
      '就這樣。大家等了這麼久，就是在等這一聲。',
    ])}<br>然後，遠方又亮起了另一顆按鈕。</p>` };
  },
  css: `
[data-scene=first] #btnWrap{width:27.5vmin;height:20.75vmin;top:46%}
.fs-floor{position:absolute;left:-150vmax;width:300vmax;top:calc(54vh - 24vh);height:100vh;background:#1f4e5f;border-top:1.4vmin solid #e8462f}
`,
});
