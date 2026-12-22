// 用 Web Audio 合成群眾的「啊～」、嘆氣、歡呼。沒有音效檔。
(function () {
  let ac = null, master = null, noiseBuf = null;
  const S = { muted: false, pitch: 1 };

  S.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = .8; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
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
  S.ding = () => { tone('sine', 1320, 1300, .8, .4); };
  S.click = () => tone('square', 2000, 800, .05, .3);

  window.Sfx = S;
})();
