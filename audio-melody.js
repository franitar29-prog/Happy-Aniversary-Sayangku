/**
 * Pemutar Instrumen "Ndoro Ayu" (Web Audio API - Nuansa Piano & Akustik Romantis ~80 BPM).
 * Digunakan otomatis apabila pengguna belum mengunggah file MP3 eksternal,
 * sehingga lagu instrumen Ndoro Ayu tetap langsung mengalun secara offline.
 */
class RomanticMelodyPlayer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filterNode = null;
    this.isPlaying = false;
    this.timerId = null;
    this.stepIndex = 0;

    // Frekuensi nada tangga nada C Mayor (C4 - G5) + bas hangat
    const N = {
      G2: 98.0,
      A2: 110.0,
      B2: 123.47,
      C3: 130.81,
      D3: 146.83,
      E3: 164.81,
      F3: 174.61,
      G3: 196.0,
      A3: 220.0,
      B3: 246.94,
      C4: 261.63,
      D4: 293.66,
      E4: 329.63,
      F4: 349.23,
      G4: 392.0,
      A4: 440.0,
      B4: 493.88,
      C5: 523.25,
      D5: 587.33,
      E5: 659.25,
      F5: 698.46,
      G5: 783.99
    };

    // Tempo santai romantis ~80 BPM (1 ketuk = 0.75 detik)
    const Q = 0.75;
    const E = 0.375;
    const H = 1.5;

    // Progresi akor & melodi "Ndoro Ayu":
    // Intro: C - F - G - C | Am - Em - F - G
    // Verse: C - F - G - C - G/B - Am - Dm - G - C
    // Reff : C - F - G - C - G/B - Am - Dm - G - C | F - G - C - G/B - Am - Dm - G - C
    this.sequence = [
      // === INTRO ===
      { chord: [N.C3, N.G3, N.E4], melody: N.E4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.C5, dur: E },
      { chord: [], melody: N.G4, dur: E },

      { chord: [N.F3, N.C4, N.A4], melody: N.A4, dur: E },
      { chord: [], melody: N.C5, dur: E },
      { chord: [], melody: N.A4, dur: E },
      { chord: [], melody: N.F4, dur: E },

      { chord: [N.G2, N.D3, N.B3], melody: N.G4, dur: E },
      { chord: [], melody: N.B4, dur: E },
      { chord: [], melody: N.D5, dur: E },
      { chord: [], melody: N.B4, dur: E },

      { chord: [N.C3, N.G3, N.E4], melody: N.C5, dur: Q },
      { chord: [], melody: N.G4, dur: Q },

      // === VERSE ("Walaupun sering nesu, sedino ping telu...") ===
      { chord: [N.C3, N.G3, N.E4], melody: N.G4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [N.F3, N.C4, N.A4], melody: N.A4, dur: Q },
      { chord: [], melody: N.A4, dur: E },
      { chord: [], melody: N.G4, dur: E },

      { chord: [N.G2, N.D3, N.B3], melody: N.G4, dur: E },
      { chord: [], melody: N.F4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [N.C3, N.G3, N.E4], melody: N.F4, dur: E },
      { chord: [N.B2, N.G3, N.D4], melody: N.G4, dur: Q + E },

      // "Enjing sonten ndalu, howone mecucu..."
      { chord: [N.A2, N.E3, N.C4], melody: N.D4, dur: E },
      { chord: [], melody: N.D4, dur: E },
      { chord: [], melody: N.F4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [N.D3, N.A3, N.F4], melody: N.G4, dur: Q },
      { chord: [], melody: N.F4, dur: E },
      { chord: [], melody: N.D4, dur: E },

      { chord: [N.G2, N.D3, N.B3], melody: N.D4, dur: E },
      { chord: [], melody: N.D4, dur: E },
      { chord: [], melody: N.F4, dur: E },
      { chord: [], melody: N.D4, dur: E },
      { chord: [N.C3, N.G3, N.E4], melody: N.F4, dur: E },
      { chord: [N.G2, N.D3, N.B3], melody: N.E4, dur: Q + E },

      // === CHORUS / REFF ("Ndah bungahe saget sesandingan, kalih ndoro ayu...") ===
      { chord: [N.C3, N.G3, N.E4], melody: N.G4, dur: Q },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.F4, dur: E },
      { chord: [N.F3, N.C4, N.A4], melody: N.F4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.F4, dur: E },

      { chord: [N.G2, N.D3, N.B3], melody: N.G4, dur: E },
      { chord: [], melody: N.D4, dur: E },
      { chord: [], melody: N.F4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [N.C3, N.G3, N.E4], melody: N.G4, dur: Q },
      { chord: [N.B2, N.G3, N.D4], melody: N.F4, dur: Q },

      // "Bakal tak eman-eman, tak sayang-sayang..."
      { chord: [N.A2, N.E3, N.C4], melody: N.D4, dur: E },
      { chord: [], melody: N.D4, dur: E },
      { chord: [], melody: N.F4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [N.D3, N.A3, N.F4], melody: N.G4, dur: E },
      { chord: [], melody: N.A4, dur: E },
      { chord: [], melody: N.D5, dur: Q },

      { chord: [N.G2, N.D3, N.B3], melody: N.D5, dur: E },
      { chord: [], melody: N.C5, dur: E },
      { chord: [], melody: N.A4, dur: E },
      { chord: [], melody: N.C5, dur: E },
      { chord: [N.C3, N.G3, N.E4], melody: N.A4, dur: Q },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.C5, dur: E },

      // "Cah ayu sigarane atiku, manise esem guyumu..."
      { chord: [N.F3, N.C4, N.A4], melody: N.D5, dur: E },
      { chord: [], melody: N.D5, dur: E },
      { chord: [], melody: N.F5, dur: E },
      { chord: [], melody: N.D5, dur: E },
      { chord: [], melody: N.D5, dur: E },
      { chord: [], melody: N.C5, dur: E },
      { chord: [], melody: N.C5, dur: E },
      { chord: [], melody: N.A4, dur: E },

      { chord: [N.G2, N.D3, N.B3], melody: N.G4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [], melody: N.A4, dur: E },
      { chord: [], melody: N.G4, dur: E },
      { chord: [N.C3, N.G3, N.E4], melody: N.G4, dur: E },
      { chord: [N.B2, N.G3, N.D4], melody: N.C5, dur: E },
      { chord: [], melody: N.G4, dur: Q },

      // "Garai kesemsem ning saben wektu..."
      { chord: [N.A2, N.E3, N.C4], melody: N.D4, dur: E },
      { chord: [], melody: N.D4, dur: E },
      { chord: [], melody: N.F4, dur: E },
      { chord: [], melody: N.D4, dur: E },
      { chord: [N.D3, N.A3, N.F4], melody: N.D4, dur: Q },
      { chord: [], melody: N.G4, dur: Q },

      { chord: [N.G2, N.D3, N.B3], melody: N.G4, dur: E },
      { chord: [], melody: N.A4, dur: E },
      { chord: [], melody: N.C5, dur: E },
      { chord: [], melody: N.A4, dur: E },
      { chord: [N.C3, N.G3, N.E4], melody: N.G4, dur: H }
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = "lowpass";
      this.filterNode.frequency.value = 2600;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      return this.ctx.resume();
    }
    return Promise.resolve();
  }

  playTone(freq, startTime, duration, volume = 0.16, isMelody = false) {
    if (!this.ctx || !this.filterNode) return;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const harmGain = this.ctx.createGain();

    osc.type = isMelody ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    harmonic.type = "sine";
    harmonic.frequency.setValueAtTime(freq * 2, startTime);
    harmGain.gain.setValueAtTime(isMelody ? 0.18 : 0.08, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(volume, startTime + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 1.6);

    osc.connect(env);
    harmonic.connect(harmGain);
    harmGain.connect(env);
    env.connect(this.filterNode);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + duration * 1.65);
    harmonic.stop(startTime + duration * 1.65);
  }

  scheduleNext() {
    if (!this.isPlaying || !this.ctx) return;

    const step = this.sequence[this.stepIndex];
    const now = this.ctx.currentTime + 0.04;

    if (step.chord && step.chord.length > 0) {
      step.chord.forEach((freq, idx) => {
        this.playTone(freq, now + idx * 0.035, step.dur * 2.2, 0.085, false);
      });
    }

    if (step.melody) {
      this.playTone(step.melody, now, step.dur * 1.35, 0.17, true);
    }

    this.stepIndex = (this.stepIndex + 1) % this.sequence.length;
    this.timerId = window.setTimeout(() => this.scheduleNext(), step.dur * 1000);
  }

  async play() {
    if (this.isPlaying) return;
    await this.ensureContext();
    this.isPlaying = true;
    this.scheduleNext();
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  stop() {
    this.pause();
    this.stepIndex = 0;
  }
}

window.RomanticMelodyPlayer = RomanticMelodyPlayer;
