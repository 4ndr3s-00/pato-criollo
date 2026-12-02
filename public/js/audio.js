// Sintetizador WebAudio puro (cero archivos externos, cero dependencias).
// Se desbloquea en el primer gesto real del usuario en PC o boton "Activar audio".

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.noiseBuffer = this._createNoiseBuffer(this.ctx);
    }
    return this.ctx;
  }

  _createNoiseBuffer(ctx) {
    const length = ctx.sampleRate * 0.6;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx.state === "running";
  }

  isLocked() {
    return !this.ctx || this.ctx.state !== "running";
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _playTone(freqStart, freqEnd, duration, type = "square", gain = 0.14) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + duration);

    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  _playNoise(duration, filterFreq = 1200, gain = 0.18, filterType = "lowpass") {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running" || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration);
  }

  playJump() {
    this._playTone(220, 520, 0.11, "square", 0.09);
  }

  playFlutter() {
    this._playTone(340, 260, 0.05, "triangle", 0.05);
  }

  playPickup() {
    this._playTone(440, 680, 0.09, "triangle", 0.11);
  }

  playArmorPickup() {
    this._playTone(520, 880, 0.11, "triangle", 0.13);
    setTimeout(() => this._playTone(740, 1040, 0.1, "sine", 0.11), 55);
  }

  playArmorBreak() {
    this._playNoise(0.16, 1800, 0.22, "bandpass");
    this._playTone(620, 180, 0.14, "square", 0.14);
  }

  playThrow() {
    this._playTone(320, 140, 0.1, "sine", 0.1);
  }

  playEmptyClick() {
    this._playTone(900, 500, 0.03, "square", 0.07);
  }

  playShoot(weaponId) {
    switch (weaponId) {
      case "escopeta":
      case "doble_canon":
        this._playNoise(0.24, 1500, 0.27, "lowpass");
        this._playTone(170, 50, 0.18, "sawtooth", 0.15);
        break;
      case "francotirador":
        this._playNoise(0.26, 2600, 0.22, "bandpass");
        this._playTone(880, 140, 0.2, "sawtooth", 0.15);
        break;
      case "subfusil":
      case "ametralladora":
        this._playNoise(0.06, 2300, 0.12, "bandpass");
        this._playTone(340, 150, 0.05, "square", 0.08);
        break;
      case "lanzallamas":
        this._playNoise(0.09, 850, 0.09, "bandpass");
        break;
      case "rebotador":
      case "taser":
        this._playTone(920, 320, 0.14, "sine", 0.12);
        this._playTone(1240, 500, 0.1, "triangle", 0.08);
        break;
      case "machete":
      case "chancla":
        this._playNoise(0.11, 2400, 0.13, "highpass");
        this._playTone(540, 190, 0.09, "triangle", 0.09);
        break;
      case "lanzagranadas":
      case "volador":
      case "tejo":
        this._playNoise(0.18, 900, 0.18, "lowpass");
        this._playTone(210, 80, 0.18, "sawtooth", 0.12);
        break;
      case "mina":
        this._playTone(280, 190, 0.07, "sine", 0.09);
        break;
      default:
        this._playNoise(0.09, 2000, 0.14, "bandpass");
        this._playTone(420, 150, 0.08, "square", 0.1);
    }
  }

  playExplosion() {
    this._playNoise(0.45, 650, 0.32, "lowpass");
    this._playTone(130, 32, 0.4, "sawtooth", 0.2);
  }

  playRicochet() {
    this._playTone(1100, 1850, 0.08, "sine", 0.09);
  }

  playDeflect() {
    this._playTone(1400, 2100, 0.09, "triangle", 0.12);
  }

  playHatPop() {
    this._playTone(520, 240, 0.11, "triangle", 0.11);
  }

  playKO() {
    this._playTone(380, 95, 0.26, "sawtooth", 0.15);
    this._playNoise(0.14, 1400, 0.12, "lowpass");
  }

  playGrito(pitch = 330) {
    this._playTone(pitch, pitch * 1.45, 0.09, "sawtooth", 0.11);
    setTimeout(() => {
      this._playTone(pitch * 1.35, pitch * 0.9, 0.12, "square", 0.09);
    }, 65);
  }

  playRoundWin() {
    const notes = [440, 554, 659, 880];
    notes.forEach((f, idx) => {
      setTimeout(() => this._playTone(f, f * 1.02, 0.13, "triangle", 0.12), idx * 75);
    });
  }

  playChampion() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((f, idx) => {
      setTimeout(() => this._playTone(f, f * 1.03, 0.22, "square", 0.12), idx * 105);
    });
  }
}

export const audio = new SoundEngine();
