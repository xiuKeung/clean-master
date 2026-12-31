// Shared noise source, resonant filter and gain envelope. Games supply material parameters.
export class Mixer {
    ctx;
    bus;
    gain;
    filter;
    muted = false;
    unlock() {
        if (this.muted || !window.AudioContext)
            return;
        if (!this.ctx) {
            const c = (this.ctx = new AudioContext());
            this.bus = c.createGain();
            this.bus.connect(c.destination);
            const b = c.createBuffer(1, 2 * c.sampleRate, c.sampleRate);
            const samples = b.getChannelData(0);
            for (let i = 0; i < samples.length; i++)
                samples[i] = Math.random() * 2 - 1;
            const src = c.createBufferSource();
            src.buffer = b;
            src.loop = true;
            this.gain = c.createGain();
            this.gain.gain.value = 0;
            this.filter = c.createBiquadFilter();
            this.filter.type = "bandpass";
            src.connect(this.filter).connect(this.gain).connect(this.bus);
            src.start();
        }
        if (this.ctx.state !== "running")
            void this.ctx.resume().catch(() => { });
    }
    mute(value) {
        this.muted = value;
        if (this.bus)
            this.bus.gain.value = value ? 0 : 1;
        this.stop();
    }
    texture(hz, volume, q = 1) {
        if (!this.ctx || !this.filter || !this.gain || this.muted)
            return;
        const t = this.ctx.currentTime;
        this.filter.frequency.setTargetAtTime(hz, t, 0.025);
        this.filter.Q.value = q;
        this.gain.gain.setTargetAtTime(volume, t, 0.015);
    }
    stop() {
        if (this.gain && this.ctx) {
            const t = this.ctx.currentTime;
            this.gain.gain.cancelScheduledValues(t);
            this.gain.gain.setTargetAtTime(0, t, 0.012);
        }
    }
    pop(freq, vol = 0.06, len = 0.12) {
        const c = this.ctx;
        if (!c || !this.bus || this.muted)
            return;
        const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
        o.frequency.value = freq;
        o.frequency.exponentialRampToValueAtTime(freq * 1.8, t + len);
        g.gain.value = vol;
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(this.bus);
        o.start();
        o.stop(t + len);
    }
}
