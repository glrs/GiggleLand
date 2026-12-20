/*
 * GiggleLand • "A Little Laugh"
 *
 * Event-driven Web Audio score. Each bar starts with the harmony, then
 * one slot per eighth note. / changes chord halfway through the bar,
 * - ties the previous note and . leaves room for an answering phrase.
 * The ending brings the opening theme back with the whole band.
 */
(() => {
  'use strict';

  // Bass followed by a close voicing for keys, strings and broken chords.
  const chords = {
    C:  [36, 55, 60, 64],     C6: [36, 55, 57, 60, 64], C7: [36, 58, 60, 64, 67],
    CM: [36, 55, 59, 64, 67], Dm: [38, 57, 60, 62, 65], D7: [38, 54, 57, 60, 62],
    Em: [40, 55, 59, 62, 64], E7: [40, 56, 59, 62, 64],
    F:  [41, 57, 60, 65],     FM: [41, 57, 60, 64, 65], Fm: [41, 56, 60, 65],
    G:  [43, 55, 59, 62],     G7: [43, 55, 59, 62, 65], Gs: [43, 55, 60, 62, 65],
    Am: [45, 55, 57, 60, 64], A7: [45, 55, 57, 61, 64], Bb: [34, 53, 58, 62, 65]
  };
  const theme = [
    'C6    E5 - G5 A5 - G5 D5 -', 'FM    E5 - C5 - . . A4 C5',
    'Em    D5 - E5 G5 - E5 D5 -', 'Am    C5 - - - . G4 A4 C5',
    'Dm    A4 - D5 - F5 - E5 D5', 'Em/A7 B4 - E5 - G5 - E5 -',
    'Dm    F5 - A5 G5 - F5 E5 -', 'Gs/G7 D5 - - - . . C5 D5',
    'C6    E5 - G5 A5 - G5 D5 -', 'C7    E5 - C5 - Bb4 - G4 -',
    'F     A4 - C5 F5 - A5 G5 -', 'Fm    Ab5 - - G5 F5 - C5 -',
    'Em    G5 - E5 - . D5 E5 G5', 'Am    A5 - E5 - D5 - C5 -',
    'Dm/G7 D5 - F5 E5 D5 - B4 -', 'C6    C5 - - - . . G4 D5'
  ];
  const candy = [
    'C6    . E5 G5 A5 - . G5 E5', 'Am    C5 - G4 A4 - . C5 .',
    'Dm    D5 . D5 E5 F5 - A5 -', 'G7    G5 - . . D5 - B4 D5',
    'Em    E5 . G5 E5 - D5 E5 -', 'A7    C#5 . E5 C#5 - A4 . .',
    'Dm    . A4 D5 E5 F5 - E5 D5', 'Gs/G7 C5 - B4 - . . G4 .',
    'FM    A4 C5 E5 - . E5 F5 -', 'C6    E5 G5 E5 - C5 - G4 .',
    'FM    A4 C5 F5 - . A5 G5 -', 'C6    E5 - . . . . C5 D5',
    'Dm    F5 - A5 F5 . . D5 F5', 'Em    G5 - B5 G5 . . E5 G5',
    'D7    A5 - F#5 - D5 E5 D5 -','G7    B4 - . . D5 . D5 .',
    'C6    . E5 G5 A5 - . G5 E5', 'Am    C5 - G4 A4 - . C5 .',
    'Dm    D5 . E5 F5 A5 - G5 -', 'G7    F5 - . . D5 - B4 D5',
    'Em    E5 . C5 B4 - G4 E4 -', 'Am    A4 . C5 E5 - . A5 -',
    'Dm/G7 F5 . A5 G5 - F5 D5 -', 'C6    C5 - - - . . . .'
  ];
  const beach = [
    'FM    . . C5 E5 - D5 - C5', 'Em    - B4 - G4 . . . .',
    'Dm    . A4 C5 D5 - E5 - A4', 'CM    - G4 - - . . A4 B4',
    'Bb    D5 - . F5 - D5 - C5', 'Am    - E5 - - . . C5 A4',
    'Dm    . . A4 C5 - D5 - E5', 'G7    - D5 - B4 - . G4 .',
    'FM    . . C5 E5 - D5 - C5', 'Em    - B4 - G4 . E4 G4 A4',
    'Dm    - C5 . D5 - A5 - G5', 'CM    - E5 - - . . . .',
    'Am    G5 - . E5 - D5 - C5', 'D7    - F#5 - - . . D5 A4',
    'Dm    C5 - . A4 - F4 - D4', 'G7    G4 - - . . . D5 .',
    'C6    E5 - . G5 A5 - G5 .', 'C7    E5 - . C5 - Bb4 - C5',
    'FM    - A4 - C5 - . F5 .', 'Fm    Ab5 - . G5 - F5 - C5',
    'Em    - G5 - E5 . . D5 .', 'A7    C#5 - . A4 - G4 - A4',
    'Dm/G7 . F5 - E5 - D5 - B4', 'C6    C5 - - - . . . .'
  ];
  const city = [
    'Am    . E5 G5 . A5 - E5 .', 'D7    . F#5 . E5 - D5 . A4',
    'Dm    . C5 D5 . F5 - E5 .', 'G7    D5 - . B4 - . D5 .',
    'CM    . E5 G5 . A5 - G5 .', 'FM    . E5 . C5 - A4 . .',
    'Dm    D5 . F5 E5 . D5 . C5', 'E7    B4 . E5 - . . B4 C5',
    'Am    . E5 G5 . A5 - E5 .', 'D7    . F#5 . A5 - F#5 . D5',
    'Dm    . F5 A5 . G5 - F5 .', 'G7    D5 - . B4 - . G4 .',
    'Em    E5 - . B4 . G4 . B4', 'A7    C#5 - . G5 . E5 . C#5',
    'Dm    D5 - . F5 A5 . G5 .', 'G7    F5 - . D5 - . B4 .',
    'C6    C5 - - . G4 A4 C5 .', 'C7    E5 - - . G5 E5 D5 .',
    'FM    A4 - - . C5 E5 F5 .', 'Fm    Ab5 - - . G5 F5 C5 .',
    'Em    B4 - - . E5 G5 B5 .', 'Am    A5 - - . G5 E5 D5 .',
    'Dm/G7 D5 . . F5 . D5 B4 .', 'C/E7  C5 - - . . G#4 B4 .'
  ];
  const castle = [
    'Am E5 - C5 B4 A4 -', 'E7 G#4 - - - B4 -',
    'Am C5 - E5 - A5 -', 'Em G5 - - - . .',
    'F  F5 - E5 D5 C5 -', 'Dm A4 - - - F4 -',
    'E7 G#4 - B4 - D5 -', 'Am C5 - - - . .',
    'Dm D5 - F5 - A5 -', 'Am E5 - - - C5 -',
    'Dm A4 - D5 C5 A4 -', 'E7 B4 - - - . .',
    'F  C5 - E5 - A5 -', 'Em B5 - G5 - E5 -',
    'Dm F5 - E5 D5 C5 -', 'G7 B4 - - - D5 -',
    'C6 E5 - G5 A5 G5 -', 'C7 E5 - - - C5 -',
    'FM A4 - C5 E5 F5 -', 'Fm Ab5 - - - G5 F5',
    'Em G5 - B4 - E5 -', 'Am C5 - E5 - A5 -',
    'Dm F5 - D5 - A4 -', 'E7 G#4 - - - B4 -'
  ];

  function pitch(note) {
    const [, name, accidental, octave] = note.match(/^([A-G])([#b]?)(\d)$/);
    return 12 * (+octave + 1) + {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name]
      + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0);
  }

  function score(bars, bpm, swing, shift, lead) {
    const steps = bars.flatMap((bar, i) => {
      const [changes, ...notes] = bar.split(/\s+/);
      const [first, second] = changes.split('/');
      return notes.map((note, slot) => ({
        chord: chords[slot >= notes.length / 2 && second || first].map(n => n + shift),
        note: note === '.' || note === '-' ? note : pitch(note) + shift,
        slot, bar: i, beat: 30 / bpm * (1 + (slot % 2 ? -swing : swing))
      }));
    });
    for (let i = 0; i < steps.length; ++i) {
      let j = i + 1;
      while (steps[j]?.note === '-') ++j;
      steps[i].length = steps.slice(i, j).reduce((sum, step) => sum + step.beat, 0);
    }
    return {steps, lead, shift};
  }

  const songs = {
    title:  score(theme,  100, .13,  0, 'bell'),
    candy:  score(candy,  126, .22,  2, 'flute'),
    beach:  score(beach,   99, .02, -2, 'pan'),
    city:   score(city,   123, .07,  3, 'reed'),
    castle: score(castle, 127, 0,    0, 'flute'),
    ending: score(theme,  114, .14,  5, 'reed')
  };

  // Attack, decay, sustain, release, and harmonic weights. Wavetables
  // are made once, so a held flute note costs only one oscillator.
  const instruments = {
    flute: [.028, .14, .80, .115, [1, .26, .065, .04]],
    reed:  [.011, .11, .65, .075, [1, .16, .29, .10, .08, .03, .04]],
    pan:   [.004, .18, .38, .175, [1, .48, .045, .18, .05]],
    bell:  [.004, .20, .34, .245, [1, .08, .17, .01, .07]],
    keys:  [.007, .19, .40, .158, [1, .31, .06, .016, .04]],
    wood:  [.003, .095,.17, .078, [1, .08, .04, .18]],
    bass:  [.006, .17, .55, .082, [1, .52, .22, .09, .055]],
    bow:   [.105, .21, .77, .23,  [1, .38, .31, .16, .11, .09]],
    soft:  [.004, .10, .36, .085, [1]]
  };

  let ctx, output, duck, music, effects, noise;
  let id = 'title', joy = .5, paused = false, muted = false, cursor = 0, next = 0;
  let lastTalk = -1;
  const waves = {}, samples = {};
  const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

  function gain(dest, value = 1) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(dest);
    return node;
  }

  function panTo(dest, position) {
    if (!position || !ctx.createStereoPanner) return dest;
    const node = ctx.createStereoPanner();
    node.pan.value = position;
    node.connect(dest);
    return node;
  }

  function voice(bus, t, midi, duration, name, volume, pan = 0, glideTo) {
    if (volume < .0005) return;
    const [attack, decay, sustain, release] = instruments[name];
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(waves[name]);
    osc.frequency.setValueAtTime(frequency(midi), t);
    if (glideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(frequency(glideTo), t + duration);

    const env = gain(panTo(bus, pan), 0);
    const off = t + Math.max(duration, attack + .005);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + attack);
    env.gain.exponentialRampToValueAtTime(volume * sustain, Math.min(t + attack + decay, off));
    env.gain.setValueAtTime(volume * sustain, off);
    env.gain.exponentialRampToValueAtTime(.00001, off + release);
    osc.connect(env);
    osc.start(t);
    osc.stop(off + release + .005);
  }

  function brush(bus, t, volume, duration, hz, pan) {
    if (volume < .001) return;
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = .75;
    const env = gain(panTo(bus, pan), 0);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + .004);
    env.gain.exponentialRampToValueAtTime(.00001, t + duration);
    source.connect(filter).connect(env);
    source.start(t, Math.random() * .15, duration);
  }

  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!ctx) {
      try { ctx = new Context(); } catch { return; }
      for (const [name, data] of Object.entries(instruments)) {
        const harmonics = new Float32Array([0, ...data[4]]);
        waves[name] = ctx.createPeriodicWave(new Float32Array(harmonics.length), harmonics);
      }
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const channel = noise.getChannelData(0);
      for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -9;
      limiter.knee.value = 6;
      limiter.ratio.value = 5;
      limiter.attack.value = .003;
      limiter.release.value = .15;
      limiter.connect(ctx.destination);
      output = gain(limiter, muted ? 0 : .86);
      const mix = gain(output);
      // A tiny stereo room with two dark, finite echoes.
      const room = ctx.createBiquadFilter();
      room.frequency.value = 2500;
      mix.connect(room);
      for (const side of [-1, 1]) {
        const delay = ctx.createDelay();
        delay.delayTime.value = side === 1 ? .209 : .138;
        room.connect(delay).connect(gain(panTo(output, side * .65), .095));
      }
      effects = gain(mix);
      duck = gain(mix);
      startBand();
      for (const [name, data] of Object.entries(window.GiggleSamples || {})) {
        // Old browsers without Vorbis support still have the synth effects.
        const raw = Uint8Array.from(atob(data), c => c.charCodeAt(0));
        ctx.decodeAudioData(raw.buffer, buffer => { samples[name] = buffer; }, () => {});
      }
      setInterval(schedule, 36);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function startBand() {
    if (music) music.gain.setTargetAtTime(0, ctx.currentTime, .065);
    music = gain(duck, 0);
    if (!paused) music.gain.setTargetAtTime(1, ctx.currentTime, .12);
    cursor = 0;
    next = ctx.currentTime + .045;
    schedule();
  }

  function schedule() {
    if (muted || paused || ctx.state !== 'running') return;
    // Keep sample-accurate time between frames, and never play a backlog
    // of missed beats when an inactive browser tab comes back.
    const now = ctx.currentTime;
    if (next < now) next = now + .012;
    const {steps, lead} = songs[id];
    while (next < now + .14) {
      const step = steps[cursor];
      playStep(next, step, lead);
      next += step.beat;
      cursor = (cursor + 1) % steps.length;
    }
  }

  function playStep(t, {note, length, chord, slot: s, bar, beat}, lead) {
    const title = id === 'title', finale = id === 'ending';
    const j = joy;
    const bridge = bar >= 8 && bar < 16;
    const [root, low, middle, high, top = high] = chord;
    const fifth = root > 41 ? root - 5 : root + 7;
    const bass = (n, duration) => voice(music, t, n, duration * beat, 'bass', .115);
    const keys = (duration, level, sound = 'keys') => {
      for (let i = 1; i < chord.length; i++) {
        voice(music, t + i * .006, chord[i], duration * beat, sound, level, -.28);
      }
    };
    const pluck = (n, volume) => voice(music, t, n, .15, 'wood', volume, .29);
    const kick = volume => voice(music, t, 48, .083, 'soft', volume, 0, 32);
    const snare = volume => {
      brush(music, t, volume, .17, 2400, -.11);
      voice(music, t, 57, .045, 'soft', volume * .39, 0, 49);
    };

    // The melody stays present even in a fully gloomy chapter. Finding
    // stones adds overtones, offbeats, countermelody and a rhythm section.
    if (typeof note === 'number') {
      const instrument = bridge && (title || id === 'candy') ? 'keys' : lead;
      const lower = finale || id === 'city' || id === 'castle';
      const n = lower ? note - 12 : note;
      const level = (s % 2 ? .097 : .109) * (.79 + .21 * j);
      voice(music, t, n, length * .82, instrument, level, .09);
      if (id === 'beach') voice(music, t, n + 12.22, .051, 'soft', .031, .13);
      if (!title) voice(music, t + .012, lower ? note : n - 12, length * .68,
        lower ? 'bell' : 'keys', .061 * j, -.13);
    }
    const percussion = .18 + .82 * j;
    if (id === 'castle') {
      // Clockwork waltz. The answer to its minor-key opening is the title theme.
      if (s === 0) bass(root, 1.65);
      if (s === 2 || s === 4) keys(.73, .028 + .016 * j);
      if (s % 2 === 0) pluck(s === 0 ? top + 12 : high + 12, s ? .018 : .027);
      else pluck([0, middle, 0, high, 0, top][s] + 12, .043 * j);
      if (s === 0) keys(4.5, .020 * j, 'bow');
      if (s === 4) brush(music, t, .062 * percussion, .12, 3400, .31);
    } else if (id === 'beach') {
      if (s === 0 || s === 4) bass(s ? fifth : root, 2.3);
      if (s === 3 || s === 7) bass(s === 3 ? root + 12 : fifth, .64);
      if ((bar % 2 ? [1, 4, 6] : [0, 3, 6]).includes(s)) keys(1.37, .046);
      if (s === 0 || s === 4) kick(.095 * percussion);
      if ((bar % 2 ? [2, 4] : [0, 3, 6]).includes(s)) pluck(78, .063 * j);
      brush(music, t, (s % 2 ? .072 : .034) * percussion, .117, 5700, .22);
    } else if (id === 'city') {
      if (s === 0 || s === 3) bass(root, s ? .69 : 1.55);
      if (s === 4 || s === 7) bass(s === 4 ? root + 12 : fifth, .78);
      if (s === 1 || s === 4 || s === 6) keys(.88, .055);
      if (s === 0 || s === 3 || s === 5) kick(.154 * (.54 + .46 * j));
      if (s === 2 || s === 6) snare(.181 * percussion);
      brush(music, t, (s % 2 ? .063 : .039) * percussion, s === 7 ? .24 : .095, 6500, .31);
      if (s % 2) pluck([0, middle, 0, low, 0, high, 0, top][s] + 12, .06 * j);
    } else {
      if (s === 0 || s === 4) bass(s && !title ? fifth : root, title ? 2.75 : 1.38);
      if (title || finale) {
        if (s === 0 || s === 4) keys(3.38, .012+.018*j, 'bow');
        if (s % 2) voice(music, t, [0, low, 0, high, 0, middle, 0, top][s], beat, 'keys', .014+.055*j, .32);
      }
      if (!title) {
        if (s === 2 || s === 6) keys(.84, .041);
        if (s % 2) brush(music, t, .045 * j, .098, 5200, .13);
        if (s === 0 || s === 4) kick(.106 * percussion);
        if (s === 2 || s === 6) snare(.093 * percussion);
        if (s === 3 || s === 7) pluck((s === 3 ? middle : top) + 12, .059 * j);
      }
    }

    if (note === '.' && bar % 2) {
      const reply = [low, middle, high, middle, top, high, middle, low][s] + 12;
      voice(music, t, reply, .12, 'bell', .055 * j, .37);
    }
  }

  function sample(name, t, volume, rate = 1) {
    if (!samples[name]) return;
    const source = ctx.createBufferSource();
    source.buffer = samples[name];
    source.playbackRate.value = rate;
    source.connect(gain(effects, volume));
    source.start(t);
  }

  function sfx(name, index = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + .004;
    const tone = (n, duration, level, end, sound = 'soft') =>
      voice(effects, t, n, duration, sound, level, 0, end);
    const chime = (notes, step, level = .129) => notes.forEach((n, i) => {
      if (!n) return;
      const last = i === notes.length - 1;
      voice(effects, t + i * step, n, last ? .36 : step * 1.17, 'bell', level, i % 2 ? .11 : -.11);
      voice(effects, t + i * step, n - 12, last ? .43 : step, 'keys', level * .66);
    });
    const duckMusic = seconds => {
      duck.gain.cancelScheduledValues(t);
      duck.gain.setTargetAtTime(.32, t, .026);
      duck.gain.setTargetAtTime(1, t + seconds, .21);
    };
    switch (name) {
      case 'menu':
        tone(74, .049, .105, 78, 'wood');
        break;
      case 'confirm':
        chime([72, 79], .067, .092);
        break;
      case 'talk':
        if (t - lastTalk < .071) return;
        lastTalk = t;
        tone(65 + (index % 5), .036, .064, 71 + (index % 4), 'reed');
        break;
      case 'boots':
        // The two soles bend up to the same C from opposite sides.
        for (const [delay, pan, pitch] of [[.06,-.35,65],[.38,.35,81],[.55,.35,64]]) {
          voice(effects,t+delay,47,.048,'wood',.12,pan,36);
          voice(effects,t+delay+.04,pitch,.093,'reed',.12,pan,72);
          brush(effects,t+delay+.04,.07,.092,1940,pan);
        }
        break;
      case 'laugh': {
        const base = [61,67,58,50][index] ?? 61;
        const syllables = index===3 ? [0,4,7,5,0] : [0,5,2];
        syllables.forEach((offset,i)=>{
          const when=t+.075+i*.145;
          brush(effects,when,.079,.087,930,0);
          voice(effects,when+.014,base+offset+3,.094,'reed',.116,0,base+offset-3);
          voice(effects,when+.023,base+offset+15,.078,'flute',.061,0,base+offset+8);
        });
        break;
      }
      case 'jump':
        sample('jump', t, .168, .78);
        tone(60, .112, .11, 76, 'pan');
        break;
      case 'land':
        sample('land', t, .108, .71);
        tone(50, .045, .081, 37, 'wood');
        break;
      case 'key': {
        // The rooftop keys and the Music Box share the current song's scale.
        const n = 60 + songs[id].shift + ([0, 2, 4, 5, 7, 9, 11, 12][index] ?? 0);
        tone(n, .32, .173, undefined, 'keys');
        tone(n + 12.02, .16, .066, undefined, 'bell');
        tone(n + 19.04, .048, .032, undefined, 'wood');
        break;
      }
      case 'bounce':
        tone(51, .188, .145, 84, 'reed');
        voice(effects, t + .106, 72, .105, 'pan', .089, .1, 84);
        break;
      case 'collect': {
        const n = [72, 74, 76, 79, 81, 84][index] || 72;
        sample('gigglestone_collect', t, .19, frequency(n) / 1100);
        chime([n, n + 7], .078, .116);
        break;
      }
      case 'hurt':
        sample('hurt', t, .24, .89);
        tone(63, .157, .128, 40, 'reed');
        break;
      case 'lost':
        duckMusic(.56);
        sample('life_lost', t, .242);
        chime([72, 70, 67, 63, 60], .109);
        break;
      case 'checkpoint':
        chime([76, 79, 84], .114);
        break;
      case 'pulse':
        tone(55, .254, .119, 74, 'pan');
        brush(effects, t, .055, .39, 1700, 0);
        chime([67, 72, 76, 79], .054, .069);
        break;
      case 'redeem':
        duckMusic(.64);
        sample('enemy_redeem', t, .186, .794);
        chime([60, 64, 67, 72, 76, 79], .092, .095);
        break;
      case 'gate':
        chime([67, 72, 74, 76, 79, 84], .072);
        break;
      case 'clear':
        duckMusic(.94);
        chime([72, 77, 81, 79, 0, 76, 79, 84], .122);
        break;
      case 'victory':
        duckMusic(1.7);
        chime([76, 0, 79, 81, 0, 79, 74, 0, 76, 79, 84], .144);
        for (const n of [48, 55, 60, 64]) voice(effects, t + 1.44, n, .94, 'bow', .073);
        break;
    }
  }

  window.GiggleAudio = {
    unlock, sfx,
    scene(name) {
      if (id === name || !Object.hasOwn(songs, name)) return;
      id = name;
      joy = name==='title' ? .5 : name==='ending' ? 1 : 0;
      if (ctx) startBand();
    },
    joy(ratio) {
      joy = Math.max(0, Math.min(1, Number(ratio) || 0));
    },
    mute(value) {
      muted = !!value;
      if (ctx) output.gain.setTargetAtTime(muted ? 0 : .86, ctx.currentTime, .012);
    },
    pause(value) {
      paused = !!value;
      // Menu feedback remains audible with the score paused.
      if (ctx) music.gain.setTargetAtTime(paused ? 0 : 1, ctx.currentTime, .046);
    }
  };
})();
