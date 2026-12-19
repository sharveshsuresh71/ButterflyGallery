/**
 * Music analysis with the Web Audio API. Sources are only:
 *  - an audio file the user picks, or
 *  - the microphone, after the user clicks and grants permission.
 * Analysis runs locally; no audio leaves the device.
 */
export interface Levels {
  bass: number;
  mid: number;
  treble: number;
  volume: number;
}

const ZERO: Levels = { bass: 0, mid: 0, treble: 0, volume: 0 };

class MusicAnalyser {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private data = new Uint8Array(128);
  private audio: HTMLAudioElement | null = null;
  private fileSource: MediaElementAudioSourceNode | null = null;
  private mic: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private objectUrl: string | null = null;

  private ensure(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256; // 128 bins
      this.analyser.smoothingTimeConstant = 0.75;
    }
    return this.ctx;
  }

  async loadFile(file: File) {
    const ctx = this.ensure();
    await ctx.resume();
    this.stopMic();
    this.audio?.pause();
    this.fileSource?.disconnect();
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = URL.createObjectURL(file);
    const el = new Audio(this.objectUrl);
    el.loop = true;
    const src = ctx.createMediaElementSource(el);
    src.connect(this.analyser!);
    src.connect(ctx.destination);
    this.audio = el;
    this.fileSource = src;
  }

  async play() {
    if (this.audio) await this.audio.play();
  }

  pause() {
    this.audio?.pause();
  }

  /** Only called from a user click. Browsers prompt for permission here. */
  async useMicrophone() {
    const ctx = this.ensure();
    await ctx.resume();
    this.audio?.pause();
    this.mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.micSource = ctx.createMediaStreamSource(this.mic);
    // Microphone goes to the analyser only, never to the speakers (no feedback).
    this.micSource.connect(this.analyser!);
  }

  stopMic() {
    this.mic?.getTracks().forEach((t) => t.stop());
    this.micSource?.disconnect();
    this.mic = null;
    this.micSource = null;
  }

  get hasMic() {
    return this.mic !== null;
  }

  get hasFile() {
    return this.audio !== null;
  }

  levels(): Levels {
    if (!this.analyser || (!this.audio?.played.length && !this.mic)) return ZERO;
    if (this.audio && this.audio.paused && !this.mic) return ZERO;
    this.analyser.getByteFrequencyData(this.data);
    const avg = (from: number, to: number) => {
      let s = 0;
      for (let i = from; i < to; i++) s += this.data[i];
      return s / ((to - from) * 255);
    };
    const bass = avg(0, 4);
    const mid = avg(4, 24);
    const treble = avg(24, 64);
    return { bass, mid, treble, volume: (bass + mid + treble) / 3 };
  }
}

export const music = new MusicAnalyser();
