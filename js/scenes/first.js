// 第一關：就一顆按鈕，按下去就好。沒有機關，只教「長按、放開、點一下」。
PIN.register({
  id: 'first',
  color: '#e23b32',
  music: { bpm: 66, root: 220, bass: [0, null, null, null, null, null, null, null, -4, null, null, null, null, null, null, null], lead: [null, null, 7, null, null, null, 12, null, null, null, 8, null, null, 3, null, null] },
  title: '一顆按鈕',
  subtitle: '按下去就好。真的。',
  live: { who: '手', place: '一間什麼都沒有的房間' },
  bg: 'radial-gradient(ellipse at 50% 40%,#5b6b8c 0%,#2f3a55 55%,#1d2438 100%)',
  props: '<div class="fs-room"></div><div class="fs-light"></div><div class="fs-stand"></div>',
  readyLimit: 6,
  bonus: { label: '10 秒內按下', check: c => c.t < 10 },
  onPress(c) {
    c.sfx.click();
    return { html: `<div class="big-emoji">🔴</div><b>喀。</b><p>${c.pick([
      '什麼事都沒有發生。全世界還是哭了。',
      '就這樣。大家等了這麼久，就是在等這一聲。',
    ])}<br>然後，遠方又亮起了另一顆按鈕。</p>` };
  },
  css: `
[data-scene=first] #btnWrap{width:24vmin;height:20vmin;top:46%}
[data-scene=first] #btn{background:radial-gradient(circle at 38% 28%,#ff9a8f,#e23b32 55%,#96150f);border-radius:50% 50% 14% 14% / 74% 74% 14% 14%;
  box-shadow:0 1.4vmin 0 #6a0d09,0 0 calc(2vmin + var(--glow)*9vmin) calc(var(--glow)*3vmin) rgba(255,110,90,.7)}
[data-scene=first] .eye{top:48%}
.fs-room{position:absolute;inset:0;background:linear-gradient(transparent 70%,#161b2b 70% 70.6%,#39435e 70.6%,#1a2034)}
.fs-light{position:absolute;left:50%;top:0;width:90vmin;height:calc(46% + 24vmin);transform:translateX(-50%);background:linear-gradient(rgba(255,250,220,.22),rgba(255,250,220,.05));clip-path:polygon(42% 0,58% 0,100% 100%,0 100%)}
.fs-stand{position:absolute;left:50%;top:calc(46% + 10vmin);bottom:0;width:36vmin;transform:translateX(-50%);
  background:linear-gradient(#f3f0e8 0 3vmin,#b9b4a8 3vmin 4vmin,#dcd7ca 4vmin,#a9a497);border-radius:1vmin 1vmin 0 0}
`,
});
