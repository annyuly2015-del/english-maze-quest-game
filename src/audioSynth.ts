// Dynamic Synthesizer using Web Audio API for Retro Gothic Horror Sound FX

class AudioSynth {
  private ctx: AudioContext | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private isDronePlaying = false;
  private isSoundEnabled = true;

  constructor() {
    // AudioContext will be initialized on user interaction
  }

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.isSoundEnabled = enabled;
    if (!enabled && this.isDronePlaying) {
      this.stopDrone();
    } else if (enabled && !this.isDronePlaying) {
      // Don't auto-start drone unless explicitly requested, but we allow it
    }
  }

  public getSoundEnabled(): boolean {
    return this.isSoundEnabled;
  }

  // Play simple retro click
  public playClick() {
    if (!this.isSoundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.type = "sine";
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  // Play magical coin sparkle
  public playCoin() {
    if (!this.isSoundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Sparkle 1
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(987.77, now); // B5
    osc1.frequency.setValueAtTime(1318.51, now + 0.08); // E6
    
    gain1.gain.setValueAtTime(0.12, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
    
    osc1.start();
    osc1.stop(now + 0.35);
  }

  // Play player hurt sound (gothic slash/crunch)
  public playHurt() {
    if (!this.isSoundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Low rumble + sweep
    const osc = this.ctx.createOscillator();
    const noiseGain = this.ctx.createGain();
    
    osc.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(30, now + 0.25);
    
    noiseGain.gain.setValueAtTime(0.25, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    
    osc.start();
    osc.stop(now + 0.3);

    // High pitch screech
    const oscL = this.ctx.createOscillator();
    const gainL = this.ctx.createGain();
    oscL.connect(gainL);
    gainL.connect(this.ctx.destination);
    oscL.type = "triangle";
    oscL.frequency.setValueAtTime(450, now);
    oscL.frequency.linearRampToValueAtTime(200, now + 0.15);
    gainL.gain.setValueAtTime(0.12, now);
    gainL.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    oscL.start();
    oscL.stop(now + 0.25);
  }

  // Play gate unlock chime
  public playGateUnlock() {
    if (!this.isSoundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Arpeggio C minor -> C major? Let's do a spooky mystical arpeggio
    const notes = [261.63, 311.13, 392.00, 493.88, 523.25]; // C4, Eb4, G4, B4, C5 (spooky major-seventh feel)
    
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.6);
      
      osc.start();
      osc.stop(now + idx * 0.1 + 0.6);
    });
  }

  // Play scary background atmospheric drone
  public startDrone() {
    if (!this.isSoundEnabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;
      if (this.isDronePlaying) return;

      const now = this.ctx.currentTime;
      
      this.droneOsc = this.ctx.createOscillator();
      this.droneFilter = this.ctx.createBiquadFilter();
      this.droneGain = this.ctx.createGain();

      this.droneOsc.connect(this.droneFilter);
      this.droneFilter.connect(this.droneGain);
      this.droneGain.connect(this.ctx.destination);

      this.droneOsc.type = "sawtooth";
      // Spooky detuned key: F1 / G1
      this.droneOsc.frequency.setValueAtTime(55.0, now); // A1

      this.droneFilter.type = "lowpass";
      this.droneFilter.frequency.setValueAtTime(140, now);
      // LFO modulation simulated (slowly sweep lowpass filter)
      this.droneFilter.Q.setValueAtTime(5, now);

      this.droneGain.gain.setValueAtTime(0, now);
      this.droneGain.gain.linearRampToValueAtTime(0.18, now + 1.5); // Fade in

      this.droneOsc.start();
      this.isDronePlaying = true;

      // Slowly sweep filter frequency to create mist breathing effect
      this.sweepFilter();
    } catch (e) {
      console.warn("Could not start synth drone", e);
    }
  }

  private sweepFilter() {
    if (!this.isDronePlaying || !this.droneFilter || !this.ctx) return;

    const now = this.ctx.currentTime;
    const randomFreq = 120 + Math.random() * 90;
    this.droneFilter.frequency.linearRampToValueAtTime(randomFreq, now + 3 + Math.random() * 3);
    
    setTimeout(() => {
      this.sweepFilter();
    }, 4000);
  }

  public stopDrone() {
    if (this.droneOsc && this.droneGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.droneGain.gain.cancelScheduledValues(now);
        this.droneGain.gain.linearRampToValueAtTime(0, now + 0.5); // Fade out
        this.droneOsc.stop(now + 0.6);
      } catch (e) {}
      this.droneOsc = null;
      this.droneGain = null;
      this.droneFilter = null;
    }
    this.isDronePlaying = false;
  }

  // Spooky Victory Fanfare
  public playVictory() {
    if (!this.isSoundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const majorArp = [329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // E4, G4, C5, E5, G5, C6 (very triumphant)

    majorArp.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.8);
      
      osc.start();
      osc.stop(now + idx * 0.07 + 0.8);
    });
  }

  // Spooky Tragedy Gameover
  public playGameover() {
    if (!this.isSoundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const minorTragedy = [196.00, 155.56, 130.81, 110.00]; // G3, Eb3, C3, A2 (tragic fall)

    minorTragedy.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + idx * 0.15);
      osc.frequency.linearRampToValueAtTime(freq - 30, now + idx * 0.15 + 0.7);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.15 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 0.8);
      
      osc.start();
      osc.stop(now + idx * 0.15 + 0.8);
    });
  }

  // Play magic spell launch
  public playShoot() {
    if (!this.isSoundEnabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = "sine";
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.15);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.start();
      osc.stop(now + 0.15);
    } catch (e) {}
  }

  // Play magic impact explosion on monster
  public playExplosion() {
    if (!this.isSoundEnabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.25);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.start();
      osc.stop(now + 0.25);
    } catch (e) {}
  }
}

export const synth = new AudioSynth();
