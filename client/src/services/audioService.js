/**
 * Web Audio API Sound Synthesizer
 * Provides procedural ambient soundscapes and session completion chime
 * 100% offline, zero external audio asset dependencies!
 */

class AudioService {
  constructor() {
    this.ctx = null;
    this.activeNodes = {};
    this.currentTrack = null;
    this.volume = 0.5;
    this.masterGain = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  // Play pleasant completion chime (Tibetan singing bowl / chime harmonic)
  playChime() {
    this.init();
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const freqs = [528, 792, 1056, 1320]; // 528Hz Solfeggio "transformation and miracles" harmonic
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const amp = 0.3 / (idx + 1);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0 + idx * 0.5);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 4.0);
    });
  }

  // Play soft click for timer toggle
  playClick() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Stop active ambient soundscape
  stopAmbient() {
    if (this.activeNodes.stop) {
      try {
        this.activeNodes.stop();
      } catch (e) {}
    }
    this.activeNodes = {};
    this.currentTrack = null;
  }

  // Play procedural ambient sound
  playAmbient(trackKey) {
    this.init();
    this.stopAmbient();

    if (!trackKey || trackKey === 'none') {
      return;
    }

    this.currentTrack = trackKey;
    const ctx = this.ctx;

    if (trackKey === 'whitenoise') {
      this.activeNodes = this.createNoiseGenerator(ctx, 'white', 1000);
    } else if (trackKey === 'rain') {
      this.activeNodes = this.createRainGenerator(ctx);
    } else if (trackKey === 'waves') {
      this.activeNodes = this.createOceanWavesGenerator(ctx);
    } else if (trackKey === 'forest') {
      this.activeNodes = this.createForestGenerator(ctx);
    } else if (trackKey === 'cafe') {
      this.activeNodes = this.createCafeGenerator(ctx);
    }
  }

  createNoiseBuffer(ctx, type = 'pink') {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      } else {
        output[i] = white * 0.2;
      }
    }
    return buffer;
  }

  createNoiseGenerator(ctx, type = 'pink', cutoff = 800) {
    const buffer = this.createNoiseBuffer(ctx, type);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, ctx.currentTime);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start();
    return {
      stop: () => {
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        setTimeout(() => noise.stop(), 350);
      }
    };
  }

  createRainGenerator(ctx) {
    const buffer = this.createNoiseBuffer(ctx, 'pink');
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1400, ctx.currentTime);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(250, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.5, ctx.currentTime);

    noise.connect(lowpass);
    lowpass.connect(highpass);
    highpass.connect(gain);
    gain.connect(this.masterGain);

    noise.start();
    return {
      stop: () => {
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        setTimeout(() => noise.stop(), 350);
      }
    };
  }

  createOceanWavesGenerator(ctx) {
    const buffer = this.createNoiseBuffer(ctx, 'pink');
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, ctx.currentTime);

    // LFO to oscillate wave filter frequency
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // ~8 sec wave cycles

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(350, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.6, ctx.currentTime);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    lfo.start();
    noise.start();

    return {
      stop: () => {
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        setTimeout(() => {
          lfo.stop();
          noise.stop();
        }, 350);
      }
    };
  }

  createForestGenerator(ctx) {
    // Wind noise base
    const wind = this.createNoiseGenerator(ctx, 'pink', 400);

    // Periodic gentle bird chirp interval
    let isRunning = true;
    const playChirp = () => {
      if (!isRunning || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const startFreq = 2400 + Math.random() * 600;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(startFreq + 800, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(startFreq + 200, now + 0.16);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.25);

      const nextDelay = 3500 + Math.random() * 4000;
      setTimeout(playChirp, nextDelay);
    };

    setTimeout(playChirp, 1500);

    return {
      stop: () => {
        isRunning = false;
        wind.stop();
      }
    };
  }

  createCafeGenerator(ctx) {
    const buffer = this.createNoiseBuffer(ctx, 'pink');
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter1 = ctx.createBiquadFilter();
    filter1.type = 'bandpass';
    filter1.frequency.setValueAtTime(500, ctx.currentTime);
    filter1.Q.setValueAtTime(1.5, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, ctx.currentTime);

    noise.connect(filter1);
    filter1.connect(gain);
    gain.connect(this.masterGain);

    noise.start();
    return {
      stop: () => {
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        setTimeout(() => noise.stop(), 350);
      }
    };
  }
}

export const audioService = new AudioService();
