// Procedural Web Audio API synthesizer + Multi-Genre Car Stereo & Live Ama2kFest Music Engine
// Supports Amapiano (Private School Log Drum), Amapiano Sgija, Afrobeats, Hip-Hop/Trap,
// House/Gqom, R&B, Pop/EDM, Lo-Fi/Jazz, and Rock/Synthwave.

import { MUSIC_STATIONS, MusicGenreId } from './types';

class HussAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;

  // Dynamic BPM step sequencer
  private musicTimer: number | null = null;
  private musicStep = 0;
  private festivalLevel = 0.06;
  private pregameLevel = 0.04;
  private overdriveActive = false;

  // Car stereo / active genre state
  private inCar = false;
  private carRadioOn = true;
  private activeStation: MusicGenreId = 'amapiano';
  private festivalGenre: MusicGenreId = 'amapiano';

  // Subtle car engine oscillator
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx) {
      this.startMusicLoop();
    }
  }

  public setEnabled(value: boolean): void {
    this.sfxEnabled = value;
    if (!value) {
      this.stopEngine();
    }
  }

  public setMusicEnabled(value: boolean): void {
    this.musicEnabled = value;
    if (!value) {
      this.stopMusicLoop();
    } else if (this.ctx) {
      this.startMusicLoop();
    }
  }

  public setOverdrive(active: boolean): void {
    this.overdriveActive = active;
  }

  public setCarRadio(inCar: boolean, station: MusicGenreId, radioOn: boolean): void {
    const stationChanged = this.activeStation !== station || this.inCar !== inCar;
    this.inCar = inCar;
    this.activeStation = station;
    this.carRadioOn = radioOn;
    if (stationChanged && this.musicEnabled && this.ctx) {
      this.restartMusicTempo();
    }
  }

  public setFestivalGenre(genre: MusicGenreId): void {
    if (this.festivalGenre !== genre) {
      this.festivalGenre = genre;
      if (!this.inCar && this.musicEnabled && this.ctx) {
        this.restartMusicTempo();
      }
    }
  }

  public setZoneMix(festivalProximity: number, pregameProximity: number): void {
    this.festivalLevel = Math.max(0.03, Math.min(1, festivalProximity));
    this.pregameLevel = Math.max(0.02, Math.min(1, pregameProximity));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const len = Math.floor(this.ctx.sampleRate * 0.12);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  private getCurrentGenre(): MusicGenreId {
    if (this.inCar && this.carRadioOn) {
      return this.activeStation;
    }
    if (this.pregameLevel > this.festivalLevel + 0.12 && this.pregameLevel > 0.35) {
      return 'house';
    }
    return this.festivalGenre;
  }

  private getStepMs(): number {
    const genre = this.getCurrentGenre();
    const def = MUSIC_STATIONS.find((s) => s.id === genre);
    const bpm = def ? def.bpm : 114;
    // 16th note duration in ms
    return Math.max(92, Math.round((60 / bpm / 4) * 1000));
  }

  private restartMusicTempo(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.startMusicLoop();
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || !this.musicEnabled) return;

    const tickStep = () => {
      if (!this.musicEnabled || !this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const step = this.musicStep % 16;
      const bar = Math.floor(this.musicStep / 16) % 4;
      this.musicStep++;

      // Calculate effective volume: full stereo inside car, proximity-based outside
      const carVol = this.inCar && this.carRadioOn ? 0.92 : 0;
      const worldVol = Math.max(
        this.overdriveActive ? Math.max(this.festivalLevel, 0.72) : this.festivalLevel,
        this.pregameLevel
      );
      const vol = Math.max(carVol, worldVol);
      if (vol < 0.05) return;

      const genre = this.getCurrentGenre();
      this.playGenreStep(ctx, now, step, bar, vol, genre);
    };

    this.musicTimer = window.setInterval(tickStep, this.getStepMs());
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  // === SYNTH BUILDING BLOCKS ===

  private triggerKick(ctx: AudioContext, now: number, vol: number, startHz = 148, endHz = 42, dur = 0.16): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + dur * 0.65);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2 * vol, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private triggerLogDrum(ctx: AudioContext, now: number, freq: number, vol: number, punch = 1.0): void {
    // Authentic South African Amapiano Log Drum: punchy pitch-drop attack + woody resonant body
    const osc = ctx.createOscillator();
    const bodyOsc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * (1.85 * punch), now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.048);

    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(freq * 1.12, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(freq * 0.98, now + 0.09);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620 + vol * 580, now);
    lp.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.19 * vol, now + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    osc.connect(lp);
    bodyOsc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    bodyOsc.start(now);
    osc.stop(now + 0.22);
    bodyOsc.stop(now + 0.22);
  }

  private triggerNoiseHit(
    ctx: AudioContext,
    now: number,
    vol: number,
    hpFreq: number,
    dur: number,
    bp = false
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = bp ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(hpFreq, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  private triggerChord(
    ctx: AudioContext,
    now: number,
    notes: number[],
    vol: number,
    type: OscillatorType,
    dur: number,
    cutoff = 1800
  ): void {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    lp.connect(gain);
    gain.connect(ctx.destination);

    for (const f of notes) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now);
      osc.connect(lp);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
  }

  private triggerLeadNote(
    ctx: AudioContext,
    now: number,
    freq: number,
    vol: number,
    type: OscillatorType,
    dur: number,
    cutoff = 2400
  ): void {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // === MULTI-GENRE STEP SEQUENCER ===
  private playGenreStep(
    ctx: AudioContext,
    now: number,
    step: number,
    bar: number,
    vol: number,
    genre: MusicGenreId
  ): void {
    // 1. AMAPIANO (Private School Soulful Yanos — Flagship!)
    if (genre === 'amapiano') {
      // Soft steady house kick
      if (step % 4 === 0) {
        this.triggerKick(ctx, now, vol * 0.85, 132, 44, 0.14);
      }
      // Iconic continuous cabasa / shaker pattern (16th-note swing feel)
      const shakerAccents = [0.028, 0.014, 0.042, 0.018];
      this.triggerNoiseHit(ctx, now, shakerAccents[step % 4] * vol, 6200, 0.032);

      // Percussive woodblock / rimshot on off-steps
      if (step === 6 || step === 14) {
        this.triggerLeadNote(ctx, now, 780, 0.032 * vol, 'triangle', 0.04, 1600);
      }

      // Signature syncopated Log Drum bounce!
      const logPattern: Record<number, number> = {
        0: 65.41, // C2
        3: 73.42, // D2
        6: 98.0,  // G2
        10: 87.31, // F2
        12: 65.41,
        14: 110.0, // A2
        15: 98.0,
      };
      const barTranspose = [1.0, 1.0, 1.122, 0.891][bar];
      if (logPattern[step] !== undefined) {
        this.triggerLogDrum(ctx, now, logPattern[step] * barTranspose, vol, 1.05);
      }

      // Soulful Rhodes Jazz 7th Chords (Dm9 -> G13 -> Cmaj9 -> Am9)
      if (step === 0 || step === 10) {
        const chords = [
          [293.66, 349.23, 440.0, 523.25], // Dm7
          [246.94, 329.63, 392.0, 493.88], // Em7 / G6
          [261.63, 329.63, 392.0, 493.88], // Cmaj7
          [220.0, 261.63, 329.63, 392.0],  // Am7
        ];
        this.triggerChord(ctx, now, chords[bar], 0.032 * vol, 'sine', 0.48, 1400);
      }

      // Airy Amapiano whistle / flute sparkle
      const whistle: Record<number, number> = { 2: 880, 7: 1046.5, 11: 987.77 };
      if (bar % 2 === 1 && whistle[step]) {
        this.triggerLeadNote(ctx, now, whistle[step], 0.025 * vol, 'sine', 0.22, 2200);
      }
      return;
    }

    // 2. AMAPIANO SGIJA (Hard Rolling Log Drums + Street Bounce)
    if (genre === 'sgija') {
      if (step % 4 === 0) {
        this.triggerKick(ctx, now, vol * 0.95, 150, 38, 0.15);
      }
      if (step % 2 === 1) {
        this.triggerNoiseHit(ctx, now, 0.048 * vol, 5800, 0.03);
      }
      if (step === 4 || step === 12) {
        this.triggerNoiseHit(ctx, now, 0.065 * vol, 1800, 0.06, true);
      }
      // Dense rolling Sgija log drum triplets/syncopation
      const sgijaSteps: Record<number, number> = {
        0: 55.0,
        2: 82.41,
        3: 65.41,
        6: 98.0,
        8: 55.0,
        10: 73.42,
        11: 98.0,
        13: 82.41,
        14: 110.0,
        15: 65.41,
      };
      if (sgijaSteps[step] !== undefined) {
        const mod = bar === 3 ? 1.189 : 1.0;
        this.triggerLogDrum(ctx, now, sgijaSteps[step] * mod, vol * 1.15, 1.35);
      }
      if (step === 0 || step === 8) {
        const darkStab = bar % 2 === 0 ? [220, 261.63, 329.63] : [196, 246.94, 293.66];
        this.triggerChord(ctx, now, darkStab, 0.026 * vol, 'triangle', 0.24, 1100);
      }
      return;
    }

    // 3. AFROBEATS (Syncopated Clave + Marimba Guitar Plucks)
    if (genre === 'afrobeats') {
      if (step === 0 || step === 6 || step === 8 || step === 14) {
        this.triggerKick(ctx, now, vol * 0.9, 138, 44, 0.14);
      }
      // Classic Afrobeats rimshot clave (steps 3, 6, 11, 14)
      if (step === 3 || step === 6 || step === 11 || step === 14) {
        this.triggerLeadNote(ctx, now, 620, 0.055 * vol, 'triangle', 0.045, 1900);
      }
      if (step % 2 === 0) {
        this.triggerNoiseHit(ctx, now, 0.03 * vol, 7000, 0.025);
      }
      // Warm bouncy bass
      const bassRoots = [73.42, 87.31, 98.0, 65.41];
      if (step === 0 || step === 6 || step === 10) {
        this.triggerLeadNote(ctx, now, bassRoots[bar], 0.13 * vol, 'sine', 0.22, 420);
      }
      // Plucky Afrobeats chord guitar
      if (step === 0 || step === 3 || step === 8 || step === 12) {
        const chords = [
          [293.66, 369.99, 440.0],
          [349.23, 440.0, 523.25],
          [392.0, 493.88, 587.33],
          [261.63, 329.63, 392.0],
        ];
        this.triggerChord(ctx, now, chords[bar], 0.03 * vol, 'triangle', 0.16, 1700);
      }
      return;
    }

    // 4. HIP-HOP / TRAP (Booming 808s + Rapid Hi-Hat Rolls + Half-Time Snare)
    if (genre === 'hiphop') {
      if (step === 0 || step === 7 || step === 10) {
        this.triggerKick(ctx, now, vol * 1.1, 125, 34, 0.28);
      }
      // Crisp trap snare on step 8
      if (step === 8) {
        this.triggerNoiseHit(ctx, now, 0.1 * vol, 1600, 0.11, true);
        this.triggerLeadNote(ctx, now, 195, 0.07 * vol, 'triangle', 0.08, 900);
      }
      // Rapid hi-hats + roll on steps 12-15
      if (step % 2 === 0 || step >= 12) {
        this.triggerNoiseHit(ctx, now, (step >= 12 ? 0.04 : 0.032) * vol, 8500, 0.024);
      }
      // Deep 808 bassline
      const trap808 = [55.0, 55.0, 65.41, 49.0];
      if (step === 0 || step === 10) {
        this.triggerLeadNote(ctx, now, trap808[bar], 0.17 * vol, 'sine', 0.36, 260);
      }
      // Dark trap bell melody
      const bell: Record<number, number> = { 0: 440, 3: 523.25, 6: 493.88, 12: 659.25 };
      if (bell[step]) {
        this.triggerLeadNote(ctx, now, bell[step], 0.038 * vol, 'sine', 0.24, 2400);
      }
      return;
    }

    // 5. HOUSE / GQOM (Driving 4-on-the-Floor Club Groove)
    if (genre === 'house') {
      if (step % 4 === 0) {
        this.triggerKick(ctx, now, vol * 1.0, 152, 42, 0.15);
      }
      if (step % 4 === 2) {
        this.triggerNoiseHit(ctx, now, 0.055 * vol, 7200, 0.05);
      }
      if (step === 4 || step === 12) {
        this.triggerNoiseHit(ctx, now, 0.075 * vol, 2100, 0.08, true);
      }
      const houseBass = [65.41, 73.42, 82.41, 73.42];
      if (step % 2 === 1) {
        this.triggerLeadNote(ctx, now, houseBass[bar], 0.12 * vol, 'sawtooth', 0.13, 460);
      }
      if (step === 2 || step === 10 || step === 14) {
        const stabs = bar % 2 === 0 ? [261.63, 311.13, 392.0] : [293.66, 349.23, 440.0];
        this.triggerChord(ctx, now, stabs, 0.034 * vol, 'sawtooth', 0.15, 1300);
      }
      return;
    }

    // 6. R&B / SLOW JAM (Silky Chords + Snaps + Smooth Sub)
    if (genre === 'rnb') {
      if (step === 0 || step === 10) {
        this.triggerKick(ctx, now, vol * 0.85, 118, 40, 0.18);
      }
      if (step === 4 || step === 12) {
        this.triggerNoiseHit(ctx, now, 0.06 * vol, 2600, 0.055, true);
      }
      if (step === 0 || step === 8) {
        const rnbChords = [
          [220.0, 261.63, 329.63, 392.0],
          [196.0, 246.94, 293.66, 369.99],
          [174.61, 220.0, 261.63, 329.63],
          [164.81, 207.65, 246.94, 329.63],
        ];
        this.triggerChord(ctx, now, rnbChords[bar], 0.036 * vol, 'sine', 0.62, 1200);
        this.triggerLeadNote(ctx, now, rnbChords[bar][0] * 0.5, 0.12 * vol, 'sine', 0.5, 320);
      }
      const rnbLead: Record<number, number> = { 6: 659.25, 14: 587.33 };
      if (rnbLead[step]) {
        this.triggerLeadNote(ctx, now, rnbLead[step], 0.026 * vol, 'sine', 0.34, 1800);
      }
      return;
    }

    // 7. POP / DANCE EDM (Anthemic Festival Chords + Lead)
    if (genre === 'pop') {
      if (step % 4 === 0) {
        this.triggerKick(ctx, now, vol * 0.95, 155, 45, 0.15);
      }
      if (step === 4 || step === 12) {
        this.triggerNoiseHit(ctx, now, 0.07 * vol, 2200, 0.075, true);
      }
      if (step % 2 === 1) {
        this.triggerNoiseHit(ctx, now, 0.038 * vol, 7500, 0.028);
      }
      const popChords = [
        [261.63, 329.63, 392.0],
        [196.0, 246.94, 293.66],
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
      ];
      if (step === 0 || step === 6 || step === 12) {
        this.triggerChord(ctx, now, popChords[bar], 0.036 * vol, 'sawtooth', 0.24, 2100);
      }
      const edmLead: Record<number, number> = { 0: 523.25, 3: 659.25, 6: 783.99, 10: 659.25, 14: 587.33 };
      if (edmLead[step]) {
        this.triggerLeadNote(ctx, now, edmLead[step], 0.042 * vol, 'sawtooth', 0.18, 2600);
      }
      return;
    }

    // 8. LO-FI / JAZZ (Warm Study Chords + Dusty Boom-Bap)
    if (genre === 'lofi') {
      if (step === 0 || step === 10) {
        this.triggerKick(ctx, now, vol * 0.72, 105, 42, 0.16);
      }
      if (step === 4 || step === 12) {
        this.triggerNoiseHit(ctx, now, 0.048 * vol, 1400, 0.07, true);
      }
      if (step % 2 === 0) {
        this.triggerNoiseHit(ctx, now, 0.018 * vol, 4800, 0.02);
      }
      if (step === 0) {
        const lofiChords = [
          [261.63, 329.63, 392.0, 493.88],
          [220.0, 261.63, 329.63, 392.0],
          [293.66, 349.23, 440.0, 523.25],
          [196.0, 246.94, 329.63, 392.0],
        ];
        this.triggerChord(ctx, now, lofiChords[bar], 0.034 * vol, 'triangle', 0.8, 950);
      }
      return;
    }

    // 9. ROCK / SYNTHWAVE (Driving 8th Bass + Power Chords)
    if (genre === 'rock') {
      if (step === 0 || step === 6 || step === 8 || step === 14) {
        this.triggerKick(ctx, now, vol * 0.92, 145, 45, 0.14);
      }
      if (step === 4 || step === 12) {
        this.triggerNoiseHit(ctx, now, 0.095 * vol, 1700, 0.1, true);
      }
      if (step % 2 === 0) {
        const rockRoots = [82.41, 82.41, 65.41, 73.42];
        this.triggerLeadNote(ctx, now, rockRoots[bar], 0.11 * vol, 'sawtooth', 0.11, 780);
      }
      if (step === 0 || step === 6 || step === 12) {
        const powerChords = [
          [164.81, 246.94, 329.63],
          [164.81, 246.94, 329.63],
          [130.81, 196.0, 261.63],
          [146.83, 220.0, 293.66],
        ];
        this.triggerChord(ctx, now, powerChords[bar], 0.036 * vol, 'sawtooth', 0.22, 1900);
      }
    }
  }

  public updateCarEngine(active: boolean, speedRatio: number): void {
    if (!active || !this.sfxEnabled) {
      this.stopEngine();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    if (!this.engineOsc) {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(50, ctx.currentTime);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(200, ctx.currentTime);
      gain.gain.setValueAtTime(0.022, ctx.currentTime);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.engineOsc = osc;
      this.engineGain = gain;
    }
    const targetFreq = 46 + Math.min(1.2, Math.abs(speedRatio)) * 90;
    this.engineOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.06);
    if (this.engineGain) {
      // Keep engine slightly softer when car radio is pumping so the music shines!
      const base = this.carRadioOn && this.musicEnabled ? 0.016 : 0.026;
      this.engineGain.gain.setTargetAtTime(base + Math.abs(speedRatio) * 0.018, ctx.currentTime, 0.08);
    }
  }

  public stopEngine(): void {
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
        this.engineOsc.disconnect();
      } catch {
        // ignore
      }
      this.engineOsc = null;
    }
    if (this.engineGain) {
      this.engineGain.disconnect();
      this.engineGain = null;
    }
  }

  public playHorn(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [349.23, 440.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.02);
      gain.gain.setValueAtTime(0.065, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    });
  }

  public playCarDoor(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.09);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playDoorToggle(opening: boolean): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    if (opening) {
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.12);
    } else {
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playDrinkSip(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [310, 420, 560].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.32, t + 0.06);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  public playTextSent(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playHussClick(comboLevel: number, isOverdrive: boolean): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.startMusicLoop();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isOverdrive ? 'sawtooth' : 'triangle';

    const baseFreq = 195 + Math.min(comboLevel, 25) * 11 + (isOverdrive ? 85 : 0);
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isOverdrive ? 0.12 : 0.095, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isOverdrive ? 2600 : 1600, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playUpgrade(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  public playFomoPing(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [520, 680].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    });
  }

  public playRejectWin(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [330, 495, 660];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const t = now + i * 0.04;
      osc.frequency.setValueAtTime(freq, t);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  public playDronePop(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playPunch(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playBlasterShot(heavy = false): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Punchy sci-fi/arcade Roblox blaster pop + descending chirp
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = heavy ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(heavy ? 520 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 72 : 140, now + (heavy ? 0.16 : 0.1));

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(heavy ? 1800 : 2800, now);

    gain.gain.setValueAtTime(heavy ? 0.13 : 0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.17 : 0.11));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (heavy ? 0.18 : 0.12));

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(heavy ? 0.09 : 0.045, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      src.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.08);
    }
  }

  public playHitImpact(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playKoFanfare(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392, 523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  public playCrashImpact(intensity = 0.7): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const mag = Math.max(0.2, Math.min(1.2, intensity));

    // Heavy metallic thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145 * mag + 45, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900 + mag * 700, now);
    gain.gain.setValueAtTime(0.18 * mag, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);

    // Metallic crunch noise burst
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.Q.setValueAtTime(1.1, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.22 * mag, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.2);
    }
  }

  public playExplosion(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sub-bass shockwave boom
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.65);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.75);

    // Roaring explosion noise
    const len = Math.floor(ctx.sampleRate * 0.65);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 0.7);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.6);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.66);
  }

  public playFireCrackle(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200 + Math.random() * 1400, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.09);
  }

  public playWastedTone(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [146.83, 110.0, 73.42].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.14;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.65);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.72);
    });
  }

  /** Audible club/party hype chant: "HUSS! HUSS! HUSS!" via speech synthesis + energetic vocal formant synth */
  public playHussChant(): void {
    if (!this.sfxEnabled) return;

    // 1. Real spoken voice via Web Speech API ("Huss! Huss! Huss!")
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance('Huss! Huss! Huss!');
        utter.rate = 1.18;
        utter.pitch = 1.06;
        utter.volume = 1.0;
        const voices = window.speechSynthesis.getVoices();
        const eng = voices.find((v) => v.lang.startsWith('en') && /male|daniel|alex|google us/i.test(v.name)) ||
          voices.find((v) => v.lang.startsWith('en'));
        if (eng) utter.voice = eng;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Fallback synth below guarantees audible chant even if SpeechSynthesis is restricted
    }

    // 2. Rhythmic 3-beat crowd hype backing chant ("HUSS! HUSS! HUSS!")
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.34, 0.68].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const baseHz = 155 + idx * 14;
      osc.frequency.setValueAtTime(baseHz, t);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 0.84, t + 0.22);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(680, t);
      bp.Q.setValueAtTime(3.2, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
      osc.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);

      // Breath "ss!" sibilant tail for each "Huss!"
      this.triggerNoiseHit(ctx, t + 0.12, 0.075, 4200, 0.11, false);
    });
  }

  public playEatCrunch(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.26, 0.52].forEach((off) => {
      this.triggerNoiseHit(ctx, now + off, 0.14, 1450, 0.09, true);
      this.triggerNoiseHit(ctx, now + off + 0.04, 0.09, 2600, 0.06, false);
    });
  }

  public playWaterSplash(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.triggerNoiseHit(ctx, now, 0.11, 950, 0.22, true);
    this.triggerNoiseHit(ctx, now + 0.06, 0.07, 2100, 0.16, false);
  }

  public playPickupChime(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }

  public playSleepChime(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 329.63, 261.63].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.14;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /** Realistic gas pump flow + automatic nozzle click & tank-full chime */
  public playFuelPump(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Rhythmic pressurized fuel flow pulses (0s -> 1.05s)
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.17;
      this.triggerNoiseHit(ctx, t, 0.065, 620 + i * 95, 0.13, true);
      const glug = ctx.createOscillator();
      const gain = ctx.createGain();
      glug.type = 'sine';
      glug.frequency.setValueAtTime(175 + i * 24, t);
      glug.frequency.exponentialRampToValueAtTime(240 + i * 32, t + 0.11);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      glug.connect(gain);
      gain.connect(ctx.destination);
      glug.start(t);
      glug.stop(t + 0.13);
    }

    // 2. Crisp nozzle auto-shutoff metallic click + full tank chime at 1.12s
    const clickT = now + 1.12;
    this.triggerNoiseHit(ctx, clickT, 0.13, 2800, 0.04, false);
    [587.33, 880.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = clickT + 0.05 + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }
}

export const hussAudio = new HussAudioEngine();
