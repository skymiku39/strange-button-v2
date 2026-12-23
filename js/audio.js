// 用 Web Audio 合成群眾的「啊～」、嘆氣、歡呼，還有各關的配樂。沒有音效檔。
(function () {
  let ac = null, master = null, noiseBuf = null;
  const S = { muted: false, musicOff: false, pitch: 1 };

  S.init = function () {
    if (ac) { if (ac.state !== 'running') ac.resume(); return;   /* iOS 來電後是 interrupted */ }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = S.muted ? 0 : .8; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);   // 很多聲音疊在一起時不要爆音
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (wanted) S.music(wanted);   // 還沒有聲音權限時就選好的曲子
    } catch (e) { ac = null; }
  };

  const VOWEL = { a: [800, 1200], o: [480, 850], i: [300, 2300] };
  const rnd = (a, b) => a + Math.random() * (b - a);

  function voice({ f0, f1, dur, vowel = 'a', vol = .35, delay = 0 }) {
    if (!ac || S.muted) return;
    f0 *= S.pitch; f1 *= S.pitch;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const vib = ac.createOscillator(); vib.frequency.value = 5 + Math.random() * 2;
    const vg = ac.createGain(); vg.gain.value = f0 * .025;
    vib.connect(vg); vg.connect(o.frequency);
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.08, dur * .3));
    g.gain.setValueAtTime(vol, t + dur * .55);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    const [F1, F2] = VOWEL[vowel];
    const b1 = ac.createBiquadFilter(); b1.type = 'bandpass'; b1.frequency.value = F1; b1.Q.value = 5;
    const b2 = ac.createBiquadFilter(); b2.type = 'bandpass'; b2.frequency.value = F2; b2.Q.value = 7;
    const g2 = ac.createGain(); g2.gain.value = .5;
    o.connect(b1); o.connect(b2); b1.connect(g); b2.connect(g2); g2.connect(g); g.connect(master);
    o.start(t); vib.start(t); o.stop(t + dur + .05); vib.stop(t + dur + .05);
  }

  function breath(delay = 0, vol = .3) {
    if (!ac || S.muted) return;
    const t = ac.currentTime + delay, dur = .9 + Math.random() * .4;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(600, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .15);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + .05);
  }

  function tone(type, from, to, dur, vol) {
    if (!ac || S.muted) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }

  S.sigh = () => { breath(); if (Math.random() < .5) voice({ f0: rnd(160, 220), f1: rnd(110, 140), dur: 1, vol: .25 }); };
  S.sad = () => { for (let i = 0; i < 7; i++) { const f = rnd(170, 340); voice({ f0: f, f1: f * .6, dur: rnd(1.1, 1.6), delay: rnd(0, .18) }); } };
  S.hope = () => { const f = rnd(180, 300); voice({ f0: f, f1: f * 1.08, dur: .6, vowel: 'o', vol: .18 }); };
  S.gasp = () => { for (let i = 0; i < 6; i++) { const f = rnd(200, 340); voice({ f0: f, f1: f * 1.35, dur: .5, vowel: 'o', delay: rnd(0, .1) }); } };
  S.chant = () => { for (let i = 0; i < 4; i++) { const f = rnd(190, 300); voice({ f0: f, f1: f * .9, dur: .2, delay: rnd(0, .04), vol: .4 }); } };
  S.cheer = () => { for (let i = 0; i < 9; i++) { const f = rnd(220, 380); voice({ f0: f, f1: f * 1.5, dur: rnd(.7, 1.1), delay: rnd(.05, .25) }); } };
  S.giggle = () => { for (let i = 0; i < 4; i++) voice({ f0: 520, f1: 600, dur: .09, vowel: 'i', delay: i * .11, vol: .25 }); };
  S.thump = () => tone('sine', 160, 45, .35, .9);
  S.boing = () => tone('triangle', 300, 900, .25, .4);
  S.zap = () => { for (let i = 0; i < 5; i++) setTimeout(() => tone('sawtooth', i % 2 ? 90 : 1400, i % 2 ? 1100 : 70, .07, .22), i * 60); };
  S.ding = () => { tone('sine', 1320, 1300, .8, .4); };
  S.replay = () => tone('triangle', 700, 220, .25, .2);
  S.clap = () => {   // 打拍子：一下鼓加一下掌聲
    tone('sine', 120, 50, .16, .5);
    if (!ac || S.muted) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .8;
    g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.0001, t + .12);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + .15);
  };
  S.note = n => { const f = 440 * Math.pow(2, [0, 2, 4, 7, 9, 12][(n - 1) % 6] / 12); tone('triangle', f, f, .3, .4); };
  S.click = () => tone('square', 2000, 800, .05, .3);

  // 一段雜訊，頻率從 from 滑到 to
  function noise(from, to, dur, vol, delay = 0, q = .8) {
    if (!ac || S.muted) return;
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.03, dur * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .05);
  }
  S.boom = () => { tone('sine', 110, 30, .6, .8); noise(500, 80, .6, .6); };
  S.firework = () => { for (let i = 0; i < 4; i++) { noise(500, 2600, .3, .12, i * .4); noise(900, 120, .7, .6, i * .4 + .3); noise(5000, 3000, .5, .16, i * .4 + .45); } };
  S.shutter = () => { noise(3500, 2500, .05, .6); noise(2200, 1400, .07, .5, .11); };
  S.launch = () => { noise(120, 900, 2.6, .9, 0, .5); tone('sawtooth', 45, 130, 2.4, .25); };
  S.door = () => { noise(300, 700, .8, .3); setTimeout(S.thump, 750); };
  S.drop = () => { noise(700, 300, .12, .5); noise(400, 150, .2, .7, .3); setTimeout(S.thump, 320); };
  S.flap = () => { for (let i = 0; i < 14; i++) noise(900, 400, .07, .35, i * .075 + rnd(0, .03)); };
  S.star = n => { const f = [660, 830, 990][n]; tone('triangle', f, f, .5, .3); };
  S.tick = () => tone('sine', 900, 700, .05, .15);
  S.synth = semi => { const f = 110 * Math.pow(2, semi / 12); tone('sawtooth', f, f, .3, .16); };

  /* ---------- 配樂 ----------
   * cfg: { bpm, root（Hz）, bass, lead（每半拍一格，數字是離 root 幾個半音，null 休止）, wave, hat, pad（長音和弦）, amb: [頻率, 音量] }
   * tension 0～1：手越靠近按鈕，聲音越亮越大
   */
  let song = null, wanted = null;
  const VOL = 1.1;
  S.music = function (cfg) {
    wanted = cfg;
    if (song && song.cfg === cfg) return;
    stopSong(.4);
    if (!ac || !cfg || S.musicOff) return;
    const out = ac.createGain(), low = ac.createBiquadFilter();
    out.gain.setValueAtTime(.0001, ac.currentTime); out.gain.exponentialRampToValueAtTime(VOL * .6, ac.currentTime + .6);
    low.type = 'lowpass'; low.frequency.value = 900;
    low.connect(out); out.connect(master);
    const me = song = { cfg, out, low, held: [], step: 0, next: ac.currentTime + .15, timer: 0 };
    (cfg.pad || []).forEach((n, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = cfg.root * Math.pow(2, n / 12); o.detune.value = i % 2 ? 5 : -5;
      g.gain.value = .07; o.connect(g); g.connect(low); o.start(); me.held.push(o);
    });
    if (cfg.amb) {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = cfg.amb[0]; g.gain.value = cfg.amb[1];
      s.connect(f); f.connect(g); g.connect(out); s.start(); me.held.push(s);
    }
    if (cfg.bpm) me.timer = setInterval(() => schedule(me), 60);
  };
  function pluck(me, type, semi, at, dur, vol) {
    const o = ac.createOscillator(), g = ac.createGain(), f = me.cfg.root * Math.pow(2, semi / 12);
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    o.connect(g); g.connect(me.low); o.start(at); o.stop(at + dur + .03);
  }
  function schedule(me) {
    const c = me.cfg, len = 30 / c.bpm;
    if (me.next < ac.currentTime - .5) me.next = ac.currentTime + .05;   // 分頁睡過頭，不要一次補完
    while (me.next < ac.currentTime + .25) {
      const b = c.bass && c.bass[me.step % c.bass.length], l = c.lead && c.lead[me.step % c.lead.length];
      if (b != null) pluck(me, 'triangle', b - 12, me.next, len * 1.8, .32);
      if (l != null) pluck(me, c.wave || 'triangle', l, me.next, len * 1.6, c.wave === 'square' ? .06 : .15);
      if (c.hat && me.step % 2) {
        const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 6000;
        g.gain.setValueAtTime(.07, me.next); g.gain.exponentialRampToValueAtTime(.0001, me.next + .05);
        s.connect(f); f.connect(g); g.connect(me.out); s.start(me.next); s.stop(me.next + .07);
      }
      me.step++; me.next += len;
    }
  }
  function stopSong(fade) {
    if (!song) return;
    const me = song, t = ac.currentTime; song = null;
    clearInterval(me.timer);
    me.out.gain.cancelScheduledValues(t); me.out.gain.setTargetAtTime(0, t, fade / 3);
    me.held.forEach(o => o.stop(t + fade + .1));
    setTimeout(() => me.out.disconnect(), fade * 1000 + 400);
  }
  S.musicStop = fade => { wanted = null; stopSong(fade || .15); };
  S.tension = v => {
    if (!song || Math.abs((song.tense || 0) - v) < .01) return;   // 每一格都會呼叫，有變才排
    const t = ac.currentTime;
    song.low.frequency.setTargetAtTime(900 * Math.pow(5, v), t, .12);
    song.out.gain.setTargetAtTime(VOL * (.6 + v * .4), t, .2);
    song.tense = v;
  };
  S.setMuted = v => { S.muted = v; if (ac) master.gain.setTargetAtTime(v ? 0 : .8, ac.currentTime, .02); };
  S.setMusicOff = v => { const w = wanted; S.musicOff = v; if (v) { stopSong(.2); wanted = w; } else if (w) S.music(w); };
  S.pause = v => { if (ac) { if (v) ac.suspend(); else ac.resume(); } };

  window.Sfx = S;
})();
