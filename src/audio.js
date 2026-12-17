// Web Audio API procedural sound & upbeat platformer music engine

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicVolume = 0.55;
    this.sfxVolume = 0.75;
    this.currentTrack = null;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.coinStreak = 0;
    this.lastCoinTime = 0;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume * 0.22;
      this.sfxGain.gain.value = this.sfxVolume * 0.38;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  setVolumes(musicVol, sfxVol) {
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.22, this.ctx.currentTime, 0.04);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.38, this.ctx.currentTime, 0.04);
    }
  }

  tone(freq, duration, { type = 'triangle', start = 0, vol = 0.5, slideTo = null, bus = 'sfx' } = {}) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(bus === 'music' ? this.musicGain : this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration, { vol = 0.25, highpass = 900 } = {}) {
    if (!this.ensureContext()) return;
    const sampleRate = this.ctx.sampleRate;
    const len = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start();
  }

  // --- SFX ---
  playHover() {
    this.tone(540, 0.045, { type: 'sine', vol: 0.22, slideTo: 660 });
  }

  playClick() {
    this.tone(480, 0.06, { type: 'triangle', vol: 0.35, slideTo: 780 });
    this.tone(720, 0.07, { type: 'sine', start: 0.035, vol: 0.28, slideTo: 960 });
  }

  playBack() {
    this.tone(420, 0.07, { type: 'triangle', vol: 0.3, slideTo: 260 });
  }

  playMapStep() {
    this.tone(330, 0.05, { type: 'sine', vol: 0.24, slideTo: 490 });
  }

  playJump() {
    this.tone(260, 0.14, { type: 'triangle', vol: 0.45, slideTo: 640 });
    this.tone(390, 0.1, { type: 'sine', start: 0.03, vol: 0.22, slideTo: 780 });
  }

  playBounce() {
    this.tone(210, 0.22, { type: 'sine', vol: 0.55, slideTo: 860 });
    this.tone(420, 0.14, { type: 'triangle', start: 0.04, vol: 0.3, slideTo: 980 });
  }

  playGlide() {
    this.tone(480, 0.06, { type: 'sine', vol: 0.14, slideTo: 540 });
  }

  playLand() {
    this.tone(130, 0.07, { type: 'sine', vol: 0.28, slideTo: 65 });
    this.noise(0.05, { vol: 0.12, highpass: 600 });
  }

  playPunch() {
    this.tone(240, 0.09, { type: 'sawtooth', vol: 0.32, slideTo: 95 });
    this.noise(0.08, { vol: 0.22, highpass: 1200 });
  }

  playCrateBreak() {
    this.noise(0.14, { vol: 0.36, highpass: 450 });
    this.tone(180, 0.12, { type: 'square', vol: 0.32, slideTo: 70 });
    this.tone(520, 0.11, { type: 'triangle', start: 0.04, vol: 0.26, slideTo: 780 });
  }

  playCoin() {
    const now = performance.now();
    if (now - this.lastCoinTime < 650) {
      this.coinStreak = Math.min(8, this.coinStreak + 1);
    } else {
      this.coinStreak = 0;
    }
    this.lastCoinTime = now;
    const base = 880 * Math.pow(1.06, this.coinStreak);
    this.tone(base, 0.07, { type: 'sine', vol: 0.38 });
    this.tone(base * 1.333, 0.14, { type: 'triangle', start: 0.055, vol: 0.38 });
  }

  playStarCoin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.18, { type: 'triangle', start: idx * 0.055, vol: 0.45 });
    });
  }

  playStomp() {
    this.tone(220, 0.09, { type: 'square', vol: 0.36, slideTo: 460 });
    this.tone(520, 0.12, { type: 'triangle', start: 0.05, vol: 0.34, slideTo: 720 });
  }

  playHurt() {
    this.tone(300, 0.12, { type: 'sawtooth', vol: 0.42, slideTo: 120 });
    this.tone(200, 0.18, { type: 'square', start: 0.08, vol: 0.34, slideTo: 85 });
  }

  playStarPickup() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.tone(n, 0.2, { type: 'triangle', start: i * 0.06, vol: 0.45 });
    });
  }

  playVictory() {
    const melody = [
      [523.25, 0.0, 0.13],
      [659.25, 0.13, 0.13],
      [783.99, 0.26, 0.13],
      [1046.5, 0.39, 0.24],
      [783.99, 0.65, 0.14],
      [1046.5, 0.8, 0.48],
    ];
    for (const [f, s, d] of melody) {
      this.tone(f, d, { type: 'triangle', start: s, vol: 0.48 });
      this.tone(f * 0.5, d, { type: 'sine', start: s, vol: 0.22 });
    }
  }

  playUnlock() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => this.tone(n, 0.18, { type: 'triangle', start: i * 0.08, vol: 0.4 }));
  }

  // --- PROCEDURAL MUSIC ---
  startMusic(track) {
    if (this.currentTrack === track && this.musicTimer) return;
    this.stopMusic();
    this.currentTrack = track;
    this.stepIndex = 0;

    const TRACKS = {
      menu: {
        tempo: 215,
        lead: [523, 659, 784, 659, 880, 784, 659, 587, 523, 659, 784, 1047, 880, 784, 659, 0],
        bass: [262, 0, 196, 0, 220, 0, 196, 0, 175, 0, 196, 0, 262, 0, 196, 0],
      },
      map: {
        tempo: 230,
        lead: [392, 523, 587, 659, 587, 523, 440, 0, 392, 494, 587, 784, 659, 587, 523, 0],
        bass: [196, 0, 262, 0, 220, 0, 175, 0, 196, 0, 247, 0, 262, 0, 196, 0],
      },
      meadow: {
        tempo: 170,
        lead: [659, 659, 0, 659, 0, 523, 659, 0, 784, 0, 392, 0, 523, 0, 392, 330],
        bass: [262, 196, 262, 196, 220, 165, 220, 165, 196, 147, 196, 147, 262, 196, 262, 196],
      },
      castle: {
        tempo: 155,
        lead: [330, 392, 466, 392, 330, 311, 330, 0, 294, 349, 440, 349, 330, 294, 247, 0],
        bass: [110, 110, 147, 110, 131, 110, 123, 110, 110, 110, 147, 110, 165, 147, 123, 110],
      },
      star: {
        tempo: 112,
        lead: [784, 784, 880, 784, 1047, 988, 880, 784, 698, 698, 784, 698, 988, 880, 784, 659],
        bass: [262, 330, 392, 330, 262, 330, 392, 330, 220, 294, 349, 294, 196, 247, 294, 247],
      },
    };

    const data = TRACKS[track] || TRACKS.meadow;
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.musicVolume <= 0.01) return;
      const i = this.stepIndex % data.lead.length;
      const lf = data.lead[i];
      const bf = data.bass[i];
      if (lf > 0) {
        this.tone(lf, (data.tempo / 1000) * 0.82, {
          type: track === 'castle' ? 'sawtooth' : 'triangle',
          vol: track === 'castle' ? 0.24 : 0.34,
          bus: 'music',
        });
      }
      if (bf > 0) {
        this.tone(bf, (data.tempo / 1000) * 0.9, {
          type: 'sine',
          vol: 0.38,
          bus: 'music',
        });
      }
      this.stepIndex++;
    }, data.tempo);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentTrack = null;
  }
}

export const sound = new SoundEngine();
