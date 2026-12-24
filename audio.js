/* =========================================================
   WEB AUDIO API PROCEDURAL CYBER SYNTHESIZER (ZERO ASSETS)
   ========================================================= */

class CyberAudio {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    if (this.enabled) {
      this.ensureContext();
      this.playBoot();
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  tone(freq, dur = 0.08, type = "sine", gainVal = 0.06, slideTo = null, delay = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playBoot() {
    this.tone(330, 0.09, "triangle", 0.05, 520, 0);
    this.tone(520, 0.11, "sine", 0.05, 880, 0.07);
    this.tone(880, 0.14, "sine", 0.04, 1174, 0.14);
  }

  playTick() {
    this.tone(920, 0.032, "square", 0.02, 620);
  }

  playKey() {
    this.tone(680 + Math.random() * 140, 0.025, "triangle", 0.022, 420);
  }

  playLaser() {
    this.tone(1100, 0.14, "sawtooth", 0.035, 190);
  }

  playShieldHit() {
    this.tone(160, 0.22, "sine", 0.08, 48);
    this.tone(740, 0.12, "triangle", 0.04, 320, 0.01);
  }

  playExplode(opening) {
    if (opening) {
      this.tone(140, 0.32, "sawtooth", 0.045, 520);
      this.tone(280, 0.35, "sine", 0.05, 760, 0.06);
    } else {
      this.tone(540, 0.28, "sawtooth", 0.04, 130);
      this.tone(220, 0.22, "triangle", 0.045, 95, 0.08);
    }
  }

  playAvalanche() {
    this.tone(420, 0.05, "square", 0.025, 840, 0);
    this.tone(660, 0.06, "triangle", 0.03, 1280, 0.04);
  }

  playSuccess() {
    this.tone(523.25, 0.11, "triangle", 0.055, null, 0);
    this.tone(659.25, 0.11, "triangle", 0.055, null, 0.08);
    this.tone(783.99, 0.16, "sine", 0.06, null, 0.16);
    this.tone(1046.5, 0.28, "sine", 0.065, null, 0.25);
  }

  playRootUnlocked() {
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, 0.36, i % 2 === 0 ? "triangle" : "sine", 0.055, null, i * 0.065);
    });
  }

  playError() {
    this.tone(190, 0.14, "sawtooth", 0.045, 110, 0);
    this.tone(150, 0.16, "sawtooth", 0.045, 90, 0.1);
  }
}

export const sfx = new CyberAudio();
