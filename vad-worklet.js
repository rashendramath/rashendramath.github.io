/* Zorinja microphone worklet: runs on the audio thread (keeps working when the window is in the
   background), resamples the mic to 16 kHz mono and posts 20 ms frames with their loudness. */
class OrvexaMic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000;
    this.pos = 0;
    this.frame = new Float32Array(320);
    this.n = 0;
    this.sum = 0;
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    while (this.pos < ch.length) {
      const i = Math.floor(this.pos);
      const f = this.pos - i;
      const a = ch[i];
      const b = i + 1 < ch.length ? ch[i + 1] : a;
      const x = a + (b - a) * f;
      this.frame[this.n++] = x;
      this.sum += x * x;
      if (this.n === 320) {
        const rms = Math.sqrt(this.sum / 320);
        this.port.postMessage({ rms, pcm: this.frame }, [this.frame.buffer]);
        this.frame = new Float32Array(320);
        this.n = 0;
        this.sum = 0;
      }
      this.pos += this.ratio;
    }
    this.pos -= ch.length;
    return true;
  }
}

registerProcessor("orvexa-mic", OrvexaMic);
