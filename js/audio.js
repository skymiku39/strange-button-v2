// 用 Web Audio 合成群眾的「啊～」、嘆氣、歡呼，還有各關的配樂。沒有音效檔。
(function () {
  let ac = null, master = null, noiseBuf = null;
  const S = { muted: false, musicOff: false, crowd: {} };   // crowd：這一關是誰在叫 { pitch 音高, shift 嘴巴大小, wave 音色（whisper 是氣音） }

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

  const VOWEL = { a: [800, 1200], o: [480, 850], i: [300, 2300], e: [560, 1900], u: [350, 720] };
  const rnd = (a, b) => a + Math.random() * (b - a);

  function voice({ f0, f1, dur, vowel = 'a', vol = .35, delay = 0 }) {
    if (!ac || S.muted) return;
    const who = S.crowd, pitch = who.pitch || 1, airy = who.wave === 'whisper';
    f0 *= pitch; f1 *= pitch;
    if (airy) vol *= 2.2;
    const t = ac.currentTime + delay;
    const o = airy ? ac.createBufferSource() : ac.createOscillator();
    if (airy) { o.buffer = noiseBuf; o.loop = true; }
    else { o.type = who.wave || 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); }
    const vib = ac.createOscillator(); vib.frequency.value = 5 + Math.random() * 2;
    const vg = ac.createGain(); vg.gain.value = f0 * .025;
    vib.connect(vg); if (!airy) vg.connect(o.frequency);
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.08, dur * .3));
    g.gain.setValueAtTime(vol, t + dur * .55);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    const mouth = (who.shift || 1) * rnd(.86, 1.16), [F1, F2] = VOWEL[vowel].map(f => f * mouth);   // 每個人的嘴巴不一樣大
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

  // fed：0～1，越大越不耐煩，嘆氣的人越多、聲音越低越長
  S.sigh = (fed = 0) => {
    const n = 1 + Math.round(fed * 4), low = 1 - fed * .28;
    for (let i = 0; i < n; i++) { const d = rnd(0, .35) * i; breath(d, .3 + fed * .15); if (i || Math.random() < .5) voice({ f0: rnd(160, 220) * low, f1: rnd(110, 140) * low, dur: 1 + fed * .5, vol: .25 + fed * .08, delay: d }); }
  };
  // 不耐煩的碎念：一串短短低低的「嗯嗯嗯」
  S.murmur = () => { for (let i = 0; i < 7; i++) { const f = rnd(110, 170); voice({ f0: f, f1: f * rnd(.85, 1.15), dur: rnd(.12, .22), vowel: 'o', vol: .62, delay: i * .13 + rnd(0, .08) }); } };
  // 失手分三種：太早放開是短短的「欸！」，停太久是長長的洩氣，關卡失手是「噗」一聲加一點「啊」
  S.oops = kind => {
    if (kind === 'early') { for (let i = 0; i < 6; i++) { const f = rnd(230, 380); voice({ f0: f, f1: f * .72, dur: rnd(.35, .55), vol: .32, delay: rnd(0, .1) }); } noise(900, 250, .22, .35); }
    else if (kind === 'tired') { S.sad(1); tone('triangle', 420, 90, 1.1, .3); }
    else { tone('square', 190, 70, .28, .22); noise(700, 160, .18, .4); S.sad(.55); }
  };
  S.sad = (k = 1) => { for (let i = 0; i < Math.round(7 * k); i++) { const f = rnd(170, 340); voice({ f0: f, f1: f * .6, dur: rnd(1.1, 1.6), delay: rnd(0, .18), vowel: 'aaoe'[i % 4], vol: .29 }); } };
  S.hope = () => { for (let i = 0; i < 2; i++) { const f = rnd(180, 300); voice({ f0: f, f1: f * 1.08, dur: .6, vowel: 'o', vol: .3, delay: i * .07 }); } };
  S.gasp = () => { for (let i = 0; i < 6; i++) { const f = rnd(200, 340); voice({ f0: f, f1: f * 1.35, dur: .5, vowel: 'o', delay: rnd(0, .1) }); } };
  let beat = 0;
  S.chant = (k = 0) => { const v = 'aeoa'[beat++ % 4]; for (let i = 0; i < 4 + Math.round(k * 3); i++) { const f = rnd(190, 300) * (1 + k * .3); voice({ f0: f, f1: f * .9, dur: .2, delay: rnd(0, .04), vol: .34, vowel: v }); } };
  // wait：0～1，等得越久歡呼越多人、越長；後面接一陣掌聲
  S.cheer = (wait = 0, who) => {
    if (who === 'cat') { for (let i = 0; i < 5; i++) voice({ f0: rnd(260, 340), f1: rnd(170, 210), dur: rnd(.5, .8), vowel: 'aei'[i % 3], vol: .4, delay: .15 + i * .16 }); for (let i = 0; i < 26; i++) noise(260, 160, .05, .45, .7 + i * .055); return; }   // 喵，然後呼嚕
    if (who === 'pigeon') { S.flap(); for (let i = 0; i < 9; i++) voice({ f0: rnd(200, 260), f1: rnd(150, 180), dur: .28, vowel: 'u', vol: .6, delay: .15 + i * .13 }); return; }   // 振翅，咕咕咕
    if (who === 'hush') { for (let i = 0; i < 8; i++) voice({ f0: 300, f1: 420, dur: rnd(.7, 1.2), vowel: 'aoe'[i % 3], vol: .3, delay: rnd(.12, .4) }); for (let i = 0; i < 34; i++) noise(1700, 1000, .04, .1, .5 + i * .05 + rnd(0, .03)); return; }   // 博物館：小聲地「哇」，輕輕拍手
    for (let i = 0; i < 9 + Math.round(wait * 6); i++) { const f = rnd(220, 380); voice({ f0: f, f1: f * 1.5, dur: rnd(.7, 1.1) + wait * .6, delay: rnd(.14, .34 + wait * .4), vol: .3 }); }
    for (let i = 0; i < 26 + wait * 30; i++) noise(rnd(1200, 2600), 900, .05, .16, .35 + Math.pow(Math.random(), 1.6) * (1.3 + wait));
  };
  // 跺腳：咚咚、咚咚
  S.stomp = () => { [0, .2, .62, .82].forEach(d => { for (let i = 0; i < 3; i++) { noise(260, 110, .1, 1.1, d + rnd(0, .035)); noise(1500, 700, .035, .22, d + rnd(0, .035)); } }); };
  // 忍不住了：三拍一組，全場一起喊加跺腳
  S.demand = () => { [0, .34, .68].forEach((d, k) => { for (let i = 0; i < 6; i++) { const f = rnd(190, 290) * (1 + k * .05); voice({ f0: f, f1: f * .85, dur: .22, delay: d + rnd(0, .03), vol: .46, vowel: 'a' }); } noise(240, 100, .12, 1.1, d); noise(1500, 700, .035, .25, d); }); };
  // 有人走掉：腳步聲越來越小
  S.leave = () => { for (let i = 0; i < 6; i++) { noise(1300, 600, .045, .34 * (1 - i / 7), i * .23); noise(300, 140, .07, .4 * (1 - i / 7), i * .23 + .02); } };
  S.giggle = () => { for (let i = 0; i < 4; i++) voice({ f0: 520, f1: 600, dur: .09, vowel: 'i', delay: i * .11, vol: .75 }); };
  S.thump = () => { tone('sine', 160, 45, .35, .9); noise(1500, 500, .06, .4); };   // 補一點中高音，手機喇叭才聽得到
  // 按下按鈕：低音「咚」給喇叭，中高音「喀」給手機
  S.press = () => { tone('sine', 170, 45, .4, 1.5); noise(2600, 700, .08, 1.3); tone('square', 520, 180, .1, .5); tone('triangle', 880, 660, .26, .5); };
  S.touch = () => { tone('triangle', 660, 990, .16, .8); noise(3000, 2000, .04, .5); };   // 指尖碰到
  S.reach = () => noise(300, 900, .35, .75);   // 袖子伸出去
  S.boing = () => tone('triangle', 300, 900, .25, .6);
  S.zap = () => { for (let i = 0; i < 5; i++) setTimeout(() => tone('sawtooth', i % 2 ? 90 : 1400, i % 2 ? 1100 : 70, .07, .22), i * 60); };
  S.ding = () => { tone('sine', 1320, 1300, .8, .5); tone('triangle', 2640, 2600, .4, .15); };
  S.replay = () => tone('triangle', 700, 220, .25, .2);
  S.clap = () => {   // 打拍子：一下鼓加一下掌聲
    tone('sine', 150, 55, .18, 1); noise(3200, 1800, .04, .7); tone('square', 900, 500, .04, .16);
    if (!ac || S.muted) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .8;
    g.gain.setValueAtTime(.8, t); g.gain.exponentialRampToValueAtTime(.0001, t + .12);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + .15);
  };
  S.note = n => { const f = 440 * Math.pow(2, [0, 2, 4, 7, 9, 12][(n - 1) % 6] / 12); tone('triangle', f, f, .3, .6); };
  S.click = () => { tone('square', 2000, 800, .05, .4); noise(2400, 1200, .03, .4); };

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
  S.door = () => { noise(300, 700, .8, .3); noise(1800, 1400, .7, .08); setTimeout(S.thump, 750); };
  S.drop = () => { noise(700, 300, .12, .5); noise(400, 150, .2, .7, .3); setTimeout(S.thump, 320); };
  S.flap = () => { for (let i = 0; i < 14; i++) noise(900, 400, .07, .35, i * .075 + rnd(0, .03)); };
  S.star = n => { const f = [660, 830, 990][n]; tone('triangle', f, f, .5, .5); };
  S.tick = () => { tone('triangle', 900, 700, .06, .6); };
  S.synth = semi => { const f = 110 * Math.pow(2, semi / 12); tone('sawtooth', f, f, .3, .4); };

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
  function thud(me, at, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(48, at + .12);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + .16);
    o.connect(g); g.connect(me.out); o.start(at); o.stop(at + .18);
  }
  function schedule(me) {
    const c = me.cfg, fed = me.fed || 0, len = 30 / c.bpm * (fed < .4 ? 1 + fed * .4 : 1.16 - (fed - .4) * .5);   // 先越拖越慢，等到快受不了又越來越急
    if (me.next < ac.currentTime - .5) me.next = ac.currentTime + .05;   // 分頁睡過頭，不要一次補完
    while (me.next < ac.currentTime + .25) {
      // 四段一輪：原樣、原樣、整段移高、只剩低音再接回來，聽起來才不會一直繞同一圈
      const size = (c.bass || c.lead || [0]).length, part = Math.floor(me.step / size) % 4, up = part === 2 ? 5 : 0;
      const b = c.bass && c.bass[me.step % c.bass.length], l = part === 3 && me.step % size < size / 2 ? null : c.lead && c.lead[me.step % c.lead.length];
      if (b != null) pluck(me, 'triangle', b - 12 + up, me.next, len * 1.8, .32);
      // 等太久：低音鼓一下一下敲進來，越等越密
      if (fed > .35 && me.step % (fed > .7 ? 1 : 2) === 0) thud(me, me.next, .3 + fed * .5);
      // 碰到按鈕了：多一個聲部
      if ((me.tense || 0) > .97) pluck(me, 'square', [12, 19, 24, 19][me.step % 4] + up, me.next, len * .8, .035);
      if (l != null) pluck(me, c.wave || 'triangle', l + up, me.next, len * 1.6, { square: .06, sawtooth: .075, sine: .2 }[c.wave] || .15);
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
  // fed：0～1，大家越沒耐心，配樂先變悶變慢，再加進越來越急的低音鼓
  S.tension = (v, fed = 0) => {
    if (!song || Math.abs((song.tense || 0) - v) + Math.abs((song.fed || 0) - fed) < .01) return;   // 每一格都會呼叫，有變才排
    const t = ac.currentTime;
    song.low.frequency.setTargetAtTime(900 * Math.pow(5, v) * (1 - Math.min(.45, fed) * .9), t, .12);
    song.fed = fed;
    song.out.gain.setTargetAtTime(VOL * (.6 + v * .4), t, .2);
    song.tense = v;
  };
  S.setMuted = v => { S.muted = v; if (ac) master.gain.setTargetAtTime(v ? 0 : .8, ac.currentTime, .02); };
  S.setMusicOff = v => { const w = wanted; S.musicOff = v; if (v) { stopSong(.2); wanted = w; } else if (w) S.music(w); };
  S.pause = v => { if (ac) { if (v) ac.suspend(); else ac.resume(); } };

  window.Sfx = S;
})();
