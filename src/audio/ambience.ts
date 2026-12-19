/**
 * Procedural ambience built with the Web Audio API: wind (low-passed noise) and
 * rain (high-passed noise). Nothing is downloaded and no microphone is used.
 * Two independent output layers: 'explore' (Explore sound toggle) and
 * 'meditation' (the meditation panel's own volume). Must start from a user gesture.
 */
export class Ambience {
  private ctx: AudioContext | null = null;
  private exploreOut: GainNode | null = null;
  private meditationOut: GainNode | null = null;
  private rainGain: GainNode | null = null;

  async start() {
    if (!this.ctx) {
      const ctx = new AudioContext();
      const seconds = 4;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const exploreOut = ctx.createGain();
      exploreOut.gain.value = 0;
      exploreOut.connect(ctx.destination);
      const meditationOut = ctx.createGain();
      meditationOut.gain.value = 0;
      meditationOut.connect(ctx.destination);

      const wind = ctx.createBiquadFilter();
      wind.type = 'lowpass';
      wind.frequency.value = 600;
      const windGain = ctx.createGain();
      windGain.gain.value = 0.25;
      source.connect(wind).connect(windGain);
      windGain.connect(exploreOut);
      windGain.connect(meditationOut);

      const rain = ctx.createBiquadFilter();
      rain.type = 'highpass';
      rain.frequency.value = 2000;
      const rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      source.connect(rain).connect(rainGain);
      rainGain.connect(exploreOut);
      rainGain.connect(meditationOut);

      source.start();
      this.ctx = ctx;
      this.exploreOut = exploreOut;
      this.meditationOut = meditationOut;
      this.rainGain = rainGain;
    }
    await this.ctx.resume();
  }

  setVolume(v: number) {
    if (!this.ctx || !this.exploreOut) return;
    this.exploreOut.gain.setTargetAtTime(v * 0.6, this.ctx.currentTime, 0.1);
  }

  setMeditationVolume(v: number) {
    if (!this.ctx || !this.meditationOut) return;
    this.meditationOut.gain.setTargetAtTime(v * 0.6, this.ctx.currentTime, 0.1);
  }

  setRain(v: number) {
    if (!this.ctx || !this.rainGain) return;
    this.rainGain.gain.setTargetAtTime(v * 0.15, this.ctx.currentTime, 0.4);
  }
}
