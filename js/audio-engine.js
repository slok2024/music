/* SONORA Audio Engine — Tone.js real-sample instrument studio */
(function () {
  'use strict';
  const D = window.SONORA_DATA;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  class AudioEngine {
    constructor() {
      this.listeners = {};
      this.buffers = {};        // sampleKey -> { midi: AudioBuffer }
      this.loadPromises = {};
      this.setProgress = {};
      this.samplers = {};       // sampleKey -> Tone.Sampler (interactive guitar samplers share chains)
      this.backingSamplers = {}; // separate instances so releases never cut user-held notes
      this.autoSamplers = {};   // samplers dedicated to demo & recorded playback (independently mutable)
      this.autoLiveSources = new Set(); // every ToneBufferSource ever spawned by auto/backing samplers

      this.pianoPreset = D.PIANO_PRESETS[0];
      this.guitarPreset = D.GUITAR_PRESETS[0];
      this.currentGuitarSample = 'guitar-acoustic';

      this.pianoVoices = new Map();   // midi -> Set(token)
      this.pianoSustained = new Set();
      this.sustainLatch = false;
      this.sustainMomentary = false;
      this.sustainActive = false;
      this.guitarRinging = new Array(6).fill(null);
      this._gStrSeq = 0;

      this.strumMs = 32;
      this.palmMute = false;
      this.userVelocity = 0.82;

      this.recording = false;
      this.recordStart = 0;
      this.recordedEvents = [];
      this.recPending = new Map();
      this.recTimers = new Map();
      this.recordedAudioUrl = null;
      this.mediaRecorder = null;
      this.mediaChunks = [];

      this.isPlayingRecording = false;
      this.recPlaybackTimers = [];
      this.loopRecording = false;

      this.metroOnly = false;
      this.backingActive = false;
      this.metroEnabled = false;
      this.transportId = null;
      this.totalStep = 0;
      this.backingConfig = null;

      this._built = false;
      this._tokenSeq = 1;
    }

    on(event, fn) {
      (this.listeners[event] || (this.listeners[event] = [])).push(fn);
      return this;
    }

    emit(event, payload) {
      const list = this.listeners[event];
      if (list) list.forEach(fn => { try { fn(payload); } catch (e) { console.error(e); } });
    }

    init() {
      if (this._built) return;
      this._built = true;
      const T = window.Tone;
      this.rawCtx = T.getContext().rawContext;

      // Master chain: mix -> compressor -> limiter -> master gain -> speakers
      this.compressor = new T.Compressor({ threshold: -14, ratio: 3, attack: 0.006, release: 0.22 });
      this.limiter = new T.Limiter(-1.2);
      this.masterGain = new T.Gain(0.85);
      this.compressor.connect(this.limiter);
      this.limiter.connect(this.masterGain);
      this.masterGain.toDestination();

      this.waveAnalyser = new T.Analyser('waveform', 2048);
      this.fftAnalyser = new T.Analyser('fft', 128);
      this.masterGain.connect(this.waveAnalyser);
      this.masterGain.connect(this.fftAnalyser);

      this.streamDest = this.rawCtx.createMediaStreamDestination();
      this.masterGain.output.connect(this.streamDest);

      // Dry bus & studio effect returns (send/return architecture keeps dry tone clear)
      this.dryBus = new T.Gain(1).connect(this.compressor);

      this.reverb = new T.Reverb({ decay: 3.4, preDelay: 0.025, wet: 1 });
      this.reverbReturn = new T.Gain(0.34).connect(this.compressor);
      this.reverb.connect(this.reverbReturn);
      this.reverb.ready.then(() => this.emit('reverbready', true)).catch(() => {});

      this.delay = new T.FeedbackDelay({ delayTime: 0.3, feedback: 0.25, wet: 1 });
      this.delayReturn = new T.Gain(0.05).connect(this.compressor);
      this.delay.connect(this.delayReturn);
      this.delayReturn.connect(this.reverb);

      // Piano chain
      this.pianoInput = new T.Gain(1);
      this.pianoFilter = new T.Filter({ type: 'lowpass', frequency: 18500, rolloff: -12, Q: 0.7 });
      this.pianoTremolo = new T.Tremolo({ frequency: 4.5, depth: 0.45, wet: 0 }).start();
      this.pianoChorus = new T.Chorus({ frequency: 1.5, delayTime: 4, depth: 0.45, wet: 0 }).start();
      this.pianoGain = new T.Gain(this.pianoPreset.gain);
      this.pianoInput.chain(this.pianoFilter, this.pianoTremolo, this.pianoChorus, this.pianoGain);
      this.pianoGain.connect(this.dryBus);
      this.pianoGain.connect(this.reverb);
      this.pianoGain.connect(this.delay);

      // Guitar chain
      this.guitarInput = new T.Gain(1);
      this.guitarFilter = new T.Filter({ type: 'lowpass', frequency: 12500, rolloff: -12, Q: 0.8 });
      this.guitarDist = new T.Distortion({ distortion: 0.4, oversample: '2x', wet: 0 });
      this.guitarChorus = new T.Chorus({ frequency: 1.4, delayTime: 4, depth: 0.5, wet: 0 }).start();
      this.guitarGain = new T.Gain(this.guitarPreset.gain);
      this.guitarInput.chain(this.guitarFilter, this.guitarDist, this.guitarChorus, this.guitarGain);
      this.guitarGain.connect(this.dryBus);
      this.guitarGain.connect(this.reverb);
      this.guitarGain.connect(this.delay);

      // Dedicated backing channels (clean acoustic / soft piano for duet backing)
      this.backingGain = new T.Gain(0.5).connect(this.dryBus);
      this.backingGain.connect(this.reverb);

      // Automation buses isolate demo & playback audio from live user performance
      this.autoPianoBus = new T.Gain(1).connect(this.pianoInput);
      this.autoGuitarBus = new T.Gain(1).connect(this.guitarInput);
      this.autoBackingBus = new T.Gain(1).connect(this.backingGain);
      this._autoBusRestoreTimer = null;

      // Metronome & muted string percussive click
      this.metroGain = new T.Gain(0.42).connect(this.compressor);
      this.metroSynth = new T.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.001, decay: 0.045, sustain: 0, release: 0.02 },
      }).connect(this.metroGain);

      this.muteFilter = new T.Filter({ type: 'bandpass', frequency: 1150, Q: 1.3 });
      this.muteSynth = new T.NoiseSynth({
        noise: { type: 'pink' },
        envelope: { attack: 0.001, decay: 0.036, sustain: 0, release: 0.01 },
      });
      this.muteSynth.chain(this.muteFilter, this.guitarInput);

      this.applyPianoPreset('grand', false);
      this.applyGuitarChain('acoustic', false);

      T.getContext().addEventListener?.('statechange', () => {
        this.emit('audiostate', T.getContext().state);
      });
    }

    get audioState() {
      return window.Tone ? window.Tone.getContext().state : 'suspended';
    }

    async unlock() {
      this.init();
      try { await window.Tone.start(); } catch (e) { console.warn(e); }
      this.emit('audiostate', this.audioState);
      return this.audioState === 'running';
    }

    // Load MP3s ourselves with real progress + decode once, then feed AudioBuffers into Tone.Sampler
    loadSampleSet(sampleKey, force) {
      if (this.buffers[sampleKey] && !force) return Promise.resolve(this.buffers[sampleKey]);
      if (this.loadPromises[sampleKey] && !force) return this.loadPromises[sampleKey];
      this.init();
      const map = D.SAMPLE_MAPS[sampleKey];
      if (!map) return Promise.reject(new Error('Unknown sample set: ' + sampleKey));

      const entries = Object.entries(map);
      const total = entries.length;
      const result = {};
      let loaded = 0;
      this.setProgress[sampleKey] = { loaded: 0, total };
      this.emit('loadprogress', { sampleKey, loaded: 0, total });

      const ctx = this.rawCtx;
      const decode = (arrayBuf) => new Promise((resolve, reject) => {
        const p = ctx.decodeAudioData(arrayBuf, resolve, reject);
        if (p && typeof p.then === 'function') p.then(resolve, reject);
      });

      const fetchOne = async (midi, file) => {
        const rel = 'samples/' + sampleKey + '/' + file;
        let lastErr = null;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const res = await fetch(rel, { cache: 'force-cache' });
            if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + file);
            const buf = await decode(await res.arrayBuffer());
            result[midi] = buf;
            loaded++;
            this.setProgress[sampleKey] = { loaded, total };
            this.emit('loadprogress', { sampleKey, loaded, total });
            return;
          } catch (err) {
            lastErr = err;
          }
        }
        throw lastErr;
      };

      const queue = [...entries];
      const hw = typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency || 4) : 4;
      const workerCount = hw <= 4 ? 4 : 6;
      const workers = Array.from({ length: workerCount }, async () => {
        while (queue.length) {
          const [midi, file] = queue.shift();
          await fetchOne(midi, file);
        }
      });

      const p = Promise.all(workers).then(() => {
        this.buffers[sampleKey] = result;
        const T = window.Tone;
        const urls = {};
        Object.keys(result).forEach(m => { urls[m] = result[m]; });

        // Main interactive sampler for this sample set
        const release = sampleKey === 'piano' ? this.pianoPreset.release : 0.22;
        const attack = sampleKey === 'piano' ? this.pianoPreset.attack : 0.003;
        const s = new T.Sampler({ urls, attack, release, curve: 'exponential' });
        s.connect(sampleKey === 'piano' ? this.pianoInput : this.guitarInput);
        this.samplers[sampleKey] = s;

        // Dedicated backing sampler (shares decoded buffers, zero extra memory download)
        const bs = new T.Sampler({ urls, attack: attack || 0.003, release: 0.35, curve: 'exponential' });
        bs.connect(this.autoBackingBus);
        this._trackAutoSources(bs);
        this.backingSamplers[sampleKey] = bs;

        // Dedicated automated-melody sampler routed through current instrument FX but own mute bus
        const autoS = new T.Sampler({ urls, attack: attack || 0.003, release: release || 0.3, curve: 'exponential' });
        autoS.connect(sampleKey === 'piano' ? this.autoPianoBus : this.autoGuitarBus);
        this._trackAutoSources(autoS);
        this.autoSamplers[sampleKey] = autoS;

        this.emit('samplesready', { sampleKey });
        this.emit('loadprogress', { sampleKey, loaded: total, total });
        return result;
      }).catch(err => {
        delete this.loadPromises[sampleKey];
        this.emit('loaderror', { sampleKey, message: String(err && err.message || err) });
        throw err;
      });
      this.loadPromises[sampleKey] = p;
      return p;
    }

    isSampleLoaded(sampleKey) {
      return !!this.buffers[sampleKey];
    }

    pianoSampler() { return this.samplers.piano; }
    guitarSampler() {
      return this.samplers[this.currentGuitarSample] || this.samplers['guitar-acoustic'] || null;
    }

    // ---------- Presets & FX ----------
    applyPianoPreset(id, applyMix = true) {
      this.init();
      const p = D.PIANO_PRESETS.find(x => x.id === id) || D.PIANO_PRESETS[0];
      this.pianoPreset = p;
      const now = window.Tone.now();
      this.pianoFilter.frequency.setTargetAtTime(p.filter, now, 0.06);
      this.pianoChorus.wet.setTargetAtTime(p.chorus, now, 0.08);
      this.pianoTremolo.wet.setTargetAtTime(p.tremolo, now, 0.08);
      this.pianoGain.gain.setTargetAtTime(p.gain, now, 0.08);
      const ps = this.samplers.piano;
      if (ps) { ps.attack = p.attack; ps.release = p.release; }
      if (applyMix) this.setSpace(p.reverb, p.delay);
    }

    applyGuitarChain(id, applyMix = true) {
      this.init();
      const p = D.GUITAR_PRESETS.find(x => x.id === id) || D.GUITAR_PRESETS[0];
      this.guitarPreset = p;
      this.currentGuitarSample = p.sampleKey;
      const now = window.Tone.now();
      this.guitarFilter.frequency.setTargetAtTime(p.filter, now, 0.06);
      this.guitarDist.wet.setTargetAtTime(p.dist, now, 0.08);
      this.guitarDist.distortion = p.dist > 0 ? 0.55 : 0.3;
      this.guitarChorus.wet.setTargetAtTime(p.chorus, now, 0.08);
      this.guitarGain.gain.setTargetAtTime(p.gain, now, 0.08);
      if (applyMix) this.setSpace(p.reverb, p.delay);
    }

    setSpace(reverbAmount, delayAmount) {
      this.init();
      if (reverbAmount !== undefined && reverbAmount !== null) {
        this.reverbReturn.gain.setTargetAtTime(clamp(reverbAmount, 0, 1) * 0.85, window.Tone.now(), 0.08);
      }
      if (delayAmount !== undefined && delayAmount !== null) {
        this.delayReturn.gain.setTargetAtTime(clamp(delayAmount, 0, 1) * 0.5, window.Tone.now(), 0.08);
      }
    }

    setReverb(v) { this.setSpace(v, null); }
    setDelay(v) { this.setSpace(null, v); }

    setMasterVolume(percent) {
      this.init();
      const v = clamp(percent / 100, 0, 1.2);
      this.masterGain.gain.setTargetAtTime(v, window.Tone.now(), 0.04);
    }

    setBrightness(value) { // 0..1 -> 1.5kHz..19kHz log scale for current instrument chains
      this.init();
      const freq = 1500 * Math.pow(19000 / 1500, clamp(value, 0, 1));
      const now = window.Tone.now();
      this.pianoFilter.frequency.setTargetAtTime(Math.min(19500, freq * 1.15), now, 0.06);
      this.guitarFilter.frequency.setTargetAtTime(Math.min(16000, freq * 0.85), now, 0.06);
    }

    // ---------- Piano performance ----------
    _schedVisual(time, fn) {
      if (!time) { fn(); return; }
      const delayMs = Math.max(0, (time - window.Tone.now()) * 1000);
      setTimeout(fn, delayMs);
    }

    pianoNoteOn(midi, velocity, opts = {}) {
      this.init();
      const sampler = opts.backing ? this.backingSamplers.piano : this.pianoSampler();
      if (!sampler || !sampler.loaded) return false;
      midi = Math.round(midi);
      velocity = Number(velocity);
      const vel = Number.isFinite(velocity) ? clamp(velocity, 0.05, 1) : this.userVelocity;
      const note = D.midiToToneNote(midi);
      const startSec = opts.time != null ? opts.time : window.Tone.now();
      const t = opts.time != null ? opts.time : undefined;
      const token = opts.token || ('auto-' + (this._tokenSeq++));

      sampler.triggerAttack(note, t, vel);

      if (!opts.backing) {
        if (!this.pianoVoices.has(midi)) this.pianoVoices.set(midi, new Set());
        this.pianoVoices.get(midi).add(token);
        this._schedVisual(t, () => this.emit('noteOn', { instrument: 'piano', midi, token, vel }));
        if (this.recording && opts.record !== false) {
          const gm = this.pianoPreset.id === 'ep' ? 4 : 0; // GM: Acoustic Grand vs Electric Piano 1
          const meta = { instrument: 'piano', gmProgram: gm };
          if (opts.duration) {
            // Known exact duration -> commit closed event immediately, clamped later if user stops recording early
            this._recOneShot('p:' + midi, startSec, startSec + opts.duration, midi, vel, meta);
          } else {
            this._recStart('p:' + midi, startSec, midi, vel, meta);
          }
        }
      }

      if (opts.duration) {
        sampler.triggerRelease(note, startSec + opts.duration);
        if (!opts.backing) {
          setTimeout(() => {
            const set = this.pianoVoices.get(midi);
            if (set) { set.delete(token); if (!set.size) this.pianoVoices.delete(midi); }
            if (!set || !set.size) this.emit('noteOff', { instrument: 'piano', midi, token });
          }, Math.max(0, (startSec - window.Tone.now() + opts.duration) * 1000));
        }
      }
      return true;
    }

    pianoNoteOffToken(token) {
      for (const [midi, set] of [...this.pianoVoices.entries()]) {
        if (set.has(token)) {
          set.delete(token);
          this._maybeReleasePiano(midi);
        }
      }
    }

    pianoReleaseMidi(midi) {
      const set = this.pianoVoices.get(midi);
      if (set) {
        set.clear();
        this._maybeReleasePiano(midi);
      }
      if (this.recording) this._recStop('p:' + midi);
    }

    _maybeReleasePiano(midi) {
      const set = this.pianoVoices.get(midi);
      if (set && set.size) return;
      if (this.sustainActive) {
        this.pianoSustained.add(midi);
      } else {
        this.pianoSustained.delete(midi);
        const s = this.pianoSampler();
        if (s) s.triggerRelease(D.midiToToneNote(midi));
        this.emit('noteOff', { instrument: 'piano', midi });
      }
      if (this.recording) this._recStop('p:' + midi);
    }

    setSustainMomentary(down) {
      this.sustainMomentary = !!down;
      this._updateSustain();
    }

    toggleSustainLatch() {
      this.sustainLatch = !this.sustainLatch;
      this._updateSustain();
      return this.sustainLatch;
    }

    setSustainLatch(v) {
      this.sustainLatch = !!v;
      this._updateSustain();
    }

    _updateSustain() {
      const next = this.sustainLatch || this.sustainMomentary;
      const was = this.sustainActive;
      this.sustainActive = next;
      if (was && !next) {
        const notes = [...this.pianoSustained];
        this.pianoSustained.clear();
        const s = this.pianoSampler();
        if (s && notes.length) s.triggerRelease(notes.map(n => D.midiToToneNote(n)));
        notes.forEach(midi => {
          if (!this.pianoVoices.get(midi)?.size) {
            this.emit('noteOff', { instrument: 'piano', midi });
            if (this.recording) this._recStop('p:' + midi);
          }
        });
      }
      this.emit('sustain', { active: this.sustainActive, latch: this.sustainLatch });
    }

    releaseAllPiano() {
      const all = new Set([...this.pianoVoices.keys(), ...this.pianoSustained]);
      const s = this.pianoSampler();
      if (s) s.releaseAll();
      this.pianoVoices.clear();
      this.pianoSustained.clear();
      all.forEach(midi => this.emit('noteOff', { instrument: 'piano', midi }));
      if (this.recording) [...this.recPending.keys()].filter(k => k.startsWith('p:')).forEach(k => this._recStop(k));
    }

    // ---------- Guitar performance ----------
    _mutedClick(time, vel) {
      const t = time != null ? time : window.Tone.now();
      try { this.muteSynth.triggerAttackRelease(0.03, t, clamp(vel, 0.05, 0.8)); } catch (e) {}
    }

    guitarPluckString(stringIdx, absFret, velocity, opts = {}) {
      this.init();
      const sampler = opts.backing ? this.backingSamplers[this.guitarPreset.sampleKey] : this.guitarSampler();
      if (!sampler || !sampler.loaded) return false;
      stringIdx = clamp(stringIdx, 0, 5);
      absFret = clamp(Math.round(absFret), 0, 22);
      const midi = D.OPEN_MIDI[stringIdx] + absFret;
      const note = D.midiToToneNote(midi);
      velocity = Number(velocity);
      const vel = Number.isFinite(velocity) ? clamp(velocity, 0.05, 1) : this.userVelocity;
      const t = opts.time != null ? opts.time : window.Tone.now();
      const releaseTime = opts.time != null ? opts.time : undefined;

      if (!opts.backing) {
        // Release prior note on this string at its exact staggered time before attacking new one
        this.guitarReleaseString(stringIdx, { time: t });
        if (opts.palmMute || this.palmMute) {
          this._mutedClick(t, vel * 0.45);
        }
        sampler.triggerAttack(note, releaseTime, vel);
        const dur = (opts.palmMute || this.palmMute) ? 0.09 : opts.duration;
        if (dur) sampler.triggerRelease(note, t + dur);
        const seq = ++this._gStrSeq;
        const ringEntry = { midi, note, seq };
        this.guitarRinging[stringIdx] = ringEntry;
        this._schedVisual(t, () => this.emit('noteOn', { instrument: 'guitar', midi, stringIdx, absFret, vel, token: 'gs-' + stringIdx }));

        if (this.recording && opts.record !== false) {
          const gmMap = { nylon: 24, acoustic: 25, clean: 27, rock: 29 };
          const meta = { instrument: 'guitar', stringIdx, absFret, gmProgram: gmMap[this.guitarPreset.id] != null ? gmMap[this.guitarPreset.id] : 25 };
          if (dur) {
            // Finite articulation (palm mute / explicit duration) -> exact closed event
            this._recOneShot('gs:' + stringIdx, t, t + dur, midi, vel, meta);
          } else {
            // Rings naturally -> stays open until string is restruck, damped, or recording stops
            this._recStart('gs:' + stringIdx, t, midi, vel, meta);
          }
        }
      } else {
        sampler.triggerAttack(note, t, vel);
        const dur = opts.duration || 3.5;
        sampler.triggerRelease(note, t + dur);
      }
      return true;
    }

    // Release ONLY a single guitar string (optionally only if it currently sounds expectedMidi).
    // State & recording bookkeeping update synchronously; visual noteOff is aligned to audio time t.
    guitarReleaseString(stringIdx, opts = {}) {
      this.init();
      stringIdx = clamp(stringIdx, 0, 5);
      const s = this.guitarSampler();
      const t = opts.time != null ? opts.time : window.Tone.now();
      const entry = this.guitarRinging[stringIdx];
      if (entry && opts.expectedMidi != null && entry.midi !== opts.expectedMidi) return false;
      if (entry) {
        if (s) s.triggerRelease(entry.note, t);
        this.guitarRinging[stringIdx] = null;
        const mid = entry.midi;
        this._schedVisual(t, () => this.emit('noteOff', { instrument: 'guitar', stringIdx, midi: mid }));
      }
      if (this.recording) this._recStop('gs:' + stringIdx, t);
      return true;
    }

    guitarStrum(voicing, capo, direction, vel, opts = {}) {
      // voicing: array[6] of relative fret number or null (muted), ordered string 6 (idx0) -> string 1 (idx5)
      const dir = direction >= 0 ? 1 : -1;
      const order = dir > 0 ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
      const indices = opts.onlyStrings
        ? order.filter(i => opts.onlyStrings.includes(i))
        : order;
      const t = opts.time != null ? opts.time : window.Tone.now();
      const spreadSec = ((opts.strumMs != null ? opts.strumMs : this.strumMs) / 1000) * (opts.spread || 1);

      // Do NOT blanket-damp all strings at once (which raced with new plucks).
      // Strings being plucked are re-articulated at their own staggered times inside guitarPluckString;
      // only strings that are skipped or muted in this chord are damped at strum start.
      if (!opts.noDamp && !opts.backing) {
        for (let s = 0; s < 6; s++) {
          if (!this.guitarRinging[s]) continue;
          const inIndices = indices.includes(s);
          const f = voicing ? voicing[s] : 0;
          if (!inIndices || f === null || f === undefined || f < 0) {
            this.guitarReleaseString(s, { time: t });
          }
        }
      }

      vel = vel == null ? (opts.vel || this.userVelocity) : vel;
      indices.forEach((s, k) => {
        const f = voicing ? voicing[s] : 0;
        const st = t + k * spreadSec;
        if (f === null || f === undefined || f < 0) {
          if (!opts.backing) this.guitarReleaseString(s, { time: st }); // fretting hand mutes "x" strings
          if (opts.mutedClicks !== false && vel > 0.62) this._mutedClick(st, vel * 0.2);
          this._schedVisual(st, () => this.emit('stringVisual', { stringIdx: s, vel: vel * 0.4, muted: true }));
          return;
        }
        const accent = 1 - Math.abs(k - (indices.length - 1) / 2) * 0.035;
        this.guitarPluckString(s, f + (capo || 0), vel * accent, {
          time: st,
          palmMute: opts.palmMute,
          duration: opts.duration,
          backing: opts.backing,
          record: opts.record,
        });
      });
    }

    guitarPluckNums(nums, voicing, capo, vel, opts = {}) {
      // nums: guitar string numbers 1..6, or 'bass' (first non-muted low string)
      const bassIdx = (() => {
        for (let i = 0; i < 6; i++) if (voicing && voicing[i] !== null && voicing[i] >= 0) return i;
        return 0;
      })();
      let bassUsed = false;
      const t = opts.time != null ? opts.time : window.Tone.now();
      nums.forEach((n, idx) => {
        let s;
        if (n === 'bass') s = bassIdx;
        else s = 6 - Number(n); // guitar string number (1 high E .. 6 low E) -> index 5..0
        s = clamp(s, 0, 5);
        const nt = opts.spread && nums.length > 1 ? t + idx * (opts.spread / 1000) : t;
        const f = voicing && voicing[s] != null ? voicing[s] : (opts.fallbackFret || 0);
        const localVel = Array.isArray(opts.vels) ? opts.vels[idx % opts.vels.length] : vel;
        this.guitarPluckString(s, f + (capo || 0), (vel || 0.8) * (localVel || 1), {
          time: nt,
          backing: opts.backing,
          palmMute: opts.palmMute,
          duration: opts.duration,
          record: opts.record,
        });
      });
    }

    dampGuitar(opts = {}) {
      const s = this.guitarSampler();
      const t = opts.time != null ? opts.time : window.Tone.now();
      // Snapshot the exact sequence IDs being damped right now.
      const snap = this.guitarRinging.map(x => x ? { seq: x.seq, note: x.note } : null);
      const notes = snap.filter(Boolean).map(x => x.note);
      if (s && notes.length) s.triggerRelease(notes, t);

      // Synchronously close recording for slots we still own; never wipe newer slots later.
      if (this.recording) {
        snap.forEach((entry, i) => {
          if (entry && this.guitarRinging[i] && this.guitarRinging[i].seq === entry.seq) {
            this._recStop('gs:' + i, t);
          }
        });
      }

      this._schedVisual(t, () => {
        snap.forEach((entry, i) => {
          if (!entry) return;
          const cur = this.guitarRinging[i];
          // Guard against clearing a newer pluck that happened after this damp was scheduled
          if (cur && cur.seq !== entry.seq) return;
          if (cur && cur.seq === entry.seq) this.guitarRinging[i] = null;
          this.emit('noteOff', { instrument: 'guitar', stringIdx: i });
        });
      });
    }

    // ---------- Transport, metronome, rhythm & chord progression ----------
    setBpm(bpm) {
      const T = window.Tone;
      this.init();
      T.getTransport().bpm.value = clamp(bpm, 40, 220);
    }

    get bpm() {
      return this._built ? window.Tone.getTransport().bpm.value : 88;
    }

    setMetroEnabled(on) {
      this.metroEnabled = !!on;
      this._syncTransportLoop();
      return this.metroEnabled;
    }

    startBacking(config) {
      // config: { progression: [{root, quality}], pattern, beatsPerChord, transpose, capo, instrument }
      this.init();
      this.backingConfig = { ...config };
      this.backingActive = true;
      this._syncTransportLoop();
    }

    stopBacking() {
      this.backingActive = false;
      this._syncTransportLoop();
      if (this.backingConfig?.instrument === 'guitar') this.dampGuitar();
    }

    _syncTransportLoop() {
      const T = window.Tone;
      this.init();
      const transport = T.getTransport();
      const shouldRun = this.backingActive || this.metroEnabled;

      if (!shouldRun) {
        transport.stop();
        transport.cancel();
        this.transportId = null;
        this.totalStep = 0;
        this.emit('backingState', { active: false, step: -1 });
        this.emit('metroTick', { step: -1 });
        return;
      }

      if (this.transportId !== null) {
        transport.clear(this.transportId);
        this.transportId = null;
      }
      this.totalStep = 0;
      const self = this;
      this.transportId = transport.scheduleRepeat(function (time) {
        const step = self.totalStep % 16;
        const draw = T.getDraw();

        // Metronome click on quarter notes
        if (self.metroEnabled && step % 4 === 0) {
          const accent = step === 0;
          self.metroSynth.triggerAttackRelease(accent ? 'C6' : 'A5', 0.035, time, accent ? 0.75 : 0.45);
          draw.schedule(() => self.emit('metroTick', { step: step / 4 }), time);
        }

        if (self.backingActive && self.backingConfig) {
          const cfg = self.backingConfig;
          const stepsPerChord = (cfg.beatsPerChord || 4) * 4;
          const progLen = Math.max(1, cfg.progression.length);
          if (self.totalStep % stepsPerChord === 0) {
            const idx = Math.floor(self.totalStep / stepsPerChord) % progLen;
            const prevIdx = cfg.currentChordIndex;
            cfg.currentChordIndex = idx;
            if (prevIdx !== undefined && prevIdx !== idx && cfg.instrument === 'guitar') {
              // Gentle hand-mute right before new chord
              self._schedGuitarDampAt(time, 0.06);
            }
            draw.schedule(() => {
              self.emit('backingChord', { index: idx, item: cfg.progression[idx] });
            }, time);
          }

          const chordItem = cfg.progression[cfg.currentChordIndex || 0] || cfg.progression[0];
          if (chordItem && self._stepMatchesPattern(cfg.pattern, step)) {
            self._schedulePatternEvent(cfg, step, time, chordItem);
          }
        }

        if (self.backingActive) {
          draw.schedule(() => self.emit('rhythmStep', { step }), time);
        }
        self.totalStep++;
      }, '16n');

      transport.bpm.value = transport.bpm.value || 88;
      transport.start('+0.03');
      this.emit('backingState', { active: this.backingActive });
    }

    _schedGuitarDampAt(time, offset) {
      const s = this.guitarSampler();
      if (!s) return;
      const notes = this.guitarRinging.filter(Boolean).map(x => x.note);
      if (notes.length) s.triggerRelease(notes, Math.max(window.Tone.now(), time - offset));
    }

    _stepMatchesPattern(pattern, step) {
      if (!pattern) return false;
      if (pattern.kind === 'strum') return pattern.events.some(e => e.s === step);
      if (pattern.kind === 'pluck') return step % 2 === 0 && Math.floor(step / 2) < pattern.nums.length;
      return false;
    }

    _schedulePatternEvent(cfg, step, time, chordItem) {
      const pattern = cfg.pattern;
      const rootPc = (chordItem.root + (cfg.transpose || 0) + 120) % 12;
      const quality = chordItem.quality;
      const transposeSemitones = cfg.transpose || 0;
      const voicingRel = D.getFingering(rootPc, quality).frets;
      const vel = (cfg.velocity || 0.8);

      if (cfg.instrument === 'guitar') {
        if (pattern.kind === 'strum') {
          pattern.events.filter(e => e.s === step).forEach(e => {
            this.guitarStrum(voicingRel, cfg.capo || 0, e.dir, vel * e.vel, {
              time,
              spread: e.spread,
              strumMs: this.strumMs,
              backing: false,
              record: false,
              noDamp: e.dir < 0 || e.s !== 0, // only hand-damp on downbeats
              mutedClicks: true,
            });
          });
          if (step === 0) {
            // Schedule backing visual downstrum feedback on fretboard
          }
        } else if (pattern.kind === 'pluck') {
          const idx = Math.floor(step / 2);
          const n = pattern.nums[idx];
          this.guitarPluckNums([n], voicingRel, cfg.capo || 0, vel, {
            time, backing: false, record: false, vels: [pattern.vel[idx] || 0.7],
          });
        }
      } else {
        // Piano accompaniment: voicing in octave 3
        const notes = D.chordNotes(rootPc, quality, 3);
        if (pattern.kind === 'strum') {
          pattern.events.filter(e => e.s === step).forEach(e => {
            const seq = e.dir > 0 ? notes : [...notes].reverse();
            seq.forEach((m, i) => {
              this.pianoNoteOn(m, vel * e.vel * 0.75, {
                time: time + i * (this.strumMs / 1000) * 0.8 * (e.spread || 1),
                duration: 1.4, backing: true,
              });
            });
          });
        } else if (pattern.kind === 'pluck') {
          const idx = Math.floor(step / 2);
          // Map guitar string selection to chord tones: bass -> lowest, higher strings -> higher chord tones
          const n = pattern.nums[idx];
          const m = n === 'bass' ? notes[0]
            : (Number(n) <= 2 ? notes[notes.length - 1]
              : Number(n) === 3 ? notes[Math.min(1, notes.length - 1)]
                : notes[Math.min(2, notes.length - 1)]);
          this.pianoNoteOn(m, vel * (pattern.vel[idx] || 0.7) * 0.8, {
            time, duration: 1.1, backing: true,
          });
        }
      }
    }

    stopTransportAll() {
      this.backingActive = false;
      this.metroEnabled = false;
      const T = window.Tone;
      if (T) {
        const tr = T.getTransport();
        tr.stop();
        tr.cancel();
      }
      this.transportId = null;
      this.totalStep = 0;
      this.emit('backingState', { active: false, step: -1 });
      this.emit('metroTick', { step: -1 });
    }

    // ---------- Recording & MIDI / Audio export ----------
    // All recording timestamps are based on exact AudioContext time (Tone.now()),
    // never on delayed setTimeout callback wall time.
    _recStart(key, startTimeSec, midi, vel, meta) {
      if (!this.recording) return;
      const sSec = startTimeSec != null ? startTimeSec : window.Tone.now();
      if (this.recPending.has(key)) this._recStop(key, sSec);
      this.recPending.set(key, { startSec: sSec, midi, vel, ...meta });
    }

    _recStop(key, endTimeSec) {
      const item = this.recPending.get(key);
      if (!item) return;
      this.recPending.delete(key);
      const eSec = endTimeSec != null ? endTimeSec : window.Tone.now();
      this._commitRecordedEvent(item, item.startSec, eSec);
    }

    _recOneShot(key, startTimeSec, endTimeSec, midi, vel, meta) {
      if (!this.recording) return;
      // Replace any dangling open note with the same key first
      if (this.recPending.has(key)) this._recStop(key, startTimeSec);
      this._commitRecordedEvent({ midi, vel, ...meta }, startTimeSec, endTimeSec);
    }

    _commitRecordedEvent(item, startSec, endSec) {
      const tMs = Math.max(0, (startSec - this.recordStart) * 1000);
      const endMs = Math.max(tMs + 50, (endSec - this.recordStart) * 1000);
      const dur = endMs - tMs;
      this.recordedEvents.push({
        t: Math.round(tMs * 10) / 10,
        dur: Math.round(dur * 10) / 10,
        midi: item.midi,
        vel: item.vel,
        instrument: item.instrument || 'piano',
        stringIdx: item.stringIdx,
        absFret: item.absFret,
        gmProgram: item.gmProgram,
      });
      this.recordedEvents.sort((a, b) => a.t - b.t);
    }

    startRecording() {
      this.init();
      this.clearRecording(false);
      this.recording = true;
      this.recordStart = window.Tone.now();
      this.mediaChunks = [];
      if (this.recordedAudioUrl) { URL.revokeObjectURL(this.recordedAudioUrl); this.recordedAudioUrl = null; }
      try {
        if (window.MediaRecorder && this.streamDest) {
          const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(m => MediaRecorder.isTypeSupported(m)) || '';
          this.mediaRecorder = new MediaRecorder(this.streamDest.stream, mime ? { mimeType: mime } : undefined);
          this.mediaRecorder.ondataavailable = e => { if (e.data && e.data.size) this.mediaChunks.push(e.data); };
          this.mediaRecorder.onstop = () => {
            if (this.mediaChunks.length) {
              const blob = new Blob(this.mediaChunks, { type: this.mediaRecorder.mimeType || 'audio/webm' });
              this.recordedAudioUrl = URL.createObjectURL(blob);
              this.audioBlobType = blob.type;
              this.emit('audioRecorded', { url: this.recordedAudioUrl, type: blob.type });
            }
          };
          this.mediaRecorder.start(200);
        }
      } catch (e) {
        console.warn('MediaRecorder unavailable:', e);
        this.mediaRecorder = null;
      }
      this.emit('recordingState', { recording: true });
    }

    stopRecording() {
      if (!this.recording) return;
      const stopSec = window.Tone.now();
      [...this.recPending.keys()].forEach(k => this._recStop(k, stopSec));
      this.recording = false;
      // Clamp finite-duration notes to the recording stop boundary and drop notes starting after stop
      const stopMs = (stopSec - this.recordStart) * 1000;
      this.recordedEvents = this.recordedEvents
        .filter(ev => ev.t < stopMs)
        .map(ev => (ev.t + ev.dur > stopMs ? { ...ev, dur: Math.max(40, Math.round((stopMs - ev.t) * 10) / 10) } : ev))
        .sort((a, b) => a.t - b.t);
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        try { this.mediaRecorder.stop(); } catch (e) {}
      }
      this.emit('recordingState', { recording: false });
    }

    clearRecording(emit = true) {
      this.stopPlaybackRecording();
      this.recordedEvents = [];
      this.recPending.clear();
      this.recTimers.forEach(t => clearTimeout(t));
      this.recTimers.clear();
      if (this.recordedAudioUrl) { URL.revokeObjectURL(this.recordedAudioUrl); this.recordedAudioUrl = null; }
      if (emit) this.emit('recordingCleared', true);
    }

    playRecording(loop = false) {
      if (!this.recordedEvents.length || this.recording) return false;
      this.stopPlaybackRecording();
      this.isPlayingRecording = true;
      this.loopRecording = !!loop;
      const startCtx = window.Tone.now() + 0.05;

      const schedulePass = () => {
        if (!this.isPlayingRecording) return;
        let maxEnd = 0;
        this.recordedEvents.forEach((ev, idx) => {
          const delay = Math.max(0, (startCtx - window.Tone.now() + ev.t / 1000) * 1000);
          const durSec = Math.max(0.08, ev.dur / 1000);
          const id = setTimeout(() => {
            if (!this.isPlayingRecording) return;
            this.emit('recNoteOn', { midi: ev.midi, inst: ev.instrument, stringIdx: ev.stringIdx, absFret: ev.absFret });
            if (ev.instrument === 'guitar') {
              const sIdx = ev.stringIdx != null ? ev.stringIdx : 0;
              const f = ev.absFret != null ? ev.absFret : (ev.midi - D.OPEN_MIDI[sIdx]);
              this.autoGuitarNote(sIdx, f, ev.vel, { duration: Math.min(durSec, 1.5) });
            } else {
              this.autoPianoNote(ev.midi, ev.vel, { duration: durSec, token: 'rec-' + idx });
            }
          }, delay);
          this.recPlaybackTimers.push(id);
          maxEnd = Math.max(maxEnd, ev.t + ev.dur);
        });
        const endId = setTimeout(() => {
          if (!this.isPlayingRecording) return;
          if (this.loopRecording) { schedulePass(); }
          else { this.stopPlaybackRecording(); }
        }, maxEnd + 450);
        this.recPlaybackTimers.push(endId);
      };
      schedulePass();
      this.emit('recPlayback', { playing: true });
      return true;
    }

    stopPlaybackRecording() {
      const wasPlaying = this.isPlayingRecording;
      this.isPlayingRecording = false;
      this.recPlaybackTimers.forEach(id => clearTimeout(id));
      this.recPlaybackTimers = [];
      if (wasPlaying) this.silenceAutomation();
      this.emit('recPlayback', { playing: false });
    }

    downloadMIDI() {
      if (!this.recordedEvents.length) return;
      const blob = buildMidiBlob(this.recordedEvents);
      downloadBlob(blob, 'SONORA-演奏录音-' + timestampName() + '.mid');
    }

    downloadAudio() {
      if (!this.recordedAudioUrl) return;
      const ext = (this.audioBlobType || '').includes('mp4') ? 'm4a' : 'webm';
      const a = document.createElement('a');
      a.href = this.recordedAudioUrl;
      a.download = 'SONORA-音频录音-' + timestampName() + '.' + ext;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    // Track every leaf ToneBufferSource spawned by automated samplers.
    // Sampler.triggerRelease removes entries from _activeSources at schedule-time even when stop is far in the future,
    // so releaseAll() alone misses pre-scheduled demo notes. Keeping direct leaf references fixes that permanently.
    _trackAutoSources(sampler) {
      const set = this.autoLiveSources;
      const origAttack = sampler.triggerAttack.bind(sampler);
      sampler.triggerAttack = (notes, time, velocity) => {
        const before = new Set();
        sampler._activeSources.forEach(arr => arr.forEach(s => before.add(s)));
        const r = origAttack(notes, time, velocity);
        sampler._activeSources.forEach(arr => {
          arr.forEach(src => {
            if (!before.has(src) && !set.has(src)) {
              set.add(src);
              if (set.size > 1500) {
                const first = set.values().next().value;
                set.delete(first);
              }
            }
          });
        });
        return r;
      };
    }

    // Physically terminate every automated leaf source. Never restores or re-enables old sources.
    silenceAutomation() {
      this.init();
      const T = window.Tone;
      const now = T.now();
      this.autoLiveSources.forEach(src => {
        try {
          const g = src._gainNode && src._gainNode.gain;
          if (g) {
            g.cancelScheduledValues(now);
            g.setValueAtTime(g.value || 0.8, now);
            g.linearRampToValueAtTime(0, now + 0.015);
          }
        } catch (e) {}
        // Direct native Web Audio stop at +20ms overrides any future scheduled stop and prevents future starts.
        try { if (src._source) src._source.stop(now + 0.02); } catch (e) {}
        // Physically disconnect after the micro-fade so no signal can ever reach speakers again.
        const deadSrc = src;
        setTimeout(() => {
          try { deadSrc.disconnect(); } catch (e) {}
          setTimeout(() => { try { deadSrc.dispose(); } catch (e) {} }, 80);
        }, 30);
      });
      this.autoLiveSources.clear();

      [...Object.values(this.autoSamplers), ...Object.values(this.backingSamplers)].forEach(s => {
        try { if (s) s.releaseAll(now); } catch (e) {}
      });
      if (this._autoGuitarRinging) this._autoGuitarRinging = new Array(6).fill(null);
    }

    // Automated melody note on piano (demo / playback) through autoPianoBus
    autoPianoNote(midi, velocity, opts = {}) {
      this.init();
      const s = this.autoSamplers.piano;
      if (!s || !s.loaded) return false;
      midi = Math.round(midi);
      velocity = Number(velocity);
      const vel = Number.isFinite(velocity) ? clamp(velocity, 0.05, 1) : 0.75;
      const note = D.midiToToneNote(midi);
      const T = window.Tone;
      const t = opts.time != null ? opts.time : T.now();
      const token = opts.token || ('auto-p-' + (this._tokenSeq++));

      s.triggerAttack(note, t, vel);
      if (opts.duration) {
        s.triggerRelease(note, t + opts.duration);
        const offMs = Math.max(0, (t - T.now() + opts.duration) * 1000);
        setTimeout(() => this.emit('noteOff', { instrument: 'piano', midi, token }), offMs);
      }
      this._schedVisual(opts.time, () => this.emit('noteOn', { instrument: 'piano', midi, token, vel }));
      return true;
    }

    // Automated melody note on guitar (demo / playback) through autoGuitarBus
    autoGuitarNote(stringIdx, absFret, velocity, opts = {}) {
      this.init();
      const sampleKey = opts.sampleKey || this.guitarPreset.sampleKey;
      const s = this.autoSamplers[sampleKey];
      if (!s || !s.loaded) return false;
      stringIdx = clamp(stringIdx, 0, 5);
      absFret = clamp(Math.round(absFret), 0, 22);
      const midi = D.OPEN_MIDI[stringIdx] + absFret;
      const note = D.midiToToneNote(midi);
      velocity = Number(velocity);
      const vel = Number.isFinite(velocity) ? clamp(velocity, 0.05, 1) : 0.75;
      const T = window.Tone;
      const t = opts.time != null ? opts.time : T.now();

      if (!this._autoGuitarRinging) this._autoGuitarRinging = new Array(6).fill(null);
      const prev = this._autoGuitarRinging[stringIdx];
      if (prev) s.triggerRelease(prev.note, t);
      s.triggerAttack(note, t, vel);
      if (opts.duration) s.triggerRelease(note, t + opts.duration);
      this._autoGuitarRinging[stringIdx] = { midi, note };

      const token = 'auto-gs-' + (this._tokenSeq++);
      this._schedVisual(opts.time, () => this.emit('noteOn', { instrument: 'guitar', midi, stringIdx, absFret, vel, token }));
      return true;
    }

    panic() {
      this.releaseAllPiano();
      this.dampGuitar();
      this.silenceAutomation();
      Object.values(this.samplers).forEach(s => { try { s.releaseAll(); } catch (e) {} });
    }

    getWaveform() { return this._built ? this.waveAnalyser.getValue() : null; }
    getSpectrum() { return this._built ? this.fftAnalyser.getValue() : null; }
  }

  function tokenToMidiFallback() { return null; }
  function timestampName() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  // Standard MIDI File (Format 1 multi-track) builder:
  // Track 0 = tempo/time-signature conductor track; tracks 1..N = separate GM programs & MIDI channels
  // so piano, nylon/steel/clean/overdrive guitar import into DAWs with their proper instrument patches.
  function buildMidiBlob(events) {
    const ticksPerBeat = 480;
    const ticksPerMs = (120 / 60) * ticksPerBeat / 1000; // 120 BPM reference clock -> 0.96 ticks/ms
    const GM_NAMES = {
      0: 'Acoustic Grand Piano', 4: 'Electric Piano 1',
      24: 'Acoustic Guitar Nylon', 25: 'Acoustic Guitar Steel',
      26: 'Electric Guitar Jazz', 27: 'Electric Guitar Clean',
      29: 'Electric Guitar Overdriven', 30: 'Electric Guitar Distortion',
    };
    const vlq = (n) => {
      const bytes = [n & 0x7F];
      n >>= 7;
      while (n > 0) { bytes.unshift((n & 0x7F) | 0x80); n >>= 7; }
      return bytes;
    };
    const encoder = new TextEncoder();
    const trackChunk = (body) => {
      const len = body.length;
      return new Uint8Array([
        0x4D, 0x54, 0x72, 0x6B,
        (len >>> 24) & 0xFF, (len >>> 16) & 0xFF, (len >>> 8) & 0xFF, len & 0xFF,
        ...body,
      ]);
    };
    const metaTrackName = (out, name) => {
      const nb = Array.from(encoder.encode(name));
      out.push(0x00, 0xFF, 0x03, ...vlq(nb.length), ...nb);
    };

    // Track 0: Conductor / Tempo / Time signature
    const tempoTrack = [];
    metaTrackName(tempoTrack, 'SONORA Conductor');
    tempoTrack.push(0x00, 0xFF, 0x51, 0x03, 0x07, 0xA1, 0x20); // 500000 us/quarter = 120 BPM
    tempoTrack.push(0x00, 0xFF, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08); // 4/4
    tempoTrack.push(0x00, 0xFF, 0x2F, 0x00);

    // Group note events by timbre (gmProgram + family) so each track has a single clean program
    const groups = new Map();
    events.forEach(ev => {
      const midi = Math.round(ev.midi);
      if (!Number.isFinite(midi) || midi < 0 || midi > 127) return;
      const isG = ev.instrument === 'guitar';
      const prog = Number.isInteger(ev.gmProgram) ? clamp(ev.gmProgram, 0, 127) : (isG ? 25 : 0);
      const key = (isG ? 'g' : 'p') + ':' + prog;
      if (!groups.has(key)) groups.set(key, { prog, isG, items: [] });
      groups.get(key).items.push(ev);
    });

    const channelTracks = [];
    let nextChannel = 0;
    for (const group of groups.values()) {
      let ch = nextChannel++;
      if (ch === 9) ch = nextChannel++; // skip GM percussion channel 10 (index 9)
      ch = ch % 16;
      const raw = [];
      group.items.forEach(ev => {
        const midi = Math.round(ev.midi);
        const t0 = Math.max(0, Math.round(ev.t * ticksPerMs));
        const t1 = Math.max(t0 + 1, Math.round((ev.t + ev.dur) * ticksPerMs));
        const vel = Math.max(1, Math.min(127, Math.round((ev.vel || 0.8) * 127)));
        raw.push({ tick: t0, order: 1, data: [0x90 | ch, midi, vel] });
        raw.push({ tick: t1, order: 0, data: [0x80 | ch, midi, 0] });
      });
      raw.sort((a, b) => a.tick - b.tick || a.order - b.order);

      const body = [];
      metaTrackName(body, (group.isG ? 'Guitar - ' : 'Piano - ') + (GM_NAMES[group.prog] || ('GM ' + (group.prog + 1))));
      body.push(0x00, 0xC0 | ch, group.prog); // Program Change on this track's channel
      let lastTick = 0;
      raw.forEach(ev => {
        body.push(...vlq(ev.tick - lastTick), ...ev.data);
        lastTick = ev.tick;
      });
      body.push(0x00, 0xFF, 0x2F, 0x00);
      channelTracks.push(trackChunk(body));
    }

    const chunks = [trackChunk(tempoTrack), ...channelTracks];
    const nTracks = chunks.length;
    const header = new Uint8Array([
      0x4D, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06,
      0x00, 0x01, // format 1 (multi-track, synchronous)
      (nTracks >> 8) & 0xFF, nTracks & 0xFF,
      (ticksPerBeat >> 8) & 0xFF, ticksPerBeat & 0xFF,
    ]);
    return new Blob([header, ...chunks], { type: 'audio/midi' });
  }

  window.SonoraEngine = new AudioEngine();
})();
