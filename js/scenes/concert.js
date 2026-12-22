// 安可：按鈕會跳舞，要跟著拍子點它六下。點一下不算按完（onTap），第六下才真的按下去。
(function () {
  const BEAT = .7, WINDOW = .16, NEED = 6;
  PIN.register({
    id: 'concert',
    color: '#e0359f',
    music: { root: 110, pad: [0, 7, 15], amb: [900, .04] }   /* 節奏由 update 照拍子打，才會跟光圈對準 */,
    title: '安可',
    subtitle: '全世界都在打拍子。按鈕只認拍子。',
    tip: '手停在按鈕上之後，光圈縮到按鈕邊緣的那一刻就點，連點六拍',
    live: { who: '手', place: '全球巡迴演唱會' },
    bg: 'radial-gradient(ellipse at 50% 30%,#6a2a86 0%,#2c1448 50%,#120820 100%)',
    props: `<div class="cc-amp"></div><div class="cc-amp r"></div><div class="cc-beam"></div><div class="cc-beam r"></div><div class="cc-desk"><i></i><i></i><i></i><i></i></div>
      <div class="cc-ring"></div><div class="cc-dots">${'<i></i>'.repeat(NEED)}</div>`,
    readyLimit: 5,
    beat: true,     // 碰到按鈕後，群眾改由這裡照拍子喊
    bonus: { label: '六拍連續，沒有漏拍', check: c => !c.data.skipped },
    confetti: ['🎵', '🎶', '✨', '🎸'],
    lines: {
      bored: ['安可！', '安可～～', '我的手拍紅了', '末班車要開了', '再不唱我要自己唱了'],
      hope: ['要來了！', '準備——', '（舉起螢光棒）'],
      sad: ['啊～～～', '沒跟上！', '聽拍子啦', '你是音痴嗎'],
      ready: ['跟著拍！', '一、二！', '聽拍子！'],
      cheer: ['安可——！！', '再一首！！', '耶——！'],
    },
    init(c) { Object.assign(c.data, { hits: 0, last: null, beat: 0, skipped: false, told: false }); },
    dots(c) { [...c.$('.cc-dots').children].forEach((e, i) => e.classList.toggle('on', i < c.data.hits)); },
    update(c) {
      const d = c.data, ph = c.t / BEAT % 1, n = Math.floor(c.t / BEAT);
      const on = c.playing;
      // 光圈在每一拍縮到剛好貼住按鈕
      const ring = c.$('.cc-ring');
      ring.style.transform = `translate(-50%,-50%) scale(${2.1 - ph * 1.1})`;
      ring.style.opacity = on ? .25 + ph * .75 : 0;
      if (!on) { c.off.s = 1; c.off.r = c.off.y = 0; return; }
      const kick = Math.max(0, 1 - ph * 4);
      c.off.s = 1 + kick * .1;
      c.off.r = (n % 2 ? 1 : -1) * 7 * Math.cos(ph * Math.PI * .5);
      if (n !== d.beat) {
        d.beat = n;
        c.sfx.clap();
        c.sfx.synth([0, 0, 3, 5, 7, 5, 3, -2][n % 8]);
        if (c.state === 'ready') c.bubbleEl(c.pick(c.people).el, c.pick(['嘿！', '嘿！', '一！', '二！']));
      }
      if (c.state === 'ready' && !d.told) { d.told = true; c.setHint(c.holding ? '放開，跟著拍子點六下' : '跟著拍子點六下'); }
      if (c.state === 'idle' && d.told) { d.told = false; d.hits = 0; d.last = null; this.dots(c); }
    },
    // 回傳 true 才會真的按下去
    onTap(c) {
      const d = c.data;
      const off = c.L.beatOffset(c.t, BEAT), beat = Math.round(c.t / BEAT);
      c.stay();
      if (Math.abs(off) > WINDOW || beat === d.last) {
        const secs = Math.max(.1, Math.round(Math.abs(off) * 10) / 10);
        const again = beat === d.last, word = again ? '同一拍點了兩次' : `${off < 0 ? '快' : '慢'}了 ${secs} 秒`;
        d.hits = Math.max(0, d.hits - 1);
        c.report('offbeat', { word, mark: word });
        c.fail();
        c.setHint(word + '！看光圈再點');
        c.btnSay(c.pick(['不對！', '搶什麼拍', '聽！']));
      } else {
        if (d.last !== null && beat !== d.last + 1) d.skipped = true;
        d.last = beat;
        d.hits++;
        c.sfx.note(d.hits);
        c.setHint(d.hits < NEED ? `對！還有 ${NEED - d.hits} 拍` : '');
      }
      this.dots(c);
      return d.hits >= NEED;
    },
    onPress(c) {
      return { html: `<div class="big-emoji">🎤</div><b>${c.pick([
        '全世界拍成了同一拍。按鈕鞠躬，然後又要求了一次安可。',
        '演唱會結束了。沒有人發現從頭到尾都沒有歌手。',
        '六拍打完，按鈕說：「好，現在來唱第一首。」',
      ])}</b>` };
    },
    css: `
[data-scene=concert] #btnWrap{width:19vmin;height:19vmin;top:49%}
[data-scene=concert] #btn{background:radial-gradient(circle at 38% 30%,#ff9be8,#e0359f 55%,#7d1160);border-radius:26%;
  box-shadow:0 1.2vmin 0 #560a42,0 0 calc(2vmin + var(--glow)*8vmin) calc(var(--glow)*2vmin) rgba(255,110,220,.7)}
[data-scene=concert] #btn::before{content:"";position:absolute;left:-2.4vmin;right:-2.4vmin;top:-3.4vmin;height:13vmin;border:1.6vmin solid #f4efe6;border-bottom:0;border-radius:12vmin 12vmin 0 0;z-index:-1}
[data-scene=concert] #btn::after{content:"";position:absolute;left:-3.8vmin;top:6vmin;width:4.4vmin;height:8vmin;border-radius:1.6vmin;background:#f4efe6;box-shadow:22.2vmin 0 0 #f4efe6}
[data-scene=concert] .eye{top:50%}
.cc-amp{position:absolute;left:3%;top:calc(49% - 22vmin);width:24vmin;height:46vmin;border-radius:1.6vmin;background:radial-gradient(circle at 50% 28%,#0b0910 0 2.4vmin,#4a4458 2.6vmin 7vmin,transparent 7.2vmin),radial-gradient(circle at 50% 70%,#0b0910 0 3vmin,#4a4458 3.2vmin 9vmin,transparent 9.2vmin),#1b1724;box-shadow:0 1vmin 0 #0a0810}
.cc-amp.r{left:auto;right:3%}
@media (max-aspect-ratio:3/4){.cc-amp{display:none}}
.cc-ring{position:absolute;left:50%;top:49%;width:21vmin;height:21vmin;border-radius:27%;border:1vmin solid #ffe066}
.cc-dots{position:absolute;left:50%;top:calc(49% + 14vmin);transform:translateX(-50%);display:flex;gap:2vmin;z-index:2}
.cc-dots i{width:3vmin;height:3vmin;border-radius:50%;background:rgba(255,255,255,.18);box-shadow:inset 0 0 0 .4vmin rgba(255,255,255,.5)}
.cc-dots i.on{background:#ffe066;box-shadow:0 0 2vmin #ffe066}
.cc-desk{position:absolute;left:50%;top:calc(49% - 12vmin);width:88vmin;height:32vmin;transform:translateX(-50%);border-radius:2vmin;background:linear-gradient(#34303f,#1d1a26);box-shadow:0 1.4vmin 0 #0c0a12;display:flex;align-items:center;justify-content:space-between;padding:0 3vmin}
.cc-desk i{width:12vmin;height:12vmin;border-radius:26%;background:linear-gradient(#5a5468,#3c374a);box-shadow:0 .9vmin 0 #17141f}
.cc-desk i:nth-child(2){margin-right:auto;margin-left:2.4vmin}
.cc-desk i:nth-child(3){margin-right:2.4vmin}
.cc-beam{position:absolute;left:12%;top:0;width:60vmin;height:70%;transform-origin:50% 0;background:linear-gradient(rgba(255,120,230,.35),transparent);clip-path:polygon(46% 0,54% 0,100% 100%,0 100%);animation:ccbeam 2.8s ease-in-out infinite alternate}
.cc-beam.r{left:auto;right:12%;background:linear-gradient(rgba(110,200,255,.35),transparent);animation-delay:-1.4s}
@keyframes ccbeam{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
`,
  });
})();
