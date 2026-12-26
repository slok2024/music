/* SONORA Studio — UI, Interaction & Performance Controller */
(function () {
  'use strict';
  const D = window.SONORA_DATA;
  const engine = window.SonoraEngine;
  const $ = id => document.getElementById(id);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const STORAGE_KEY = 'sonora-studio-settings-v1';

  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { return {}; }
  })();

  const state = {
    instrument: saved.instrument === 'guitar' ? 'guitar' : 'piano',
    pianoPreset: saved.pianoPreset || 'grand',
    guitarPreset: saved.guitarPreset || 'acoustic',
    baseOctave: saved.baseOctave || 4,
    labelMode: saved.labelMode || 'both',
    pianoSize: 'fit',
    gMode: 'chord',
    capo: 0,
    palmMute: false,
    strumMs: saved.strumMs || 32,
    userVelocity: 0.82,
    fretLabelMode: 'chord',
    chordRoot: 0,
    chordQuality: 'maj',
    quickChords: D.QUICK_CHORDS.map(([n, q]) => ({ root: D.parseNote(n + '4') % 12, quality: q })),
    progPresetId: D.PROGRESSIONS[0].id,
    progression: D.PROGRESSIONS[0].chords.map(([n, q]) => ({ root: D.parseNote(n + '4') % 12, quality: q })),
    transpose: 0,
    beatsPerChord: 4,
    patternId: saved.patternId || 'folk',
    bpm: saved.bpm || 88,
    metroOn: false,
    grooveOn: false,
    currentChordIndex: 0,
    scaleHighlight: '',
    selectedSongId: D.DEMO_SONGS[0].id,
    demoSpeed: 1,
    duet: saved.duet !== false,
    recLoop: false,
    follow: { active: false, index: 0, steps: [], correct: 0 },
  };
  if (!D.PIANO_PRESETS.some(p => p.id === state.pianoPreset)) state.pianoPreset = 'grand';
  if (!D.GUITAR_PRESETS.some(p => p.id === state.guitarPreset)) state.guitarPreset = 'acoustic';
  if (!D.RHYTHM_PATTERNS.some(p => p.id === state.patternId)) state.patternId = 'folk';
  state.baseOctave = clamp(state.baseOctave, 1, 5);

  let saveTimer = null;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          instrument: state.instrument, pianoPreset: state.pianoPreset, guitarPreset: state.guitarPreset,
          baseOctave: state.baseOctave, labelMode: state.labelMode, strumMs: state.strumMs,
          bpm: state.bpm, patternId: state.patternId, duet: state.duet,
        }));
      } catch (e) {}
    }, 250);
  }

  // ---------- Toast ----------
  function toast(msg, duration = 2400) {
    const box = $('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s';
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  function setRangeFill(input) {
    const min = Number(input.min || 0), max = Number(input.max || 100), val = Number(input.value);
    input.style.setProperty('--fill', ((val - min) / (max - min) * 100).toFixed(1) + '%');
  }

  function flashBtn(el, ms = 140) {
    if (!el) return;
    el.classList.add('triggered');
    setTimeout(() => el.classList.remove('triggered'), ms);
  }

  // ---------- Music helpers ----------
  function effectiveChord() {
    const rootPc = (state.chordRoot + state.transpose + 120) % 12;
    const type = D.CHORD_TYPES.find(t => t.id === state.chordQuality) || D.CHORD_TYPES[0];
    return {
      baseRoot: state.chordRoot,
      rootPc,
      quality: state.chordQuality,
      type,
      label: D.chordLabel(rootPc, state.chordQuality),
      fingering: D.getFingering(rootPc, state.chordQuality),
    };
  }

  function pianoVoicingForChord(rootPc, quality) {
    let oct = 4;
    let base = 12 * (oct + 1) + rootPc;
    while (base > 64) { oct--; base -= 12; }
    while (base < 52) { oct++; base += 12; }
    return D.chordNotes(rootPc, quality, oct);
  }

  function identifyChord(midis) {
    if (!midis || midis.length < 2) return null;
    const pcs = [...new Set(midis.map(m => ((m % 12) + 12) % 12))].sort((a, b) => a - b);
    for (let r = 0; r < 12; r++) {
      for (const t of D.CHORD_TYPES) {
        const ints = [...new Set(t.intervals.map(i => (i % 12 + 12) % 12))].sort((a, b) => a - b);
        if (ints.length !== pcs.length) continue;
        const shifted = pcs.map(p => (p - r + 12) % 12).sort((a, b) => a - b);
        if (shifted.every((v, i) => v === ints[i])) {
          return D.spellPc(r, r) + t.suffix + '（' + t.cn + '）';
        }
      }
    }
    return null;
  }

  const NOTE_CN = { C: 'C', 'C♯': '升 C', 'E♭': '降 E', 'F♯': '升 F', 'A♭': '降 A', 'B♭': '降 B' };
  function updateNowPlaying(midi, extraText) {
    midi = Math.round(midi);
    const disp = D.midiToDisplay(midi);
    const pcDisp = disp.replace(/-?\d+$/, '');
    const oct = Math.floor(midi / 12) - 1;
    const freq = D.midiToFreq(midi);
    const sol = D.SOLFEGE[midi % 12];
    $('npNote').textContent = disp;
    $('npNote').classList.add('lit');
    clearTimeout(updateNowPlaying._t);
    updateNowPlaying._t = setTimeout(() => $('npNote').classList.remove('lit'), 380);
    let cn = sol + ' · ' + (NOTE_CN[pcDisp] || pcDisp) + ' · 第 ' + oct + ' 组';
    if (midi === 60) cn = '中央 C · Do';
    if (midi === 69) cn = '标准音 A · La';
    $('npNoteCn').textContent = cn;
    $('npFreq').textContent = freq.toFixed(2) + ' Hz';

    const lit = [...litPiano].map(Number);
    if (lit.length >= 2 && state.instrument === 'piano') {
      const ch = identifyChord(lit);
      $('npChord').textContent = ch ? '正在发声：' + ch : '正在叠加发声 ' + lit.length + ' 个音符';
    } else if (extraText) {
      $('npChord').textContent = extraText;
    } else {
      $('npChord').textContent = state.instrument === 'piano'
        ? '按 Space 踩延音踏板 · ← / → 移动键盘八度'
        : 'Space 下扫 · Shift+Space 上扫 · A S D F G H 快捷和弦';
    }
  }

  // ---------- Piano Keyboard UI ----------
  const MIN_MIDI = 36; // C2
  const MAX_MIDI = 96; // C7
  const whiteKeyEls = new Map();
  const blackKeyEls = new Map();
  const keyLabels = new Map();
  const keyIsBlack = new Set();
  const litPianoTokens = new Map(); // midi -> Set(token)
  let litPiano = new Set();
  let rollNotes = []; // { midi, start, end, token, vel, isUser }
  let rollWindowMs = 8000;
  let rollViewCenter = 60;
  const activePointers = new Map(); // pointerId -> { midi, token }
  const kbdHeld = new Map(); // code -> midi

  const SCALE_INTERVALS = {
    major: [0, 2, 4, 5, 7, 9, 11],
    pentatonic: [0, 2, 4, 7, 9],
    blues: [0, 3, 5, 6, 7, 10],
  };

  function getPianoCodeMap() {
    const map = new Map();
    const baseMidi = 12 * (state.baseOctave + 1);
    D.KEY_MAP_PIANO.forEach(item => {
      const midi = baseMidi + item.offset;
      map.set(item.code, { midi, label: item.label, isBlack: item.black });
    });
    return map;
  }

  function midiToKeyLabel() {
    const m = new Map();
    getPianoCodeMap().forEach(v => { if (!m.has(v.midi)) m.set(v.midi, v.label); });
    return m;
  }

  function buildPiano() {
    const wf = $('whiteKeys'), bf = $('blackKeys');
    wf.innerHTML = ''; bf.innerHTML = '';
    const whites = [];
    for (let m = MIN_MIDI; m <= MAX_MIDI; m++) {
      const isBlack = [1, 3, 6, 8, 10].includes(m % 12);
      if (isBlack) keyIsBlack.add(m); else whites.push(m);
    }
    const numWhites = whites.length;
    whites.forEach(m => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'white-key';
      btn.dataset.midi = m;
      btn.innerHTML = `<span class="scale-mark"></span><span class="key-label-stack"><span class="kbd-badge"></span><span class="note-caption"></span></span><span class="chord-dot"></span>`;
      wf.appendChild(btn);
      whiteKeyEls.set(m, btn);
      keyLabels.set(m, { kbd: btn.querySelector('.kbd-badge'), note: btn.querySelector('.note-caption') });
    });
    whites.forEach((wm, idx) => {
      // Check next semitone is a black key
      const bMidi = wm + 1;
      if (bMidi > MAX_MIDI || keyIsBlack.has(bMidi) === false) return;
      if (bMidi % 12 === 0) return; // C is white
      const nextIsWhite = whites[idx + 1] === wm + 2;
      if (!nextIsWhite) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'black-key';
      b.dataset.midi = bMidi;
      const bw = (100 / numWhites) * 0.62;
      const left = ((idx + 1) / numWhites) * 100;
      b.style.left = (left - bw / 2) + '%';
      b.style.width = bw + '%';
      b.innerHTML = `<span class="scale-mark"></span><span class="key-label-stack"><span class="kbd-badge"></span><span class="note-caption"></span></span><span class="chord-dot"></span>`;
      bf.appendChild(b);
      blackKeyEls.set(bMidi, b);
      keyLabels.set(bMidi, { kbd: b.querySelector('.kbd-badge'), note: b.querySelector('.note-caption') });
    });

    // Minimap octave ticks C2..C7
    const ticks = $('minimapTicks');
    ticks.innerHTML = '';
    for (let oct = 2; oct <= 7; oct++) {
      const s = document.createElement('span');
      s.textContent = 'C' + oct;
      s.className = 'octave-c';
      ticks.appendChild(s);
    }

    updatePianoLabels();
    updatePianoChordHighlight();
    updateScaleHighlight();

    // Pointer & glissando interaction
    const container = $('keysContainer');
    container.addEventListener('pointerdown', e => {
      const key = e.target.closest('.white-key, .black-key');
      if (!key) return;
      e.preventDefault();
      ensureAudio();
      const midi = Number(key.dataset.midi);
      const rect = key.getBoundingClientRect();
      const ratio = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      const vel = clamp(0.52 + ratio * 0.45, 0.35, 0.98);
      const token = 'ptr-' + e.pointerId;
      activePointers.set(e.pointerId, { midi, token });
      try { container.setPointerCapture(e.pointerId); } catch (err) {}
      playPianoInteractive(midi, vel, token);
    });
    container.addEventListener('pointermove', e => {
      const p = activePointers.get(e.pointerId);
      if (!p) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const key = el && el.closest ? el.closest('.white-key, .black-key') : null;
      if (!key || !key.closest('#keysContainer')) return;
      const midi = Number(key.dataset.midi);
      if (midi !== p.midi) {
        engine.pianoNoteOffToken(p.token);
        p.midi = midi;
        playPianoInteractive(midi, 0.72, p.token);
      }
    });
    const endPointer = e => {
      const p = activePointers.get(e.pointerId);
      if (!p) return;
      activePointers.delete(e.pointerId);
      engine.pianoNoteOffToken(p.token);
    };
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);

    // Minimap navigation
    let miniDrag = false;
    const miniJump = e => {
      const r = $('pianoMinimap').getBoundingClientRect();
      const ratio = clamp((e.clientX - r.left) / r.width, 0, 1);
      const sc = $('pianoScroll');
      sc.scrollLeft = ratio * sc.scrollWidth - sc.clientWidth / 2;
    };
    $('pianoMinimap').addEventListener('pointerdown', e => { miniDrag = true; miniJump(e); });
    window.addEventListener('pointermove', e => { if (miniDrag) miniJump(e); });
    window.addEventListener('pointerup', () => { miniDrag = false; });
    $('pianoScroll').addEventListener('scroll', updateMinimapWindow);
    window.addEventListener('resize', () => { updateMinimapWindow(); });
  }

  function updateMinimapWindow() {
    const sc = $('pianoScroll');
    const w = $('minimapWindow');
    if (!sc.scrollWidth) return;
    const ratioW = Math.min(1, sc.clientWidth / sc.scrollWidth);
    const maxScroll = Math.max(1, sc.scrollWidth - sc.clientWidth);
    const ratioL = (sc.scrollLeft / maxScroll) * (1 - ratioW);
    w.style.width = (ratioW * 100).toFixed(2) + '%';
    w.style.left = (ratioL * 100).toFixed(2) + '%';
  }

  function setPianoSize(mode) {
    state.pianoSize = mode;
    $$('#pianoSizeGroup button').forEach(b => b.classList.toggle('active', b.dataset.psize === mode));
    const cab = document.querySelector('.piano-cabinet');
    cab.style.width = '100%';
    cab.style.minWidth = mode === 'wide' ? '1420px' : mode === 'medium' ? '1060px' : '740px';
    requestAnimationFrame(() => { centerPiano(); updateMinimapWindow(); });
  }

  function centerPiano() {
    const target = whiteKeyEls.get(60); // C4
    const sc = $('pianoScroll');
    if (!target || !sc) return;
    const left = target.offsetLeft + target.offsetWidth / 2;
    sc.scrollLeft = Math.max(0, left - sc.clientWidth * 0.45);
    updateMinimapWindow();
  }

  function updatePianoLabels() {
    $('octaveLabel').textContent = 'C' + state.baseOctave;
    const lblMap = midiToKeyLabel();
    for (let m = MIN_MIDI; m <= MAX_MIDI; m++) {
      const refs = keyLabels.get(m);
      if (!refs) continue;
      const pc = m % 12;
      const oct = Math.floor(m / 12) - 1;
      const kbdText = lblMap.get(m) || '';
      refs.kbd.textContent = kbdText;
      refs.kbd.style.display = kbdText && (state.labelMode === 'both' || state.labelMode === 'keys') ? '' : 'none';
      let noteText = '';
      if (state.labelMode === 'both' || state.labelMode === 'notes') {
        noteText = pc === 0 ? 'C' + oct : D.DISPLAY_PCS[pc];
      } else if (state.labelMode === 'solfege') {
        noteText = D.SOLFEGE[pc].replace('♯', '#').replace('♯Do', 'Do♯');
      }
      refs.note.textContent = noteText;
      refs.note.style.display = noteText ? '' : 'none';
      refs.note.classList.toggle('octave-mark', pc === 0);
    }
    renderQwertyCheat();
  }

  function updatePianoChordHighlight() {
    const ec = effectiveChord();
    const voicing = pianoVoicingForChord(ec.rootPc, ec.quality);
    const set = new Set(voicing);
    for (let m = MIN_MIDI; m <= MAX_MIDI; m++) {
      const el = whiteKeyEls.get(m) || blackKeyEls.get(m);
      if (el) el.classList.toggle('chord-tone', set.has(m));
    }
  }

  function updateScaleHighlight() {
    const intervals = SCALE_INTERVALS[state.scaleHighlight];
    for (let m = MIN_MIDI; m <= MAX_MIDI; m++) {
      const el = whiteKeyEls.get(m) || blackKeyEls.get(m);
      if (el) el.classList.toggle('scale-key', !!(intervals && intervals.includes(m % 12)));
    }
  }

  function playPianoInteractive(midi, vel, token, extraText) {
    if (!engine.isSampleLoaded('piano')) {
      toast('钢琴采样正在加载，请稍候片刻…');
      engine.loadSampleSet('piano').then(() => updateStatusPill()).catch(() => {});
      return;
    }
    ensureAudio();
    engine.pianoNoteOn(midi, vel, { token });
    state.statsCount = (state.statsCount || 0) + 1;
    $('statNotes').textContent = state.statsCount;
    updateNowPlaying(midi, extraText);
  }

  // ---------- Fretboard UI ----------
  const NUM_FRETS = 15;
  const fretCells = new Map(); // "s_f" -> el
  const openCells = [];
  const openMarks = [];
  const stringLines = [];
  let overlayNodes = [];
  const activeFretByString = new Array(6).fill(null);
  const activeFretStamp = new Array(6).fill(0);
  const cellHasBadge = new Set();

  function buildFretboard() {
    const grid = $('fretboardGrid');
    grid.innerHTML = '';
    // Geometric fret spacing (12th root of 2 rule)
    const pos = n => 1 - Math.pow(2, -n / 12);
    const widths = [];
    for (let f = 1; f <= NUM_FRETS; f++) widths.push(pos(f) - pos(f - 1));
    const cols = ['52px', '36px', ...widths.map(w => (w * 1000).toFixed(2) + 'fr')];
    grid.style.gridTemplateColumns = cols.join(' ');

    // Fret numbers
    const corner = document.createElement('div');
    corner.className = 'fret-num';
    corner.style.cssText = 'grid-column:1;grid-row:1';
    grid.appendChild(corner);

    const openLabel = document.createElement('div');
    openLabel.className = 'open-col-label';
    openLabel.style.cssText = 'grid-column:2;grid-row:1';
    openLabel.textContent = '空弦';
    grid.appendChild(openLabel);

    for (let f = 1; f <= NUM_FRETS; f++) {
      const n = document.createElement('div');
      n.className = 'fret-num' + ([3, 5, 7, 9, 12, 15].includes(f) ? ' major' : '');
      n.style.cssText = `grid-column:${f + 2};grid-row:1`;
      n.textContent = f;
      grid.appendChild(n);
    }

    // Inlays (pearl dots embedded in wood, behind strings)
    [3, 5, 7, 9, 15].forEach(f => {
      const d = document.createElement('div');
      d.className = 'inlay';
      d.style.cssText = `grid-column:${f + 2};grid-row:2 / -1;--iy:50%`;
      grid.appendChild(d);
    });
    [27, 73].forEach(pct => {
      const d = document.createElement('div');
      d.className = 'inlay';
      d.style.cssText = `grid-column:${12 + 2};grid-row:2 / -1;--iy:${pct}%`;
      grid.appendChild(d);
    });

    // Open string column labels on left + string lines + nut + fret wires
    const openNames = ['E', 'A', 'D', 'G', 'B', 'E'];
    for (let s = 0; s < 6; s++) {
      const label = document.createElement('div');
      label.className = 'string-label';
      label.style.cssText = `grid-column:1;grid-row:${s + 2}`;
      label.innerHTML = `<span>${6 - s}${openNames[s]}</span><span class="s-key">${s + 1}</span>`;
      grid.appendChild(label);

      const line = document.createElement('div');
      line.className = 'string-line ' + (s < 3 ? 'wound' : 'plain');
      line.style.cssText = `grid-column:2 / -1;grid-row:${s + 2};--sth:${(4.4 - s * 0.58).toFixed(2)}px`;
      grid.appendChild(line);
      stringLines.push(line);

      const oc = document.createElement('button');
      oc.type = 'button';
      oc.className = 'open-cell';
      oc.style.cssText = `grid-column:2;grid-row:${s + 2}`;
      oc.dataset.s = s;
      oc.innerHTML = `<span class="live-dot"></span><span class="open-mark"></span>`;
      grid.appendChild(oc);
      openCells.push(oc);
      openMarks.push(oc.querySelector('.open-mark'));
    }

    const nut = document.createElement('div');
    nut.className = 'nut-bar';
    nut.style.gridColumn = '2 / 3';
    grid.appendChild(nut);

    for (let f = 1; f < NUM_FRETS; f++) {
      const w = document.createElement('div');
      w.className = 'fret-wire';
      w.style.gridColumn = `${f + 3} / span 1`;
      grid.appendChild(w);
    }

    // 90 interactive fret cells
    for (let f = 1; f <= NUM_FRETS; f++) {
      for (let s = 0; s < 6; s++) {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'fret-cell';
        c.style.cssText = `grid-column:${f + 2};grid-row:${s + 2}`;
        c.dataset.s = s;
        c.dataset.f = f;
        grid.appendChild(c);
        fretCells.set(s + '_' + f, c);
      }
    }

    // Pointer interactions on fretboard (click & drag for melody)
    let fbDown = false;
    let lastCellKey = null;
    const playCellAtEvent = (e, force) => {
      const cell = e.target.closest('.fret-cell, .open-cell');
      if (!cell || !cell.closest('#fretboardGrid')) {
        if (force) lastCellKey = null;
        return;
      }
      const key = cell.dataset.s + '_' + (cell.dataset.f || '0');
      if (key === lastCellKey) return;
      lastCellKey = key;
      const s = Number(cell.dataset.s);
      const isOpenCol = !cell.dataset.f;
      const f = cell.dataset.f ? Number(cell.dataset.f) : 0;
      playGuitarSingleNote(s, f, 0.8, isOpenCol);
    };
    $('fretboardGrid').addEventListener('pointerdown', e => {
      e.preventDefault();
      fbDown = true;
      lastCellKey = null;
      try { $('fretboardGrid').setPointerCapture(e.pointerId); } catch (err) {}
      playCellAtEvent(e, true);
    });
    $('fretboardGrid').addEventListener('pointermove', e => {
      const sCell = e.target.closest('.fret-cell, .open-cell');
      if (sCell) {
        const f = sCell.dataset.f ? Number(sCell.dataset.f) : 0;
        if (state.gMode === 'solo') {
          // Subtle hover preview in title attribute only; click/drag plays
        }
      }
      if (fbDown) playCellAtEvent(e, false);
    });
    window.addEventListener('pointerup', () => { fbDown = false; lastCellKey = null; });
    window.addEventListener('pointercancel', () => { fbDown = false; lastCellKey = null; });

    refreshFretboardDisplay();
  }

  function playGuitarSingleNote(s, fretNum, vel, isOpenCol) {
    ensureAudio();
    ensureGuitarSamples().then(ok => {
      if (!ok) return;
      const ec = effectiveChord();
      let absFret = fretNum;
      if (isOpenCol && state.gMode === 'chord') {
        const cf = ec.fingering.frets[s];
        if (cf === null || cf === undefined) {
          // Muted string scratch
          engine._mutedClick(window.Tone.now(), 0.35);
          triggerStringVibration(s, 0.3);
          return;
        }
        absFret = cf + state.capo;
      }
      engine.guitarPluckString(s, absFret, vel * state.userVelocity);
      state.statsCount = (state.statsCount || 0) + 1;
      $('statNotes').textContent = state.statsCount;
      const midi = D.OPEN_MIDI[s] + absFret;
      updateNowPlaying(midi, `${6 - s} 弦 · 第 ${absFret} 品`);
    });
  }

  function refreshFretboardDisplay() {
    const ec = effectiveChord();
    const frets = ec.fingering.frets;
    const capo = state.capo;
    cellHasBadge.clear();

    // Open string markers
    const showChordMarkers = state.gMode === 'chord' && state.fretLabelMode !== 'none';
    for (let s = 0; s < 6; s++) {
      const f = frets[s];
      const mark = openMarks[s];
      if (showChordMarkers && f === null) {
        mark.textContent = '×';
        mark.className = 'open-mark muted';
        mark.style.opacity = '1';
        openCells[s].title = `${6 - s} 弦不弹（闷音）`;
      } else if (showChordMarkers && f === 0) {
        mark.textContent = '○';
        mark.className = 'open-mark';
        mark.style.opacity = '1';
        openCells[s].title = capo > 0 ? `变调夹横按品位（Capo ${capo}）` : '空弦（开放音）';
      } else {
        mark.textContent = '';
        mark.style.opacity = '1';
        openCells[s].title = `${6 - s} 弦空弦`;
      }
    }

    // Overlay barre & capo (rebuilt)
    const grid = $('fretboardGrid');
    overlayNodes.forEach(n => n.remove());
    overlayNodes = [];

    if (state.fretLabelMode === 'chord' || state.gMode === 'chord') {
      if (ec.fingering.barre) {
        const b = ec.fingering.barre;
        const absB = b.fret + capo;
        if (absB <= NUM_FRETS && (state.fretLabelMode === 'chord')) {
          const pill = document.createElement('div');
          pill.className = 'barre-pill';
          const height = (b.to - b.from + 1) * 44 - 16;
          pill.style.cssText = `grid-column:${absB + 2};grid-row:${b.from + 2} / ${b.to + 3};height:${height}px`;
          grid.appendChild(pill);
          overlayNodes.push(pill);
        }
      }
    }

    if (capo > 0) {
      const cb = document.createElement('div');
      cb.className = 'capo-bar';
      cb.style.cssText = `grid-column:${capo + 2};grid-row:2 / 8;--capo:${capo}`;
      grid.appendChild(cb);
      overlayNodes.push(cb);
    }

    const intervalsNames = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
    for (let f = 1; f <= NUM_FRETS; f++) {
      for (let s = 0; s < 6; s++) {
        const cell = fretCells.get(s + '_' + f);
        let html = '<span class="live-dot"></span>';
        let hasBadge = false;
        const cf = frets[s]; // relative fret in chord
        const isChordBadgePos = (cf !== null && cf > 0 && cf + capo === f) || (cf === 0 && capo > 0 && capo === f);
        const showChord = state.fretLabelMode === 'chord';
        const absMidi = D.OPEN_MIDI[s] + f;
        const pcName = D.DISPLAY_PCS[absMidi % 12];

        if (showChord) {
          if (isChordBadgePos) {
            const finger = ec.fingering.fingers[s];
            const isRoot = absMidi % 12 === ec.rootPc;
            const text = cf === 0 ? '○' : (finger || '•');
            html += `<span class="fret-badge ${isRoot ? 'root' : ''} ${cf === 0 ? 'capo-held' : ''}">${text}</span>`;
            hasBadge = true;
          }
        } else if (state.fretLabelMode === 'note') {
          html += `<span class="fret-mini-note">${pcName}</span>`;
        } else if (state.fretLabelMode === 'interval') {
          const iv = (absMidi % 12 - ec.rootPc + 12) % 12;
          const isRoot = iv === 0;
          html += `<span class="fret-mini-note" style="${isRoot ? 'color:var(--accent);border:1px solid rgba(var(--accent-rgb),.4)' : ''}">${intervalsNames[iv]}</span>`;
        }

        cell.innerHTML = html;
        cell.classList.toggle('has-badge', hasBadge);
        if (hasBadge) cellHasBadge.add(s + '_' + f);
        cell.title = `${6 - s} 弦 ${f} 品 · ${D.midiToDisplay(absMidi)}` + (isChordBadgePos ? ` · ${ec.label} 指位` : '');
      }
    }
    // Keep any currently ringing frets highlighted
    activeFretByString.forEach((absF, s) => {
      if (absF !== null && absF > 0) {
        const el = fretCells.get(s + '_' + absF);
        if (el) el.classList.add('active-fret');
      }
    });
  }

  function renderChordDiagramSvg() {
    const ec = effectiveChord();
    const frets = ec.fingering.frets;
    const fingers = ec.fingering.fingers;
    const positiveFrets = frets.filter(f => f !== null && f > 0);
    const minF = positiveFrets.length ? Math.min(...positiveFrets) : 1;
    const maxF = positiveFrets.length ? Math.max(...positiveFrets) : 1;
    const startFret = (maxF - minF <= 3 && minF <= 4) ? 1 : minF;
    const showNut = startFret === 1;
    const xs = [19, 31, 43, 55, 67, 79];
    const topY = 27, rowH = 16;
    const fretY = r => topY + (r - startFret + 0.5) * rowH;

    let svg = `<svg viewBox="0 0 96 112" xmlns="http://www.w3.org/2000/svg">`;
    // Title position label
    if (!showNut) svg += `<text x="4" y="24" fill="var(--text-3)" font-size="8" font-family="monospace">${startFret}fr</text>`;
    // Grid strings
    xs.forEach(x => { svg += `<line x1="${x}" y1="${topY}" x2="${x}" y2="${topY + 5 * rowH}" stroke="rgba(255,255,255,.38)" stroke-width="1"/>`; });
    for (let r = 0; r <= 5; r++) {
      const y = topY + r * rowH;
      svg += `<line x1="${xs[0]}" y1="${y}" x2="${xs[5]}" y2="${y}" stroke="${r === 0 && showNut ? '#f3ead8' : 'rgba(255,255,255,.38)'}" stroke-width="${r === 0 && showNut ? 3 : 1}"/>`;
    }
    // Open & mute markers
    frets.forEach((f, s) => {
      if (f === null) svg += `<text x="${xs[s]}" y="18" text-anchor="middle" fill="rgba(255,130,115,.85)" font-size="11" font-weight="700">×</text>`;
      else if (f === 0 && showNut) svg += `<circle cx="${xs[s]}" cy="14" r="3.3" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.3"/>`;
    });
    // Barre pill
    const b = ec.fingering.barre;
    if (b && b.fret >= startFret && b.fret < startFret + 5) {
      const by = fretY(b.fret) - 5.5;
      svg += `<rect x="${xs[b.from] - 5}" y="${by}" width="${xs[b.to] - xs[b.from] + 10}" height="11" rx="5.5" fill="var(--accent)" opacity="0.9"/>`;
    }
    // Finger dots
    frets.forEach((f, s) => {
      if (f === null || f === 0) return;
      if (f < startFret || f >= startFret + 5) return;
      const x = xs[s], y = fretY(f);
      const isRoot = (D.OPEN_MIDI[s] + f + state.capo) % 12 === ec.rootPc;
      const fg = b && f === b.fret && s >= b.from && s <= b.to ? '' : String(fingers[s] || '');
      svg += `<circle cx="${x}" cy="${y}" r="6.6" fill="var(--accent)" ${isRoot ? 'stroke="#ffffff" stroke-width="1.3"' : ''}/>`;
      if (fg) svg += `<text x="${x}" y="${y + 3}" text-anchor="middle" fill="var(--accent-ink)" font-size="8.5" font-weight="800" font-family="sans-serif">${fg}</text>`;
    });
    svg += '</svg>';
    $('chordDiagramSvg').innerHTML = svg;
  }

  // ---------- Chord & Harmony UI ----------
  function buildHarmonyUI() {
    const rg = $('rootGrid');
    rg.innerHTML = '';
    D.DISPLAY_PCS.forEach((name, pc) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'root-btn';
      b.dataset.root = pc;
      b.textContent = name;
      b.addEventListener('click', () => {
        state.chordRoot = pc;
        updateChordDisplays();
        markBackingStoppedByManualChord();
      });
      rg.appendChild(b);
    });

    const qg = $('qualityGrid');
    qg.innerHTML = '';
    D.CHORD_TYPES.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quality-btn';
      b.dataset.quality = t.id;
      b.title = t.cn + '：' + t.desc;
      b.textContent = t.suffix || '大三';
      if (t.id === 'maj') b.textContent = '大三';
      if (t.id === 'min') b.textContent = '小三';
      if (t.id === '5') b.textContent = '强力5';
      b.addEventListener('click', () => {
        state.chordQuality = t.id;
        updateChordDisplays();
        markBackingStoppedByManualChord();
      });
      qg.appendChild(b);
    });

    // Quick chord pads
    const qcg = $('quickChordsGrid');
    qcg.innerHTML = '';
    const keys = ['A', 'S', 'D', 'F', 'G', 'H'];
    state.quickChords.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'qc-pad';
      b.dataset.qc = i;
      b.innerHTML = `<kbd>${keys[i]}</kbd><strong>${D.chordLabel(c.root, c.quality)}</strong><small>${D.CHORD_TYPES.find(t => t.id === c.quality).cn}</small>`;
      b.addEventListener('click', () => selectQuickChord(i, true));
      qcg.appendChild(b);
    });

    // Progression preset select
    const ps = $('progressionSelect');
    ps.innerHTML = '';
    D.PROGRESSIONS.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} · ${p.tag}`;
      ps.appendChild(opt);
    });
    ps.value = state.progPresetId;
    ps.addEventListener('change', () => {
      const p = D.PROGRESSIONS.find(x => x.id === ps.value);
      if (!p) return;
      state.progPresetId = p.id;
      state.progression = p.chords.map(([n, q]) => ({ root: D.parseNote(n + '4') % 12, quality: q }));
      renderSequenceStrip();
      if (state.grooveOn) restartGrooveWithCurrent();
    });

    // Pattern cards
    const pg = $('patternGrid');
    pg.innerHTML = '';
    D.RHYTHM_PATTERNS.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pattern-option' + (p.id === state.patternId ? ' active' : '');
      b.dataset.pattern = p.id;
      b.innerHTML = `<strong>${p.name}</strong><small>${p.sub}</small>`;
      b.addEventListener('click', () => {
        state.patternId = p.id;
        $$('.pattern-option').forEach(x => x.classList.toggle('active', x.dataset.pattern === p.id));
        if (state.grooveOn) restartGrooveWithCurrent();
        persist();
      });
      pg.appendChild(b);
    });

    $('playChordBtn').addEventListener('click', () => playCurrentChordPreview(false));
    $('arpeggioChordBtn').addEventListener('click', () => playCurrentChordPreview(true));
    $('addToSeqBtn').addEventListener('click', () => {
      state.progression.push({ root: state.chordRoot, quality: state.chordQuality });
      renderSequenceStrip();
      toast(`已把 ${effectiveChord().label} 加入进行序列`);
      if (state.grooveOn) restartGrooveWithCurrent();
    });

    renderSequenceStrip();
    updateChordDisplays();
  }

  function markBackingStoppedByManualChord() {
    // Manual chord exploration shouldn't fight an ongoing backing loop
    if (state.grooveOn && !engine.backingConfig?._manualHold) {
      stopGroove();
    }
  }

  function selectQuickChord(i, strumAfter) {
    const c = state.quickChords[i];
    if (!c) return;
    state.chordRoot = c.root;
    state.chordQuality = c.quality;
    updateChordDisplays();
    flashBtn(document.querySelector(`.qc-pad[data-qc="${i}"]`), 160);
    if (strumAfter) {
      if (state.grooveOn) stopGroove();
      setTimeout(() => strumCurrentChord(1, 0.88), 10);
    }
  }

  function setSelectedChordFromBacking(item, index) {
    state.chordRoot = item.root;
    state.chordQuality = item.quality;
    state.currentChordIndex = index;
    updateChordDisplays();
    $$('.seq-chip').forEach((el, i) => el.classList.toggle('current', i === index));
  }

  function updateChordDisplays() {
    const ec = effectiveChord();
    // Root & quality buttons reflect base selection (transpose shown via effective label)
    $$('.root-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.root) === state.chordRoot));
    $$('.quality-btn').forEach(b => b.classList.toggle('active', b.dataset.quality === state.chordQuality));

    $('chordHeroLabel').textContent = D.spellPc(ec.rootPc, ec.rootPc).replace('#', '♯').replace('b', '♭');
    $('chordHeroSuffix').textContent = ec.type.suffix;
    $('chordHeroCn').textContent = `${ec.type.cn} · ${ec.quality === 'maj' ? 'Major' : ec.quality === 'min' ? 'minor' : ec.quality}`;
    $('chordHeroDesc').textContent = ec.type.desc + (state.transpose ? `（移调 ${state.transpose > 0 ? '+' : ''}${state.transpose}）` : '');

    const notes = D.chordNotes(ec.rootPc, ec.quality, 4);
    const pcsText = notes.map(m => D.spellPc(m % 12, ec.rootPc).replace('#', '♯').replace('b', '♭'));
    $('chordNotesRow').innerHTML = notes.map((m, i) => `<span class="tone-chip ${i === 0 ? 'root-chip' : ''}">${pcsText[i]}</span>`).join('') +
      `<span class="chord-voicing-hint">${ec.fingering.frets.map(f => f === null ? 'x' : f).join(' ')}</span>`;

    $('activeChordTitle').textContent = `${D.spellPc(ec.rootPc, ec.rootPc).replace('#', '♯').replace('b', '♭')} ${ec.type.cn}`;
    $('activeFretsCode').textContent = ec.fingering.frets.map(f => f === null ? 'x' : f).join(' ');
    $('activeChordTones').textContent = '组成音：' + pcsText.join(' · ') + (state.capo ? ` · Capo ${state.capo}` : '');

    $$('.qc-pad').forEach((el, i) => {
      const qc = state.quickChords[i];
      el.classList.toggle('active', qc.root === state.chordRoot && qc.quality === state.chordQuality);
      el.querySelector('strong').textContent = D.chordLabel((qc.root + state.transpose + 120) % 12, qc.quality);
    });

    renderChordDiagramSvg();
    refreshFretboardDisplay();
    updatePianoChordHighlight();
  }

  function renderSequenceStrip() {
    const strip = $('sequenceStrip');
    strip.innerHTML = '';
    if (!state.progression.length) {
      strip.innerHTML = '<span class="seq-empty">序列已空 — 点上方“+ 进行”添加和弦</span>';
      return;
    }
    state.progression.forEach((c, idx) => {
      const chip = document.createElement('div');
      chip.className = 'seq-chip' + (state.grooveOn && state.currentChordIndex === idx ? ' current' : '');
      chip.dataset.idx = idx;
      const label = D.chordLabel((c.root + state.transpose + 120) % 12, c.quality);
      chip.innerHTML = `<small>${idx + 1}</small><span>${label}</span><button class="seq-remove" title="移除">×</button>`;
      chip.addEventListener('click', e => {
        if (e.target.classList.contains('seq-remove')) return;
        state.chordRoot = c.root;
        state.chordQuality = c.quality;
        updateChordDisplays();
        playCurrentChordPreview(false);
      });
      chip.querySelector('.seq-remove').addEventListener('click', e => {
        e.stopPropagation();
        state.progression.splice(idx, 1);
        renderSequenceStrip();
        if (state.grooveOn) restartGrooveWithCurrent();
      });
      strip.appendChild(chip);
    });
  }

  function strumCurrentChord(direction, vel = 0.85, opts = {}) {
    ensureAudio();
    const ec = effectiveChord();
    if (state.instrument === 'guitar') {
      ensureGuitarSamples().then(ok => {
        if (!ok) return;
        engine.guitarStrum(ec.fingering.frets, state.capo, direction, vel, {
          strumMs: state.strumMs,
          palmMute: state.palmMute || opts.palmMute,
          record: opts.record !== false,
          mutedClicks: true,
        });
        flashBtn(direction >= 0 ? $('strumDownBtn') : $('strumUpBtn'));
        const lbl = $('strumDirLabel');
        lbl.textContent = direction >= 0 ? '↓ 下扫 Downstroke' : '↑ 上扫 Upstroke';
        triggerAllStringsVisual(vel);
      });
    } else {
      if (!engine.isSampleLoaded('piano')) { toast('钢琴音源仍在加载中…'); return; }
      const notes = ec.fingering ? pianoVoicingForChord(ec.rootPc, ec.quality) : [60, 64, 67];
      const seq = direction >= 0 ? notes : [...notes].reverse();
      const now = window.Tone.now();
      seq.forEach((m, i) => {
        engine.pianoNoteOn(m, vel * (0.9 - i * 0.03), {
          time: now + i * (state.strumMs / 1000) * 0.7,
          duration: opts.duration || 2.8, token: 'chordprev-' + i,
        });
      });
    }
  }

  function playCurrentChordPreview(arpeggio) {
    ensureAudio();
    if (state.instrument === 'piano') {
      if (!engine.isSampleLoaded('piano')) { toast('钢琴音源仍在加载中…'); return; }
      const ec = effectiveChord();
      const notes = pianoVoicingForChord(ec.rootPc, ec.quality);
      const now = window.Tone.now();
      if (!arpeggio) {
        notes.forEach((m, i) => {
          engine.pianoNoteOn(m, 0.76, { time: now + i * 0.022, duration: 2.6, token: 'pv-' + i });
        });
        setTimeout(() => updateNowPlaying(notes[0], ec.label + ' · 和弦试听'), 40);
      } else {
        const upDown = [...notes, ...notes.slice(1, -1).reverse()];
        upDown.forEach((m, i) => {
          engine.pianoNoteOn(m, 0.72, { time: now + i * 0.13, duration: 1.1, token: 'arp-' + i });
        });
      }
    } else if (arpeggio) {
      const ec = effectiveChord();
      ensureGuitarSamples().then(ok => {
        if (!ok) return;
        engine.guitarPluckNums(['bass', 4, 3, 2, 1, 2, 3, 4], ec.fingering.frets, state.capo, 0.82, { spread: 135 });
      });
    } else {
      strumCurrentChord(1, 0.86);
    }
  }

  // ---------- Guitar Timbral Loading & Presets ----------
  function currentGuitarSampleKey() {
    return (D.GUITAR_PRESETS.find(p => p.id === state.guitarPreset) || D.GUITAR_PRESETS[0]).sampleKey;
  }

  let guitarLoadPromptShown = false;
  async function ensureGuitarSamples() {
    const key = currentGuitarSampleKey();
    if (engine.isSampleLoaded(key)) return true;
    const preset = D.GUITAR_PRESETS.find(p => p.sampleKey === key);
    const btn = document.querySelector(`[data-guitar-preset="${preset.id}"]`);
    if (btn) btn.classList.add('loading');
    if (!guitarLoadPromptShown) {
      toast(`正在加载「${preset.label}」真实采样，约几秒钟…`);
      guitarLoadPromptShown = true;
    }
    try {
      await engine.loadSampleSet(key);
      if (btn) btn.classList.remove('loading');
      updateStatusPill();
      return true;
    } catch (err) {
      if (btn) btn.classList.remove('loading');
      toast('采样加载失败，请检查是否通过本地服务打开网页');
      return false;
    }
  }

  function selectGuitarPreset(id, preview = true) {
    const p = D.GUITAR_PRESETS.find(x => x.id === id);
    if (!p) return;
    state.guitarPreset = p.id;
    $$('#guitarPresetPills .preset-pill').forEach(b => b.classList.toggle('active', b.dataset.guitarPreset === p.id));
    engine.applyGuitarChain(p.id, true);
    $('npEyebrow').textContent = `${p.label} · ${p.sub.toUpperCase()}`;
    if (p.sampleKey !== engine.currentGuitarSample) engine.currentGuitarSample = p.sampleKey;
    updateStatusPill();
    persist();

    const playPreview = () => {
      if (preview && state.instrument === 'guitar') {
        const ec = effectiveChord();
        engine.guitarStrum(ec.fingering.frets, state.capo, 1, 0.8, { strumMs: state.strumMs });
      }
    };
    if (engine.isSampleLoaded(p.sampleKey)) {
      engine.currentGuitarSample = p.sampleKey;
      playPreview();
    } else {
      const btn = document.querySelector(`[data-guitar-preset="${p.id}"]`);
      if (btn) btn.classList.add('loading');
      engine.loadSampleSet(p.sampleKey).then(() => {
        if (state.guitarPreset === p.id) {
          engine.currentGuitarSample = p.sampleKey;
          if (btn) btn.classList.remove('loading');
          updateStatusPill();
          playPreview();
          toast(`「${p.label}」采样已就绪`);
        }
      }).catch(() => {
        if (btn) btn.classList.remove('loading');
        toast(`「${p.label}」加载失败，请通过本地服务打开`);
      });
    }
  }

  function selectPianoPreset(id, preview = true) {
    const p = D.PIANO_PRESETS.find(x => x.id === id);
    if (!p) return;
    state.pianoPreset = p.id;
    $$('#pianoPresetPills .preset-pill').forEach(b => b.classList.toggle('active', b.dataset.pianoPreset === p.id));
    engine.applyPianoPreset(p.id, true);
    syncPianoFxSliders(p);
    $('npEyebrow').textContent = `${p.label} · ${p.sub.toUpperCase()}`;
    persist();
    if (preview && state.instrument === 'piano' && engine.isSampleLoaded('piano')) {
      ensureAudio();
      const chord = [48, 55, 59, 64]; // Cmaj7 spread voicing
      const now = window.Tone.now();
      chord.forEach((m, i) => engine.pianoNoteOn(m, 0.5 + i * 0.05, { time: now + i * 0.06, duration: 2.4, token: 'presetp-' + i }));
    }
  }

  // ---------- Instrument Switching ----------
  function switchInstrument(inst) {
    if (inst !== 'piano' && inst !== 'guitar') return;
    const changed = state.instrument !== inst;
    state.instrument = inst;
    document.body.dataset.instrument = inst;
    $('tabPiano').classList.toggle('active', inst === 'piano');
    $('tabGuitar').classList.toggle('active', inst === 'guitar');
    $('tabPiano').setAttribute('aria-selected', String(inst === 'piano'));
    $('tabGuitar').setAttribute('aria-selected', String(inst === 'guitar'));
    $('pianoControls').classList.toggle('hidden', inst !== 'piano');
    $('guitarControls').classList.toggle('hidden', inst !== 'guitar');
    $('pianoView').classList.toggle('hidden', inst !== 'piano');
    $('guitarView').classList.toggle('hidden', inst !== 'guitar');
    $('pianoStageTools').classList.toggle('hidden', inst !== 'piano');
    $('guitarStageTools').classList.toggle('hidden', inst !== 'guitar');
    $('serialModel').textContent = inst === 'piano' ? 'CONCERT SERIES · 61-KEY STUDIO' : 'ROSEWOOD SERIES · 15-FRET STUDIO';
    $('npEyebrow').textContent = inst === 'piano'
      ? `${(D.PIANO_PRESETS.find(p => p.id === state.pianoPreset)).label} · ${(D.PIANO_PRESETS.find(p => p.id === state.pianoPreset)).sub.toUpperCase()}`
      : `${(D.GUITAR_PRESETS.find(p => p.id === state.guitarPreset)).label} · ${(D.GUITAR_PRESETS.find(p => p.id === state.guitarPreset)).sub.toUpperCase()}`;

    // Release piano notes when leaving piano to prevent hanging notes (or let sustain? Release cleanly)
    if (changed && inst === 'guitar') engine.releaseAllPiano();
    if (changed && typeof midiGuitarHolds !== 'undefined') {
      midiGuitarHolds.clear();
      midiStringOwners.fill(null);
    }
    if (inst === 'piano') {
      state.fretLabelMode = state.fretLabelMode || 'chord';
      requestAnimationFrame(() => { updateMinimapWindow(); centerIfNeeded(); });
      if (!engine.isSampleLoaded('piano')) {
        engine.loadSampleSet('piano').then(() => updateStatusPill()).catch(() => {});
      }
      updateStatusPill();
    } else {
      if (state.fretLabelMode === 'note' && !switchInstrument._touchedLabel) state.fretLabelMode = state.gMode === 'solo' ? 'note' : 'chord';
      refreshFretboardDisplay();
      ensureGuitarSamples().then(() => updateStatusPill());
    }
    if (changed) {
      // Stop demo / follow if running so it doesn't jump instruments mid-bar
      stopDemo();
      stopFollow();
      if (state.grooveOn) restartGrooveWithCurrent();
      updateShortcutBar();
      $('npChord').textContent = inst === 'piano' ? '按 Space 踩延音踏板 · ← / → 移动键盘八度' : 'Space 下扫 · Shift+Space 上扫 · A S D F G H 快捷和弦';
      persist();
    }
  }
  function centerIfNeeded() {
    const sc = $('pianoScroll');
    if (sc.scrollLeft === 0 && sc.scrollWidth > sc.clientWidth) centerPiano();
  }

  function updateShortcutBar() {
    const html = state.instrument === 'piano'
      ? `<span><kbd>Z</kbd>–<kbd>M</kbd> <b>低八度白键</b></span><span><kbd>S D G H J</kbd> <b>低八度黑键</b></span><span><kbd>Q</kbd>–<kbd>P</kbd> + <kbd>2 3 5 6 7</kbd> <b>高八度</b></span><span><kbd>Space</kbd> <b>按住延音</b></span><span><kbd>←</kbd><kbd>→</kbd> <b>八度升降</b></span><span><b>鼠标按住滑过琴键</b> 刮奏连音</span>`
      : `<span><kbd>1</kbd>–<kbd>6</kbd> <b>拨响六弦至一弦</b></span><span><kbd>Space</kbd> <b>下扫</b></span><span><kbd>Shift</kbd>+<kbd>Space</kbd> <b>上扫</b></span><span><kbd>A S D F G H</kbd> <b>快捷和弦</b></span><span><kbd>C</kbd> <b>切音消音</b></span><span><b>划过下方琴弦</b> 真实手感扫弦</span>`;
    $('shortcutBar').innerHTML = html;
  }

  // ---------- Rhythm Groove & Metronome ----------
  function grooveConfig() {
    return {
      progression: state.progression,
      pattern: D.RHYTHM_PATTERNS.find(p => p.id === state.patternId) || D.RHYTHM_PATTERNS[0],
      beatsPerChord: state.beatsPerChord,
      transpose: state.transpose,
      capo: state.capo,
      velocity: 0.85,
      instrument: state.instrument,
      currentChordIndex: 0,
    };
  }

  async function startGroove() {
    if (!state.progression.length) { toast('请先添加至少一个和弦到进行序列'); return; }
    ensureAudio();
    if (state.instrument === 'piano') {
      if (!engine.isSampleLoaded('piano')) { toast('钢琴音源正在加载…'); return; }
    } else {
      const ok = await ensureGuitarSamples();
      if (!ok) return;
    }
    stopDemo();
    stopFollow();
    engine.setBpm(state.bpm);
    engine.startBacking(grooveConfig());
    state.grooveOn = true;
    updateGrooveUI();
  }

  function stopGroove() {
    state.grooveOn = false;
    engine.stopBacking();
    $$('.seq-chip').forEach(el => el.classList.remove('current'));
    updateGrooveUI();
  }

  function restartGrooveWithCurrent() {
    engine.stopBacking();
    engine.setBpm(state.bpm);
    engine.startBacking(grooveConfig());
    state.grooveOn = true;
    updateGrooveUI();
  }

  function updateGrooveUI() {
    const btn = $('grooveStartBtn');
    btn.classList.toggle('active-playing', state.grooveOn);
    btn.querySelector('use').setAttribute('href', state.grooveOn ? '#i-stop' : '#i-play');
    btn.querySelector('span').textContent = state.grooveOn ? '停止自动伴奏' : '开始自动伴奏';
    $('grooveStatus').textContent = state.grooveOn ? '循环伴奏中' : state.metroOn ? '节拍器运行' : '待机';
    $('grooveStatus').classList.toggle('live', state.grooveOn || state.metroOn);
    $('metroToggleBtn').classList.toggle('active', state.metroOn);
  }

  // ---------- Demo Songs & Follow-along ----------
  let demoSession = 0;
  const demo = {
    playing: false, starting: false, intervalId: null, timers: [], raf: null,
    durationMs: 0, durationSec: 0, startWall: 0, startCtx: 0,
  };

  function currentSong() {
    return D.DEMO_SONGS.find(s => s.id === state.selectedSongId) || D.DEMO_SONGS[0];
  }

  function buildSongUI() {
    const list = $('songList');
    list.innerHTML = '';
    D.DEMO_SONGS.forEach(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'song-card' + (s.id === state.selectedSongId ? ' active' : '');
      b.dataset.song = s.id;
      b.innerHTML = `<span class="song-lvl">${s.level} · ${s.keyHint}</span><strong>${s.title.split(' ')[0]}</strong><small>${s.subtitle}</small>`;
      b.addEventListener('click', () => {
        state.selectedSongId = s.id;
        $$('.song-card').forEach(x => x.classList.toggle('active', x.dataset.song === s.id));
        stopDemo();
        stopFollow();
        $('demoStatusText').textContent = `已选择《${s.title}》· ${s.keyHint} · 建议速度 BPM ${s.bpm}`;
        $('demoProgressBar').style.width = '0%';
      });
      list.appendChild(b);
    });
    $('duetToggle').checked = state.duet;
    $('duetToggle').addEventListener('change', e => { state.duet = e.target.checked; persist(); });

    $$('#demoSpeedGroup button').forEach(b => {
      b.addEventListener('click', () => {
        state.demoSpeed = Number(b.dataset.speed);
        $$('#demoSpeedGroup button').forEach(x => x.classList.toggle('active', x === b));
        if (demo.playing || demo.starting) startDemo();
      });
    });
    $('demoPlayBtn').addEventListener('click', () => {
      if (demo.playing || demo.starting) stopDemo(); else startDemo();
    });
    $('followBtn').addEventListener('click', () => {
      if (state.follow.active) stopFollow(); else startFollow();
    });
  }

  // Find a comfortable string/fret on the guitar for a given MIDI note
  let lastAutoFret = 3;
  function autoFretForMidi(midi, avoidStrings) {
    const minAbs = Math.max(0, state.capo);
    const candidates = [];
    for (let s = 0; s < 6; s++) {
      const f = midi - D.OPEN_MIDI[s];
      if (f >= minAbs && f <= NUM_FRETS) {
        // Prefer fretted notes >= capo; avoid strings already held by other MIDI notes when alternatives exist
        const busyPenalty = avoidStrings && avoidStrings.has(s) ? 40 : 0;
        const dist = busyPenalty + Math.abs(f - lastAutoFret) * 0.7 + (f === 0 && state.capo === 0 ? -1.2 : 0) + Math.abs(s - 3) * 0.35;
        candidates.push({ s, f, score: dist });
      }
    }
    if (!candidates.length) {
      // Clamp into playable range by transposing to nearest available octave
      const clampedMidi = clamp(midi, D.OPEN_MIDI[0] + minAbs, D.OPEN_MIDI[5] + NUM_FRETS);
      return autoFretForMidi(clampedMidi, avoidStrings);
    }
    candidates.sort((a, b) => a.score - b.score);
    const best = candidates[0];
    lastAutoFret = best.f;
    return { stringIdx: best.s, absFret: best.f };
  }

  function updateDemoButtonState() {
    const btn = $('demoPlayBtn');
    const active = demo.playing || demo.starting;
    btn.classList.toggle('active-playing', active);
    btn.querySelector('use').setAttribute('href', active ? '#i-stop' : '#i-play');
    btn.querySelector('span').textContent = demo.starting ? '取消准备' : (demo.playing ? '停止示范' : '播放示范');
  }

  async function startDemo() {
    // Cancel any previous session first (also invalidates older async starts via demoSession)
    stopDemo();
    stopFollow();
    if (state.grooveOn) stopGroove();
    ensureAudio();

    const mySession = demoSession;
    const snapshotInst = state.instrument;
    const melodyGuitarSample = currentGuitarSampleKey();
    const backingSampleKey = snapshotInst === 'piano' ? melodyGuitarSample : 'piano';
    const duetAtStart = state.duet;

    demo.starting = true;
    updateDemoButtonState();
    $('demoStatusText').textContent = '正在准备示范所需音源…（可随时点击取消）';

    if ((snapshotInst === 'piano' || duetAtStart) && !engine.isSampleLoaded('piano')) {
      try { await engine.loadSampleSet('piano'); } catch (e) {}
    }
    if (mySession !== demoSession) return; // cancelled while loading

    if (snapshotInst === 'guitar' && !engine.isSampleLoaded(melodyGuitarSample)) {
      try { await engine.loadSampleSet(melodyGuitarSample); } catch (e) {}
      if (!engine.isSampleLoaded(melodyGuitarSample)) {
        if (mySession === demoSession) { toast('吉他示范音源加载失败'); stopDemo(); }
        return;
      }
    }
    if (mySession !== demoSession) return;

    if (duetAtStart && !engine.isSampleLoaded(backingSampleKey)) {
      try { await engine.loadSampleSet(backingSampleKey); } catch (e) {}
    }
    if (mySession !== demoSession) return; // cancelled while loading

    const song = currentSong();
    const spb = 60 / (song.bpm * state.demoSpeed);
    let maxBeats = 0;
    song.melody.forEach(n => { maxBeats = Math.max(maxBeats, n.start + n.beats); });
    (song.backing || []).forEach(b => { maxBeats = Math.max(maxBeats, b.start + b.beats); });
    const durationSec = maxBeats * spb;

    // Precompute pure event data (no audio nodes scheduled yet!)
    const melodyEvents = [];
    let localPrevFret = 3;
    song.melody.forEach((n, idx) => {
      if (!n.midi) return;
      const tSec = n.start * spb;
      const durSec = Math.max(0.1, n.beats * spb * 0.92);
      const vel = clamp(0.74 + (idx % 4 === 0 ? 0.12 : 0), 0.5, 0.95);
      const ev = { tSec, midi: n.midi, durSec, vel };
      if (snapshotInst === 'guitar') {
        const minAbs = Math.max(0, state.capo);
        const cands = [];
        for (let s = 0; s < 6; s++) {
          const f = n.midi - D.OPEN_MIDI[s];
          if (f >= minAbs && f <= NUM_FRETS) {
            cands.push({ s, f, score: Math.abs(f - localPrevFret) * 0.75 + Math.abs(s - 2.5) * 0.3 + (f === 0 ? -0.8 : 0) });
          }
        }
        if (!cands.length) return;
        cands.sort((a, b) => a.score - b.score);
        localPrevFret = cands[0].f;
        ev.stringIdx = cands[0].s;
        ev.absFret = cands[0].f;
      }
      melodyEvents.push(ev);
    });

    const backingEvents = [];
    if (duetAtStart) {
      song.backing.forEach(ch => {
        const tSec = ch.start * spb;
        const durSec = Math.min(4.0, ch.beats * spb * 0.88);
        if (backingSampleKey === 'piano') {
          const notes = D.chordNotes(ch.root, ch.quality, 3);
          notes.forEach((m, i) => backingEvents.push({ tSec: tSec + i * 0.018, note: D.midiToToneNote(m), durSec, vel: 0.36 }));
        } else {
          const fing = D.getFingering(ch.root, ch.quality).frets;
          const order = [];
          const firstSound = fing.findIndex(f => f !== null);
          order.push(firstSound < 0 ? 0 : firstSound);
          [2, 3, 4, 5, 3, 2, 4].forEach(s => { if (fing[s] !== null) order.push(s); });
          const stepSec = Math.min(0.26, (ch.beats * spb) / order.length * 0.92);
          order.forEach((s, i) => {
            const f = fing[s];
            if (f === null) return;
            const noteMidi = D.OPEN_MIDI[s] + f;
            backingEvents.push({
              tSec: tSec + i * stepSec, note: D.midiToToneNote(noteMidi),
              durSec: Math.min(3.2, durSec), vel: 0.34 + (i === 0 ? 0.12 : 0),
            });
          });
        }
      });
      backingEvents.sort((a, b) => a.tSec - b.tSec);
    }

    const T = window.Tone;
    demo.durationSec = durationSec;
    demo.durationMs = durationSec * 1000;
    demo.startCtx = T.now() + 0.15;
    demo.startWall = performance.now() + 150;
    demo.melody = melodyEvents;
    demo.backingEvents = backingEvents;
    demo.melodyIdx = 0;
    demo.backingIdx = 0;
    demo.backingSampleKey = backingSampleKey;
    demo.backingSampler = engine.backingSamplers[backingSampleKey] || null;
    demo.melodyIdxGlobal = 0;
    demo.starting = false;
    demo.playing = true;
    updateDemoButtonState();

    // Lookahead scheduler: only materialize notes within the next 0.18s.
    // Stopping clears this interval -> future song events are never turned into audio sources.
    demo.intervalId = setInterval(() => {
      if (!demo.playing || mySession !== demoSession) return;
      const nowCtx = T.now();
      const horizonSec = nowCtx - demo.startCtx + 0.18;

      while (demo.melodyIdx < demo.melody.length && demo.melody[demo.melodyIdx].tSec <= horizonSec) {
        const ev = demo.melody[demo.melodyIdx++];
        const at = Math.max(nowCtx + 0.005, demo.startCtx + ev.tSec);
        demo.melodyIdxGlobal++;
        if (snapshotInst === 'piano') {
          engine.autoPianoNote(ev.midi, ev.vel, { time: at, duration: ev.durSec, token: 'demo-m-' + demo.melodyIdxGlobal });
        } else {
          engine.autoGuitarNote(ev.stringIdx, ev.absFret, ev.vel, {
            time: at, duration: Math.min(ev.durSec, 2.8), sampleKey: melodyGuitarSample,
          });
        }
      }

      const bs = demo.backingSampler;
      if (bs && bs.loaded) {
        while (demo.backingIdx < demo.backingEvents.length && demo.backingEvents[demo.backingIdx].tSec <= horizonSec) {
          const bev = demo.backingEvents[demo.backingIdx++];
          const at = Math.max(nowCtx + 0.005, demo.startCtx + bev.tSec);
          try { bs.triggerAttackRelease(bev.note, bev.durSec, at, bev.vel); } catch (e) {}
        }
      }

      if (nowCtx - demo.startCtx >= demo.durationSec + 0.25) {
        finishDemo(true, mySession);
      }
    }, 25);

    const tick = () => {
      if (!demo.playing || mySession !== demoSession) return;
      const elapsed = Math.max(0, T.now() - demo.startCtx);
      const pct = clamp(elapsed / demo.durationSec, 0, 1) * 100;
      $('demoProgressBar').style.width = pct.toFixed(2) + '%';
      demo.raf = requestAnimationFrame(tick);
    };
    demo.raf = requestAnimationFrame(tick);

    $('demoStatusText').textContent = `正在演奏《${song.title}》 · ${duetAtStart ? '双乐器合奏中' : '独奏示范'} · ${state.demoSpeed}× 速度（点“停止示范”立即停止）`;
  }

  function clearAutomatedPianoVisuals() {
    for (const midi of [...litPiano]) {
      const set = litPianoTokens.get(midi) || new Set();
      for (const tk of [...set]) {
        const s = String(tk);
        if (!(s.startsWith('kbd-') || s.startsWith('ptr-') || s.startsWith('midi-'))) set.delete(tk);
      }
      if (!set.size) {
        litPianoTokens.delete(midi);
        litPiano.delete(midi);
        const el = whiteKeyEls.get(midi) || blackKeyEls.get(midi);
        if (el) el.classList.remove('active');
        const nowP = performance.now();
        rollNotes.forEach(r => { if (r.midi === midi && r.end === null) r.end = nowP; });
      } else {
        litPianoTokens.set(midi, set);
      }
    }
  }

  function stopDemo() {
    const wasActive = demo.playing || demo.starting;
    demoSession++; // invalidate any in-flight async startDemo
    demo.playing = false;
    demo.starting = false;
    if (demo.intervalId) { clearInterval(demo.intervalId); demo.intervalId = null; }
    demo.timers.forEach(id => clearTimeout(id));
    demo.timers = [];
    if (demo.raf) cancelAnimationFrame(demo.raf);
    demo.raf = null;
    if (wasActive) {
      engine.silenceAutomation();
      clearAutomatedPianoVisuals();
      $('demoProgressBar').style.width = '0%';
      $('demoStatusText').textContent = '已停止示范播放';
    }
    updateDemoButtonState();
  }

  function finishDemo(completed, sessionId) {
    if (sessionId !== undefined && sessionId !== demoSession) return;
    demoSession++;
    demo.playing = false;
    demo.starting = false;
    if (demo.intervalId) { clearInterval(demo.intervalId); demo.intervalId = null; }
    demo.timers.forEach(id => clearTimeout(id));
    demo.timers = [];
    if (demo.raf) cancelAnimationFrame(demo.raf);
    demo.raf = null;
    updateDemoButtonState();
    if (completed) {
      $('demoProgressBar').style.width = '100%';
      $('demoStatusText').textContent = `《${currentSong().title}》示范演奏完成！试试开启“跟我弹”自己弹一遍吧。`;
    }
  }

  // ---------- Follow-along (跟我弹) ----------
  async function startFollow() {
    stopFollow();
    stopDemo();
    if (state.grooveOn) stopGroove();
    ensureAudio();
    if (state.instrument === 'piano') {
      if (!engine.isSampleLoaded('piano')) { toast('钢琴音源加载中，请稍候…'); return; }
    } else {
      const ok = await ensureGuitarSamples();
      if (!ok) return;
    }
    const song = currentSong();
    const steps = song.melody.filter(n => n.midi > 0).map(n => n.midi);
    state.follow = { active: true, index: 0, steps, correct: 0 };
    $('followBanner').classList.remove('hidden');
    $('followBtn').classList.add('active');
    $('followBtn').querySelector('span').textContent = '退出跟弹';
    showFollowTarget();
  }

  function showFollowTarget() {
    clearFollowTargets();
    const f = state.follow;
    if (!f.active || f.index >= f.steps.length) return;
    const target = f.steps[f.index];
    const targetPc = target % 12;
    $('followTargetNote').textContent = D.midiToDisplay(target);
    $('followStreak').textContent = `${f.index} / ${f.steps.length}`;
    $('demoStatusText').textContent = `跟我弹进行中 · 弹奏高亮位置（音名 ${D.midiToDisplay(target, false)}）`;
    $('demoProgressBar').style.width = (f.index / f.steps.length * 100).toFixed(1) + '%';

    if (state.instrument === 'piano') {
      for (let m = MIN_MIDI; m <= MAX_MIDI; m++) {
        if (m % 12 === targetPc) {
          const el = whiteKeyEls.get(m) || blackKeyEls.get(m);
          if (el) el.classList.add('target-follow');
        }
      }
      // Scroll target into view if needed
      const exactEl = whiteKeyEls.get(target) || blackKeyEls.get(target);
      if (exactEl) {
        const sc = $('pianoScroll');
        const left = exactEl.offsetLeft;
        if (left < sc.scrollLeft + 40 || left > sc.scrollLeft + sc.clientWidth - 60) {
          sc.scrollTo({ left: Math.max(0, left - sc.clientWidth * 0.4), behavior: 'smooth' });
        }
      }
    } else {
      const positions = [];
      for (let s = 0; s < 6; s++) {
        const fret = target - D.OPEN_MIDI[s];
        if (fret >= Math.max(0, state.capo) && fret <= NUM_FRETS) positions.push({ s, fret });
      }
      // Pick up to 4 convenient positions across strings
      positions.sort((a, b) => (Math.abs(a.fret - 5) + a.s * 0.1) - (Math.abs(b.fret - 5) + b.s * 0.1));
      const chosen = positions.slice(0, 4);
      if (chosen.length) {
        chosen.forEach(p => {
          const cell = p.fret > 0 ? fretCells.get(p.s + '_' + p.fret) : openCells[p.s];
          if (cell) cell.classList.add('target-follow');
        });
      } else {
        // Target below lowest open string: mark low E string region with hint
        $('followHint').textContent = '目标音较低，可开启八度或换用钢琴';
      }
    }
  }

  function clearFollowTargets() {
    $$('.target-follow').forEach(el => el.classList.remove('target-follow'));
  }

  function onFollowNote(midi) {
    const f = state.follow;
    if (!f.active || f.index >= f.steps.length) return;
    const now = performance.now();
    if (f.lastAdvanceAt && now - f.lastAdvanceAt < 240) return;
    const target = f.steps[f.index];
    if (midi % 12 === target % 12) {
      f.lastAdvanceAt = now;
      f.correct++;
      f.index++;
      if (f.index >= f.steps.length) {
        const total = f.steps.length;
        clearFollowTargets();
        state.follow.active = false;
        $('followBtn').classList.remove('active');
        $('followBtn').querySelector('span').textContent = '跟我弹';
        $('followTargetNote').textContent = '完成！';
        $('followHint').textContent = `太棒了！${total} 个旋律音全部弹对`;
        $('followStreak').textContent = `${total} / ${total}`;
        $('demoProgressBar').style.width = '100%';
        $('demoStatusText').textContent = `恭喜完成《${currentSong().title}》跟弹挑战！`;
        toast('太棒了，完整弹完了整首旋律！');
        setTimeout(() => {
          if (!state.follow.active) $('followBanner').classList.add('hidden');
        }, 5000);
      } else {
        showFollowTarget();
      }
    }
  }

  function stopFollow() {
    if (!state.follow.active) return;
    state.follow.active = false;
    clearFollowTargets();
    $('followBanner').classList.add('hidden');
    $('followBtn').classList.remove('active');
    $('followBtn').querySelector('span').textContent = '跟我弹';
    $('demoStatusText').textContent = '已退出跟弹练习';
  }

  // ---------- Recording UI ----------
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const d = Math.floor((sec * 10) % 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${d}`;
  }

  function updateRecordUI() {
    const rec = engine.recording;
    $('recordBtn').classList.toggle('recording', rec);
    $('recordBadge').classList.toggle('recording', rec);
    $('recordBadge').textContent = rec ? '● REC' : 'READY';
    const hasEvents = engine.recordedEvents.length > 0;
    $('playRecBtn').disabled = !hasEvents || rec;
    $('clearRecBtn').disabled = (!hasEvents && !engine.recordedAudioUrl) || rec;
    $('exportMidiBtn').disabled = !hasEvents;
    $('exportAudioBtn').disabled = !engine.recordedAudioUrl;
    const playing = engine.isPlayingRecording;
    $('playRecBtn').classList.toggle('active', playing);
    $('playRecBtn').querySelector('use').setAttribute('href', playing ? '#i-stop' : '#i-play');
    $('playRecBtn').querySelector('span').textContent = playing ? '停止' : '回放';
    if (!rec) {
      if (hasEvents || engine.recordedAudioUrl) {
        const count = engine.recordedEvents.length;
        const secs = engine.recordedEvents.reduce((m, e) => Math.max(m, (e.t + e.dur) / 1000), 0);
        $('recInfo').textContent = `已录制 ${count} 个音符事件 · 时长约 ${secs.toFixed(1)} 秒 · ${engine.recordedAudioUrl ? '音频也已捕获' : '音频编码中/不可用'}`;
        $('recSubText').textContent = '可回放检查、循环试听，或导出到编曲软件';
        $('recordTimer').textContent = formatTime(secs);
      } else if (!engine.isPlayingRecording) {
        $('recInfo').textContent = '暂无录音片段 · 支持导出通用 MIDI 乐谱文件与音频文件';
        $('recSubText').textContent = '按下红色圆钮，实时录制你的演奏与声音';
        $('recordTimer').textContent = '00:00.0';
      }
    }
  }

  setInterval(() => {
    if (engine.recording) {
      const sec = Math.max(0, window.Tone.now() - engine.recordStart);
      $('recordTimer').textContent = formatTime(sec);
      $('recSubText').textContent = `正在录制… 已捕捉 ${engine.recordedEvents.length + engine.recPending.size} 个音符动作`;
    }
    if (!$('exportAudioBtn').disabled !== !!engine.recordedAudioUrl) updateRecordUI();
  }, 120);

  function buildRecordBindings() {
    $('recordBtn').addEventListener('click', () => {
      ensureAudio();
      if (engine.recording) {
        engine.stopRecording();
      } else {
        stopDemo();
        stopFollow();
        if (engine.isPlayingRecording) engine.stopPlaybackRecording();
        engine.startRecording();
      }
      updateRecordUI();
    });
    $('playRecBtn').addEventListener('click', () => {
      ensureAudio();
      if (engine.isPlayingRecording) engine.stopPlaybackRecording();
      else engine.playRecording(state.recLoop);
      updateRecordUI();
    });
    $('loopRecBtn').addEventListener('click', () => {
      state.recLoop = !state.recLoop;
      engine.loopRecording = state.recLoop;
      $('loopRecBtn').classList.toggle('active', state.recLoop);
      if (engine.isPlayingRecording && state.recLoop) {
        engine.playRecording(true);
      }
    });
    $('clearRecBtn').addEventListener('click', () => {
      engine.clearRecording();
      updateRecordUI();
      toast('录音已清空');
    });
    $('exportMidiBtn').addEventListener('click', () => {
      engine.downloadMIDI();
      toast('MIDI 文件已开始下载，可直接导入 Cubase / FL Studio / Logic');
    });
    $('exportAudioBtn').addEventListener('click', () => {
      engine.downloadAudio();
      toast('音频文件已开始下载');
    });

    engine.on('recordingState', updateRecordUI);
    engine.on('audioRecorded', updateRecordUI);
    engine.on('recordingCleared', updateRecordUI);
    engine.on('recPlayback', ({ playing }) => { updateRecordUI(); if (!playing) clearAutomatedPianoVisuals(); });
    engine.on('recNoteOn', ev => {
      if (ev.inst === 'guitar' && ev.stringIdx != null) {
        const f = ev.absFret != null ? ev.absFret : 0;
        const cell = f > 0 ? fretCells.get(ev.stringIdx + '_' + f) : openCells[ev.stringIdx];
        if (cell) { cell.classList.add('active-fret'); setTimeout(() => cell.classList.remove('active-fret'), 260); }
      }
    });
  }

  // ---------- Computer Keyboard Mapping ----------
  function buildKeyboardListeners() {
    window.addEventListener('keydown', e => {
      // Close modal on Escape
      if (e.key === 'Escape') {
        $('helpModal').classList.add('hidden');
        stopFollow();
        stopDemo();
        return;
      }
      if (!$('helpModal').classList.contains('hidden')) return;
      const tag = (e.target && e.target.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      ensureAudio();

      if (state.instrument === 'piano') {
        if (e.code === 'Space') {
          e.preventDefault();
          if (!e.repeat) engine.setSustainMomentary(true);
          return;
        }
        if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
          e.preventDefault();
          shiftOctave(e.code === 'ArrowRight' ? 1 : -1);
          return;
        }
        const item = D.KEY_MAP_PIANO.find(k => k.code === e.code);
        if (item) {
          e.preventDefault();
          if (e.repeat || kbdHeld.has(e.code)) return;
          const midi = 12 * (state.baseOctave + 1) + item.offset;
          kbdHeld.set(e.code, midi);
          playPianoInteractive(midi, 0.55 + Math.random() * 0.3, 'kbd-' + e.code);
        }
      } else {
        // Guitar keyboard mapping
        if (e.code.startsWith('Digit')) {
          const d = Number(e.code.slice(5));
          if (d >= 1 && d <= 6) {
            e.preventDefault();
            if (e.repeat) return;
            pluckStringByIndex(d - 1);
            return;
          }
        }
        if (e.code === 'Space') {
          e.preventDefault();
          if (!e.repeat) strumCurrentChord(e.shiftKey ? -1 : 1, 0.86);
          return;
        }
        if (e.code === 'ArrowDown') { e.preventDefault(); if (!e.repeat) strumCurrentChord(1, 0.85); return; }
        if (e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) strumCurrentChord(-1, 0.8); return; }
        if (e.code === 'KeyZ') { e.preventDefault(); if (!e.repeat) strumCurrentChord(1, 0.86); return; }
        if (e.code === 'KeyX') { e.preventDefault(); if (!e.repeat) strumCurrentChord(-1, 0.8); return; }
        if (e.code === 'KeyC') { e.preventDefault(); if (!e.repeat) muteGuitarAction(); return; }
        const qcKeys = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH'];
        const qIdx = qcKeys.indexOf(e.code);
        if (qIdx >= 0) {
          e.preventDefault();
          if (!e.repeat) selectQuickChord(qIdx, true);
        }
      }
    });

    window.addEventListener('keyup', e => {
      if (e.code === 'Space') {
        if (state.instrument === 'piano') engine.setSustainMomentary(false);
      }
      if (kbdHeld.has(e.code)) {
        kbdHeld.delete(e.code);
        engine.pianoNoteOffToken('kbd-' + e.code);
      }
    });

    window.addEventListener('blur', () => {
      [...kbdHeld.keys()].forEach(code => engine.pianoNoteOffToken('kbd-' + code));
      kbdHeld.clear();
      engine.setSustainMomentary(false);
      activePointers.forEach(p => engine.pianoNoteOffToken(p.token));
      activePointers.clear();
    });

    // Unlock audio on very first pointer gesture anywhere
    window.addEventListener('pointerdown', () => ensureAudio(), { capture: true, passive: true });
  }

  function pluckStringByIndex(s) {
    ensureAudio();
    ensureGuitarSamples().then(ok => {
      if (!ok) return;
      const ec = effectiveChord();
      engine.guitarStrum(ec.fingering.frets, state.capo, 1, 0.82, {
        onlyStrings: [s], noDamp: true, palmMute: state.palmMute, strumMs: state.strumMs,
      });
      flashStringLine(s);
    });
  }

  function muteGuitarAction() {
    ensureAudio();
    engine.dampGuitar();
    engine._mutedClick(window.Tone.now(), 0.42);
    flashBtn($('muteStrumBtn'));
    for (let s = 0; s < 6; s++) triggerStringVibration(s, 0.35);
    $('strumDirLabel').textContent = '✕ 切音 Mute';
  }

  function shiftOctave(delta) {
    state.baseOctave = clamp(state.baseOctave + delta, 1, 5);
    updatePianoLabels();
    persist();
    toast(`电脑键盘基准八度：C${state.baseOctave}`, 1200);
  }

  // ---------- Touch Pickpad Canvas ----------
  const stringVibs = Array.from({ length: 6 }, () => ({ amp: 0, phase: 0, glow: 0, vel: 0 }));
  let pickPointer = null; // { id, lastY, lastX, moved }

  function triggerStringVibration(s, vel = 0.8) {
    const v = stringVibs[s];
    v.amp = Math.max(v.amp, 4 + vel * 13);
    v.glow = Math.max(v.glow, vel);
    v.vel = vel;
    flashStringLine(s);
  }

  function flashStringLine(s) {
    const line = stringLines[s];
    if (!line) return;
    line.classList.add('ringing');
    clearTimeout(flashStringLine['_t' + s]);
    flashStringLine['_t' + s] = setTimeout(() => line.classList.remove('ringing'), 320);
  }

  function triggerAllStringsVisual(vel) {
    for (let s = 0; s < 6; s++) {
      setTimeout(() => triggerStringVibration(s, vel), s * state.strumMs * 0.8);
    }
  }

  function buildStringsCanvas() {
    const canvas = $('stringsCanvas');
    const yForString = s => {
      const r = canvas.getBoundingClientRect();
      const padTop = 18, padBottom = 18;
      return padTop + (r.height - padTop - padBottom) * (s / 5);
    };

    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      ensureAudio();
      canvas.setPointerCapture(e.pointerId);
      const r = canvas.getBoundingClientRect();
      const y = e.clientY - r.top, x = e.clientX - r.left;
      pickPointer = { id: e.pointerId, lastY: y, lastX: x, startY: y, plucked: new Set(), moved: false };
    });
    canvas.addEventListener('pointermove', e => {
      if (!pickPointer || pickPointer.id !== e.pointerId) return;
      const r = canvas.getBoundingClientRect();
      const y = e.clientY - r.top, x = e.clientX - r.left;
      const dy = y - pickPointer.lastY;
      if (Math.abs(y - pickPointer.startY) > 6) pickPointer.moved = true;
      if (Math.abs(dy) > 2) {
        const dir = dy > 0 ? 1 : -1; // 1 = downward across strings (low E -> high E = indices 0..5)
        const padTop = 18, padBottom = 18;
        const h = r.height - padTop - padBottom;
        // Determine string band index from y: each string zone centered at line
        const crossed = [];
        for (let s = 0; s < 6; s++) {
          const sy = padTop + h * (s / 5);
          // Crossed line segment check with small tolerance around string line
          const minY = Math.min(pickPointer.lastY, y) - 7;
          const maxY = Math.max(pickPointer.lastY, y) + 7;
          if (sy >= minY && sy <= maxY) crossed.push(s);
        }
        crossed.sort((a, b) => dir > 0 ? a - b : b - a);
        const fresh = crossed.filter(s => !pickPointer.plucked.has(s));
        const nowAudio = window.Tone.now ? window.Tone.now() : 0;
        fresh.forEach((s, k) => {
          pickPointer.plucked.add(s);
          const delay = k * (state.strumMs / 1000) * 0.85;
          const ec = effectiveChord();
          const f = state.gMode === 'chord' ? ec.fingering.frets[s] : 0;
          if (f === null || f === undefined) {
            engine._mutedClick(nowAudio + delay, 0.25);
            setTimeout(() => triggerStringVibration(s, 0.3), delay * 1000);
          } else {
            const absFret = state.gMode === 'chord' ? f + state.capo : 0;
            if (engine.guitarSampler() && engine.guitarSampler().loaded) {
              engine.guitarPluckString(s, absFret, 0.76 + Math.random() * 0.14, { time: nowAudio + delay });
            } else {
              ensureGuitarSamples().then(ok => { if (ok) engine.guitarPluckString(s, absFret, 0.78); });
            }
          }
        });
        if (fresh.length) {
          $('strumDirLabel').textContent = dir > 0 ? '↓ 下扫扫弦轨迹' : '↑ 上扫扫弦轨迹';
        }
        pickPointer.lastY = y;
        pickPointer.lastX = x;
        // Allow re-crossing after leaving chord zone or reversing strongly? Keep one pass per drag direction
      }
      // If user reverses direction far away, reset plucked history so back-and-forth strumming works
      if (pickPointer.plucked.size && Math.sign(dy) !== Math.sign(pickPointer.lastDir || dy)) {
        pickPointer.plucked.clear();
      }
      pickPointer.lastDir = dy || pickPointer.lastDir;
    });
    const end = e => {
      if (!pickPointer || pickPointer.id !== e.pointerId) return;
      const wasClick = !pickPointer.moved;
      pickPointer = null;
      if (wasClick) {
        const r = canvas.getBoundingClientRect();
        const y = e.clientY - r.top;
        const padTop = 18, padBottom = 18;
        const h = r.height - padTop - padBottom;
        let bestS = 0, bestD = Infinity;
        for (let s = 0; s < 6; s++) {
          const d = Math.abs(padTop + h * (s / 5) - y);
          if (d < bestD) { bestD = d; bestS = s; }
        }
        pluckStringByIndex(bestS);
      }
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', () => { pickPointer = null; });
  }

  function drawStringsCanvas(ctx, w, h, accent, accentRgb) {
    ctx.clearRect(0, 0, w, h);
    const isDark = true;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#161b26');
    bg.addColorStop(1, '#0d1017');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal frets/wood texture lines
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth = 1;
    for (let x = 110; x < w; x += 68) {
      ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x, h - 8); ctx.stroke();
    }

    const names = ['6弦 · E', '5弦 · A', '4弦 · D', '3弦 · G', '2弦 · B', '1弦 · E'];
    const thick = [4.4, 3.8, 3.2, 2.4, 1.9, 1.5];
    const padTop = 18, padBottom = 18, leftPad = 96, rightPad = 24;
    const spanW = w - leftPad - rightPad;
    const hInner = h - padTop - padBottom;

    for (let s = 0; s < 6; s++) {
      const baseY = padTop + hInner * (s / 5);
      const v = stringVibs[s];

      // Label
      ctx.fillStyle = v.glow > 0.2 ? accent : 'rgba(230, 228, 222, 0.78)';
      ctx.font = '600 12px ' + getComputedStyle(document.body).fontFamily;
      ctx.textBaseline = 'middle';
      ctx.fillText(names[s], 16, baseY);

      // Key badge [1]..[6]
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(78, baseY - 9, 18, 18, 4) : ctx.rect(78, baseY - 9, 18, 18);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '10px monospace';
      ctx.fillText(String(s + 1), 83, baseY + 0.5);

      // Vibration waveform (fundamental + harmonic)
      ctx.beginPath();
      for (let x = leftPad; x <= leftPad + spanW; x += 4) {
        const u = (x - leftPad) / spanW;
        const env = Math.sin(Math.PI * u);
        const wave = (Math.sin(Math.PI * u) * Math.sin(v.phase) + 0.35 * Math.sin(2 * Math.PI * u) * Math.cos(v.phase * 1.4)) * v.amp * env;
        const yy = baseY + wave;
        if (x === leftPad) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      if (v.glow > 0.05) {
        ctx.shadowColor = `rgba(${accentRgb}, ${v.glow * 0.8})`;
        ctx.shadowBlur = 12 * v.glow;
        ctx.strokeStyle = accent;
      } else {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = s < 3 ? '#c99962' : '#d7dde7';
      }
      ctx.lineWidth = thick[s] + v.glow * 1.2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      v.phase += 0.72 + s * 0.06;
      v.amp *= 0.955;
      v.glow *= 0.93;
      if (v.amp < 0.08) v.amp = 0;
    }
  }

  // ---------- Visualizer Canvas & Animation Loop ----------
  const smoothBars = new Float32Array(56);
  function drawVisualizer(nowMs) {
    const canvas = $('visualizerCanvas');
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const bodyStyle = getComputedStyle(document.body);
    const accent = bodyStyle.getPropertyValue('--accent').trim() || '#eeb35d';
    const accentRgb = bodyStyle.getPropertyValue('--accent-rgb').trim() || '238,179,93';

    // Baseline grid
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (h / 4) * i;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const fft = engine.getSpectrum();
    const wave = engine.getWaveform();
    const nBars = smoothBars.length;
    const gap = 2.5;
    const bw = Math.max(1.5, (w - gap * (nBars - 1)) / nBars);

    let peak = 0;
    for (let i = 0; i < nBars; i++) {
      let target = 0;
      if (fft && fft.length) {
        const idx = Math.floor(Math.pow(i / nBars, 1.65) * Math.min(fft.length - 1, 52));
        const db = fft[idx];
        target = clamp((db + 96) / 66, 0, 1);
        target = Math.pow(target, 1.35);
        if (db > peak) peak = db;
      } else {
        target = 0.03 + 0.025 * Math.sin(nowMs * 0.0016 + i * 0.25);
      }
      smoothBars[i] += (target - smoothBars[i]) * (target > smoothBars[i] ? 0.45 : 0.16);
      const bh = Math.max(2, smoothBars[i] * (h - 8));
      const x = i * (bw + gap);
      const y = h - bh - 1;
      const grad = ctx.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, `rgba(${accentRgb}, 0.18)`);
      grad.addColorStop(0.55, `rgba(${accentRgb}, 0.68)`);
      grad.addColorStop(1, accent);
      ctx.fillStyle = grad;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, 2); else ctx.rect(x, y, bw, bh);
      ctx.fill();
    }

    // Overlay smooth waveform
    if (wave && wave.length && engine.audioState === 'running') {
      let rms = 0;
      for (let i = 0; i < wave.length; i++) rms += wave[i] * wave[i];
      rms = Math.sqrt(rms / wave.length);
      const db = rms > 0.0001 ? 20 * Math.log10(rms) : -100;
      $('vizPeakDb').textContent = db < -68 ? '-∞ dB' : db.toFixed(1) + ' dB';

      ctx.beginPath();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = `rgba(${accentRgb}, 0.42)`;
      const mid = h / 2;
      const step = Math.max(1, Math.floor(wave.length / Math.max(1, w)));
      for (let i = 0, x = 0; x < w; i += step, x++) {
        const y = mid + (wave[Math.min(i, wave.length - 1)] || 0) * h * 0.65;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      $('vizPeakDb').textContent = '-∞ dB';
    }

    // Piano roll visualizer when piano is active
    if (state.instrument === 'piano') {
      drawPianoRoll(nowMs, accent, accentRgb);
    }

    // Guitar pickpad strings animation when visible
    if (state.instrument === 'guitar') {
      const sc = $('stringsCanvas');
      const sr = sc.getBoundingClientRect();
      const sw = sr.width, sh = sr.height;
      if (sw > 0) {
        if (sc.width !== Math.round(sw * dpr) || sc.height !== Math.round(sh * dpr)) {
          sc.width = Math.round(sw * dpr);
          sc.height = Math.round(sh * dpr);
        }
        const sctx = sc.getContext('2d');
        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawStringsCanvas(sctx, sw, sh, accent, accentRgb);
      }
    }

    requestAnimationFrame(drawVisualizer);
  }

  function drawPianoRoll(nowMs, accent, accentRgb) {
    const canvas = $('pianoRollCanvas');
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (w < 20 || h < 20) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const gutter = 36, rightPad = 8, padY = 8;
    const plotW = w - gutter - rightPad;
    const plotH = h - padY * 2;
    const halfSpan = 20; // 41 semitones visible (~3.4 octaves)

    // Smooth camera follow recent notes
    const recent = rollNotes.filter(r => nowMs - r.start < 2200 && (r.end === null || nowMs - r.end < 900));
    if (recent.length) {
      const avg = recent.reduce((s, r) => s + r.midi, 0) / recent.length;
      rollViewCenter += (clamp(avg, 42, 90) - rollViewCenter) * 0.035;
    }
    const minM = Math.round(rollViewCenter - halfSpan);
    const maxM = minM + halfSpan * 2;
    const spanNotes = maxM - minM + 1;
    const laneH = plotH / spanNotes;
    const yFor = m => padY + (maxM - m) * laneH;

    // Pitch lanes background
    for (let m = minM; m <= maxM; m++) {
      const pc = m % 12;
      const isBlack = [1, 3, 6, 8, 10].includes(pc);
      if (isBlack) {
        ctx.fillStyle = 'rgba(255,255,255,0.022)';
        ctx.fillRect(gutter, yFor(m), plotW, laneH);
      }
      if (pc === 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gutter, yFor(m) + laneH);
        ctx.lineTo(gutter + plotW, yFor(m) + laneH);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.36)';
        ctx.font = '10px monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText('C' + (Math.floor(m / 12) - 1), 6, yFor(m) + laneH * 0.5);
      }
    }

    // Time grid lines (every second)
    const windowStart = nowMs - rollWindowMs;
    const xFor = t => gutter + ((t - windowStart) / rollWindowMs) * plotW;
    const firstSec = Math.ceil(windowStart / 1000) * 1000;
    for (let t = firstSec; t <= nowMs; t += 1000) {
      const x = xFor(t);
      ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.beginPath(); ctx.moveTo(x, padY); ctx.lineTo(x, h - padY); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('-' + Math.round((nowMs - t) / 1000) + 's', x, 10);
    }
    ctx.textAlign = 'left';

    // Prune offscreen finished notes
    rollNotes = rollNotes.filter(r => (r.end === null ? r.start : r.end) >= windowStart - 500);

    // Draw note bars
    rollNotes.forEach(r => {
      if (r.midi < minM || r.midi > maxM) return;
      const x1 = Math.max(gutter, xFor(r.start));
      const x2 = Math.min(gutter + plotW, xFor(r.end || nowMs));
      if (x2 <= x1) return;
      const y = yFor(r.midi) + laneH * 0.1;
      const bh = Math.max(2.5, laneH * 0.8);
      const bw = Math.max(3, x2 - x1);
      ctx.fillStyle = r.isUser ? accent : '#8ea2ff';
      ctx.globalAlpha = r.end === null ? 1 : clamp(0.35 + r.vel * 0.65, 0.4, 0.95);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x1, y, bw, bh, Math.min(3, bh / 2)); else ctx.rect(x1, y, bw, bh);
      ctx.fill();
      if (r.end === null) {
        ctx.shadowColor = r.isUser ? accent : '#8ea2ff';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
      if (bw > 34 && bh >= 7) {
        ctx.fillStyle = r.isUser ? 'rgba(30,18,4,.85)' : 'rgba(10,15,35,.9)';
        ctx.font = 'bold 9px monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(D.midiToDisplay(r.midi), x1 + 4, y + bh / 2 + 0.5);
      }
    });

    if (!rollNotes.length) {
      ctx.fillStyle = 'rgba(255,255,255,0.24)';
      ctx.font = '12px ' + getComputedStyle(document.body).fontFamily;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('在这里实时绘制你的旋律轨迹 · 用键盘 Z / Q 或鼠标点击琴键试试', gutter + plotW / 2, h / 2);
      ctx.textAlign = 'left';
    }

    // Playhead line at right edge
    ctx.strokeStyle = `rgba(${accentRgb}, 0.55)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(gutter + plotW, 0); ctx.lineTo(gutter + plotW, h); ctx.stroke();
  }

  function syncPianoFxSliders(p) {
    if (!p) return;
    const rEl = $('fxReverb'), dEl = $('fxDelay'), bEl = $('fxBright');
    if (!rEl) return;
    rEl.value = Math.round(clamp(p.reverb, 0, 1) * 100);
    dEl.value = Math.round(clamp(p.delay, 0, 1) * 100);
    const bright = Math.round(clamp(Math.log(p.filter / 1500) / Math.log(19000 / 1500), 0.2, 1) * 100);
    bEl.value = bright;
    $('fxReverbVal').textContent = rEl.value + '%';
    $('fxDelayVal').textContent = dEl.value + '%';
    $('fxBrightVal').textContent = bright + '%';
    [rEl, dEl, bEl].forEach(setRangeFill);
  }

  // ---------- Engine Event Wiring ----------
  function buildEngineEvents() {
    engine.on('noteOn', ev => {
      if (ev.instrument === 'piano') {
        if (!litPianoTokens.has(ev.midi)) litPianoTokens.set(ev.midi, new Set());
        litPianoTokens.get(ev.midi).add(ev.token || ('m' + ev.midi));
        litPiano.add(ev.midi);
        const el = whiteKeyEls.get(ev.midi) || blackKeyEls.get(ev.midi);
        if (el) el.classList.add('active');
        if (!ev.backing) updateNowPlaying(ev.midi);
        const tk = String(ev.token || '');
        const isInteractive = tk.startsWith('kbd-') || tk.startsWith('ptr-') || tk.startsWith('midi-');
        rollNotes.push({ midi: ev.midi, start: performance.now(), end: null, token: ev.token || ('m' + ev.midi), vel: ev.vel || 0.75, isUser: isInteractive });
        if (rollNotes.length > 600) rollNotes.splice(0, rollNotes.length - 600);
        if (isInteractive && state.follow.active && !demo.playing && !engine.isPlayingRecording) {
          onFollowNote(ev.midi);
        }
      } else if (ev.instrument === 'guitar') {
        const s = ev.stringIdx != null ? ev.stringIdx : 0;
        const prev = activeFretByString[s];
        if (prev !== null && prev !== ev.absFret) {
          const prevEl = fretCells.get(s + '_' + prev);
          if (prevEl) prevEl.classList.remove('active-fret');
        }
        activeFretByString[s] = ev.absFret;
        const cell = ev.absFret > 0 ? fretCells.get(s + '_' + ev.absFret) : openCells[s];
        if (cell) cell.classList.add('active-fret');
        const stamp = performance.now();
        activeFretStamp[s] = stamp;
        setTimeout(() => {
          if (activeFretStamp[s] !== stamp) return;
          const cur = activeFretByString[s];
          if (cur !== null && cur > 0) {
            const el = fretCells.get(s + '_' + cur);
            if (el) el.classList.remove('active-fret');
          }
          if (openCells[s]) openCells[s].classList.remove('active-fret');
        }, 1350);
        triggerStringVibration(s, ev.vel || 0.75);
        updateNowPlaying(ev.midi, `${6 - s} 弦 · 第 ${ev.absFret} 品`);
        if (state.follow.active && !demo.playing && !engine.isPlayingRecording) {
          onFollowNote(ev.midi);
        }
      }
    });

    engine.on('noteOff', ev => {
      if (ev.instrument === 'piano') {
        const nowP = performance.now();
        if (ev.token) {
          for (let i = rollNotes.length - 1; i >= 0; i--) {
            if (rollNotes[i].end === null && rollNotes[i].token === ev.token) { rollNotes[i].end = nowP; break; }
          }
        } else {
          rollNotes.forEach(r => { if (r.midi === ev.midi && r.end === null) r.end = nowP; });
        }
        if (ev.token && litPianoTokens.has(ev.midi)) {
          const set = litPianoTokens.get(ev.midi);
          set.delete(ev.token);
          if (!set.size) { litPianoTokens.delete(ev.midi); litPiano.delete(ev.midi); }
        } else {
          litPianoTokens.delete(ev.midi);
          litPiano.delete(ev.midi);
        }
        if (!litPiano.has(ev.midi)) {
          const el = whiteKeyEls.get(ev.midi) || blackKeyEls.get(ev.midi);
          if (el) el.classList.remove('active');
        }
      } else if (ev.instrument === 'guitar') {
        if (ev.stringIdx !== undefined) {
          const prev = activeFretByString[ev.stringIdx];
          if (prev !== null && prev > 0) {
            const prevEl = fretCells.get(ev.stringIdx + '_' + prev);
            if (prevEl) prevEl.classList.remove('active-fret');
          }
          activeFretByString[ev.stringIdx] = null;
          if (openCells[ev.stringIdx]) openCells[ev.stringIdx].classList.remove('active-fret');
        }
      }
    });

    engine.on('stringVisual', ({ stringIdx, vel }) => {
      triggerStringVibration(stringIdx, vel);
    });

    engine.on('sustain', ({ active, latch }) => {
      $('sustainPedal').classList.toggle('active', active);
      $('fbSustainLed').classList.toggle('on', active);
    });

    engine.on('metroTick', ({ step }) => {
      const leds = $('metroLeds').children;
      for (let i = 0; i < leds.length; i++) leds[i].classList.toggle('on', i === step);
    });

    engine.on('rhythmStep', ({ step }) => {
      if (step % 4 === 0) {
        $('grooveStatus').textContent = `伴奏中 · 第 ${step / 4 + 1} 拍`;
      }
    });

    engine.on('backingChord', ({ index, item }) => {
      if (!state.grooveOn) return;
      setSelectedChordFromBacking(item, index);
    });

    engine.on('backingState', ({ active }) => {
      if (!active) {
        state.grooveOn = false;
        $$('.seq-chip').forEach(el => el.classList.remove('current'));
        updateGrooveUI();
      }
    });

    engine.on('audiostate', () => updateStatusPill());

    engine.on('loadprogress', () => updateStatusPill());
    engine.on('samplesready', () => updateStatusPill());
    engine.on('loaderror', ({ sampleKey, message }) => {
      const activeKey = state.instrument === 'piano' ? 'piano' : currentGuitarSampleKey();
      updateStatusPill();
      if (sampleKey === activeKey) {
        $('statusPill').classList.add('error');
        $('statusText').textContent = '音源加载异常';
      }
      toast('音源加载失败：' + message, 4500);
    });
  }

  // ---------- Status & Sample Boot ----------
  let audioUnlocked = false;
  function ensureAudio() {
    if (audioUnlocked && engine.audioState === 'running') return;
    engine.unlock().then(running => {
      if (running) {
        audioUnlocked = true;
        updateStatusPill();
      }
    });
  }

  function updateStatusPill() {
    const pill = $('statusPill');
    const activeKey = state.instrument === 'piano' ? 'piano' : currentGuitarSampleKey();
    const prog = engine.setProgress[activeKey] || { loaded: 0, total: Object.keys(D.SAMPLE_MAPS[activeKey] || {}).length };
    const activeReady = engine.isSampleLoaded(activeKey);
    const pct = activeReady ? 100 : (prog.total ? Math.round((prog.loaded / prog.total) * 100) : 0);
    $('statusProgressBar').style.width = pct + '%';

    const companionKey = state.instrument === 'piano' ? 'guitar-acoustic' : 'piano';
    const companionReady = engine.isSampleLoaded(companionKey);
    pill.title = companionReady
      ? '当前乐器与合奏伴奏音源均已就绪'
      : '当前乐器音源已独立就绪；合奏伴奏音源将在后台闲时或首次使用时加载';

    pill.classList.remove('error');
    if (activeReady) {
      pill.classList.add('ready');
      $('statusText').textContent = engine.audioState === 'running' ? '音源就绪 · 正在演奏' : '音源就绪 · 点击发声';
    } else {
      pill.classList.remove('ready');
      $('statusText').textContent = prog.loaded > 0 ? `当前音源加载 ${pct}%` : '正在准备当前乐器音源…';
    }
  }

  function renderQwertyCheat() {
    const box = $('qwertyCheat');
    if (!box) return;
    const map = getPianoCodeMap();
    const rows = [
      ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'],
      ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'],
      ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL'],
      ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM'],
    ];
    const labels = {
      Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5', Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9', Digit0: '0',
      KeyQ: 'Q', KeyW: 'W', KeyE: 'E', KeyR: 'R', KeyT: 'T', KeyY: 'Y', KeyU: 'U', KeyI: 'I', KeyO: 'O', KeyP: 'P',
      KeyA: 'A', KeyS: 'S', KeyD: 'D', KeyF: 'F', KeyG: 'G', KeyH: 'H', KeyJ: 'J', KeyK: 'K', KeyL: 'L',
      KeyZ: 'Z', KeyX: 'X', KeyC: 'C', KeyV: 'V', KeyB: 'B', KeyN: 'N', KeyM: 'M',
    };
    box.innerHTML = rows.map((r, ri) =>
      `<div class="cheat-row" style="padding-left:${ri * 12}px">` + r.map(code => {
        const m = map.get(code);
        const isBlack = m && [1, 3, 6, 8, 10].includes(m.midi % 12);
        return `<div class="cheat-key ${m ? 'mapped' : ''} ${isBlack ? 'black-map' : ''}"><strong>${labels[code]}</strong><span>${m ? D.midiToDisplay(m.midi) : ''}</span></div>`;
      }).join('') + '</div>'
    ).join('') + `<div class="cheat-row" style="margin-top:4px"><div class="cheat-key mapped" style="width:260px"><strong>SPACE · 延音踏板</strong><span>按住保持，松开止音</span></div><div class="cheat-key mapped" style="width:110px"><strong>← / →</strong><span>八度升降</span></div></div>`;
  }

  // ---------- External MIDI Keyboard ----------
  let midiAccess = null;
  async function connectMIDI() {
    ensureAudio();
    if (!navigator.requestMIDIAccess) {
      toast('当前浏览器不支持 Web MIDI，请用最新版 Chrome 或 Edge 打开');
      return;
    }
    try {
      if (!midiAccess) midiAccess = await navigator.requestMIDIAccess({ sysex: false });
      attachMIDIInputs();
      midiAccess.onstatechange = attachMIDIInputs;
    } catch (err) {
      toast('MIDI 访问权限被拒绝，可在浏览器地址栏权限设置中重新开启');
    }
  }

  function attachMIDIInputs() {
    if (!midiAccess) return;
    const names = [];
    midiAccess.inputs.forEach(input => {
      input.onmidimessage = onMIDIMessage;
      names.push(input.name || 'MIDI Keyboard');
    });
    const connected = names.length > 0;
    $('midiBtn').classList.toggle('connected', connected);
    $('midiDot').style.background = connected ? 'var(--accent)' : '';
    toast(connected ? `已连接 MIDI 键盘：${names.join('、')}` : 'MIDI 权限已开启，暂未检测到设备（接入键盘后自动识别）', 3600);
  }

  // External MIDI guitar state: map each (channel, note) hold to one guitar string
  const midiGuitarHolds = new Map(); // holdKey -> { note, stringIdx, absFret, vel, released, plucked }
  const midiStringOwners = new Array(6).fill(null); // stringIdx -> holdKey currently holding this string

  function onMIDIMessage(e) {
    const [status, d1, d2] = e.data;
    const cmd = status & 0xF0;
    const channel = status & 0x0F;
    ensureAudio();

    // MIDI All Notes Off / All Sound Off controllers from hardware keyboards
    if (cmd === 0xB0 && (d1 === 120 || d1 === 123)) {
      engine.releaseAllPiano();
      engine.dampGuitar();
      midiGuitarHolds.clear();
      midiStringOwners.fill(null);
      return;
    }

    if (cmd === 0x90 && d2 > 0) {
      if (state.instrument === 'piano') {
        playPianoInteractive(d1, d2 / 127, 'midi-' + d1, '外接 MIDI 键盘');
      } else {
        const holdKey = channel + ':' + d1;
        // Retrigger of a still-held key: retire previous mapping first
        const prevHold = midiGuitarHolds.get(holdKey);
        if (prevHold) {
          prevHold.released = true;
          if (midiStringOwners[prevHold.stringIdx] === holdKey) {
            engine.guitarReleaseString(prevHold.stringIdx, { expectedMidi: d1 });
            midiStringOwners[prevHold.stringIdx] = null;
          }
        }

        const occupied = new Set(midiStringOwners.map((hk, idx) => (hk ? idx : -1)).filter(i => i >= 0));
        const pos = autoFretForMidi(d1, occupied);
        const entry = {
          note: d1, stringIdx: pos.stringIdx, absFret: pos.absFret,
          vel: d2 / 127, released: false, plucked: false,
        };
        midiGuitarHolds.set(holdKey, entry);
        midiStringOwners[pos.stringIdx] = holdKey;

        const doPluck = () => {
          // Do not play if NoteOff already arrived or hold was superseded while loading
          if (entry.released || midiGuitarHolds.get(holdKey) !== entry) return;
          engine.guitarPluckString(entry.stringIdx, entry.absFret, entry.vel);
          entry.plucked = true;
        };

        const curSampler = engine.guitarSampler();
        if (curSampler && curSampler.loaded) {
          doPluck();
        } else {
          ensureGuitarSamples().then(ok => { if (ok) doPluck(); });
        }
      }
    } else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) {
      if (state.instrument === 'piano') {
        engine.pianoReleaseMidi(d1);
      } else {
        // Release ONLY the string belonging to this MIDI note (and still sounding that pitch)
        const holdKey = channel + ':' + d1;
        const entry = midiGuitarHolds.get(holdKey);
        if (entry) {
          entry.released = true; // cancels pending async load pluck
          midiGuitarHolds.delete(holdKey);
          if (entry.plucked) {
            engine.guitarReleaseString(entry.stringIdx, { expectedMidi: d1 });
          }
          if (midiStringOwners[entry.stringIdx] === holdKey) {
            midiStringOwners[entry.stringIdx] = null;
          }
        }
      }
    } else if (cmd === 0xB0 && d1 === 64) {
      engine.setSustainMomentary(d2 >= 64);
    }
  }

  // ---------- Static Controls Wiring ----------
  function bindStaticControls() {
    $('tabPiano').addEventListener('click', () => switchInstrument('piano'));
    $('tabGuitar').addEventListener('click', () => switchInstrument('guitar'));

    $$('#pianoPresetPills .preset-pill').forEach(b => b.addEventListener('click', () => selectPianoPreset(b.dataset.pianoPreset)));
    $('octaveMinus').addEventListener('click', () => shiftOctave(-1));
    $('octavePlus').addEventListener('click', () => shiftOctave(1));
    $('labelMode').value = state.labelMode;
    $('labelMode').addEventListener('change', e => { state.labelMode = e.target.value; updatePianoLabels(); persist(); });
    $('sustainPedal').addEventListener('click', () => {
      ensureAudio();
      engine.toggleSustainLatch();
    });

    $$('#pianoSizeGroup button').forEach(b => b.addEventListener('click', () => setPianoSize(b.dataset.psize)));
    $('centerPianoBtn').addEventListener('click', centerPiano);
    $('scaleHighlight').addEventListener('change', e => { state.scaleHighlight = e.target.value; updateScaleHighlight(); });

    $('rollWindow').addEventListener('change', e => { rollWindowMs = Number(e.target.value); });
    $('clearRollBtn').addEventListener('click', () => { rollNotes = []; });
    $('fxReverb').addEventListener('input', e => {
      engine.setReverb(Number(e.target.value) / 100);
      $('fxReverbVal').textContent = e.target.value + '%';
      setRangeFill(e.target);
    });
    $('fxDelay').addEventListener('input', e => {
      engine.setDelay(Number(e.target.value) / 100);
      $('fxDelayVal').textContent = e.target.value + '%';
      setRangeFill(e.target);
    });
    $('fxBright').addEventListener('input', e => {
      engine.setBrightness(Number(e.target.value) / 100);
      $('fxBrightVal').textContent = e.target.value + '%';
      setRangeFill(e.target);
    });
    syncPianoFxSliders(D.PIANO_PRESETS.find(p => p.id === state.pianoPreset));

    $$('#guitarPresetPills .preset-pill').forEach(b => b.addEventListener('click', () => {
      ensureAudio();
      selectGuitarPreset(b.dataset.guitarPreset);
    }));
    $$('#guitarModeGroup button').forEach(b => b.addEventListener('click', () => {
      state.gMode = b.dataset.gmode;
      $$('#guitarModeGroup button').forEach(x => x.classList.toggle('active', x === b));
      if (state.gMode === 'solo' && state.fretLabelMode === 'chord') {
        state.fretLabelMode = 'note';
        $('fretLabelMode').value = 'note';
      } else if (state.gMode === 'chord' && state.fretLabelMode === 'note') {
        state.fretLabelMode = 'chord';
        $('fretLabelMode').value = 'chord';
      }
      $('fretboardHint').textContent = state.gMode === 'chord'
        ? '点击任意弦的品格试听单音 · 下方划过琴弦按当前和弦扫弦'
        : '自由指板：点击或按住滑过品格弹奏旋律 · 1–6 拨开放弦';
      refreshFretboardDisplay();
    }));
    $('capoMinus').addEventListener('click', () => { state.capo = clamp(state.capo - 1, 0, 7); updateCapoUI(); });
    $('capoPlus').addEventListener('click', () => { state.capo = clamp(state.capo + 1, 0, 7); updateCapoUI(); });
    $('strumSpread').value = state.strumMs;
    setRangeFill($('strumSpread'));
    $('strumSpreadVal').textContent = state.strumMs + 'ms';
    $('strumSpread').addEventListener('input', e => {
      state.strumMs = Number(e.target.value);
      engine.strumMs = state.strumMs;
      $('strumSpreadVal').textContent = state.strumMs + 'ms';
      setRangeFill(e.target);
      persist();
    });
    engine.strumMs = state.strumMs;
    $('palmMuteBtn').addEventListener('click', () => {
      state.palmMute = !state.palmMute;
      engine.palmMute = state.palmMute;
      $('palmMuteBtn').classList.toggle('active', state.palmMute);
      $('palmMuteBtn').textContent = state.palmMute ? '护弦闷音' : '开放延音';
    });
    $('fretLabelMode').value = state.fretLabelMode;
    $('fretLabelMode').addEventListener('change', e => { state.fretLabelMode = e.target.value; refreshFretboardDisplay(); });
    $('dampBtn').addEventListener('click', muteGuitarAction);

    $('strumDownBtn').addEventListener('click', () => strumCurrentChord(1, 0.88));
    $('strumUpBtn').addEventListener('click', () => strumCurrentChord(-1, 0.78));
    $('arpBtn').addEventListener('click', () => playCurrentChordPreview(true));
    $('muteStrumBtn').addEventListener('click', muteGuitarAction);

    // Groove controls
    $('transposeMinus').addEventListener('click', () => {
      state.transpose = clamp(state.transpose - 1, -6, 6);
      updateTransposeUI();
      if (state.grooveOn) restartGrooveWithCurrent();
    });
    $('transposePlus').addEventListener('click', () => {
      state.transpose = clamp(state.transpose + 1, -6, 6);
      updateTransposeUI();
      if (state.grooveOn) restartGrooveWithCurrent();
    });
    $('beatsPerChord').addEventListener('change', e => {
      state.beatsPerChord = Number(e.target.value);
      if (state.grooveOn) restartGrooveWithCurrent();
    });
    $('bpmSlider').value = state.bpm;
    setRangeFill($('bpmSlider'));
    $('bpmVal').textContent = state.bpm;
    $('bpmSlider').addEventListener('input', e => {
      state.bpm = Number(e.target.value);
      $('bpmVal').textContent = state.bpm;
      engine.setBpm(state.bpm);
      setRangeFill(e.target);
      persist();
    });
    const taps = [];
    $('tapTempoBtn').addEventListener('click', () => {
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] > 2200) taps.length = 0;
      taps.push(now);
      if (taps.length > 6) taps.shift();
      if (taps.length >= 2) {
        let sum = 0;
        for (let i = 1; i < taps.length; i++) sum += taps[i] - taps[i - 1];
        const bpm = clamp(Math.round(60000 / (sum / (taps.length - 1))), 50, 170);
        state.bpm = bpm;
        $('bpmVal').textContent = bpm;
        $('bpmSlider').value = bpm;
        setRangeFill($('bpmSlider'));
        engine.setBpm(bpm);
      }
    });
    $('grooveStartBtn').addEventListener('click', () => { if (state.grooveOn) stopGroove(); else startGroove(); });
    $('metroToggleBtn').addEventListener('click', () => {
      ensureAudio();
      state.metroOn = !state.metroOn;
      engine.setMetroEnabled(state.metroOn);
      updateGrooveUI();
    });

    // Volume
    const vol = $('masterVolume');
    setRangeFill(vol);
    engine.setMasterVolume(Number(vol.value));
    vol.addEventListener('input', e => {
      $('masterVolumeVal').textContent = e.target.value + '%';
      engine.setMasterVolume(Number(e.target.value));
      setRangeFill(e.target);
    });

    // Header & Modal
    $('helpBtn').addEventListener('click', () => { renderQwertyCheat(); $('helpModal').classList.remove('hidden'); });
    $('closeHelpBtn').addEventListener('click', () => $('helpModal').classList.add('hidden'));
    $('helpModal').addEventListener('click', e => { if (e.target === $('helpModal')) $('helpModal').classList.add('hidden'); });
    $('fullscreenBtn').addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => toast('当前环境不支持全屏'));
      else document.exitFullscreen?.();
    });
    $('midiBtn').addEventListener('click', connectMIDI);
  }

  function updateCapoUI() {
    $('capoLabel').textContent = state.capo;
    updateChordDisplays();
    if (state.grooveOn) restartGrooveWithCurrent();
  }

  function updateTransposeUI() {
    $('transposeVal').textContent = (state.transpose > 0 ? '+' : '') + state.transpose;
    renderSequenceStrip();
    updateChordDisplays();
  }

  // ---------- Boot ----------
  function boot() {
    engine.init();
    buildPiano();
    buildFretboard();
    buildHarmonyUI();
    buildSongUI();
    buildStringsCanvas();
    buildKeyboardListeners();
    buildRecordBindings();
    buildEngineEvents();
    bindStaticControls();

    // Restore selected instrument preset visuals & state
    selectPianoPreset(state.pianoPreset, false);
    const gp = D.GUITAR_PRESETS.find(p => p.id === state.guitarPreset);
    $$('#guitarPresetPills .preset-pill').forEach(b => b.classList.toggle('active', b.dataset.guitarPreset === gp.id));
    engine.applyGuitarChain(gp.id, false);
    engine.currentGuitarSample = gp.sampleKey;
    engine.setBpm(state.bpm);
    engine.setMasterVolume(Number($('masterVolume').value));

    switchInstrument(state.instrument);
    setPianoSize('fit');
    updateShortcutBar();
    updateRecordUI();
    updateGrooveUI();

    if (location.protocol === 'file:') {
      $('fileProtocolBanner').classList.remove('hidden');
      $('statusPill').classList.add('error');
      $('statusText').textContent = '请运行启动脚本打开';
      $('demoStatusText').textContent = '双击启动脚本后可正常加载采样与试听';
      return; // Browser blocks file:// fetch of samples
    }

    // Staged sample loading to keep peak memory and network/decode concurrency low:
    // Phase 1: load ONLY the active instrument's sampler (or guitar preset), never two families at once.
    const activeSet = state.instrument === 'piano' ? 'piano' : currentGuitarSampleKey();
    engine.loadSampleSet(activeSet).catch(() => {}).then(() => {
      updateStatusPill();
      // Phase 2: when browser is idle, warm up the companion default sampler (for duet demos) in background.
      // loadSampleSet deduplicates concurrent requests, so user switching instruments early is safe.
      const companionKey = state.instrument === 'piano' ? 'guitar-acoustic' : 'piano';
      const warmCompanion = () => {
        if (!engine.isSampleLoaded(companionKey)) {
          engine.loadSampleSet(companionKey).then(() => updateStatusPill()).catch(() => {});
        }
      };
      setTimeout(() => {
        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(warmCompanion, { timeout: 4000 });
        } else {
          warmCompanion();
        }
      }, 2500);
    });
    updateStatusPill();
    requestAnimationFrame(drawVisualizer);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
