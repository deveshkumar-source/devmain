'use client'

// Web Audio API Synthesizer for high-end UI sound effects & Violin Audio Synthesis
class SoundManager {
  private ctx: AudioContext | null = null
  private isMuted: boolean = false

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  public toggleMute() {
    this.isMuted = !this.isMuted
    return this.isMuted
  }

  public getMuted() {
    return this.isMuted
  }

  // Soft subtle glass hover click
  public playHover() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(440, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.05)

    gain.gain.setValueAtTime(0.02, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.05)
  }

  // Pop sound for cards/buttons
  public playPop() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(300, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08)

    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.08)
  }

  // Flip card sound
  public playFlip() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const bufferSize = ctx.sampleRate * 0.06
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1200
    filter.Q.value = 3

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.05, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    noise.start()
  }

  // Paper rustle — for letter seal interaction
  // Low-volume filtered noise simulating paper crinkling
  public playPaperRustle() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const duration = 0.35
    const bufferSize = Math.ceil(ctx.sampleRate * duration)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    // Pink-ish noise: lowpass-weighted random
    let b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      data[i] = (b0 + b1 + b2 + white * 0.5362) / 4
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    // Two filters to shape into soft paper rustle character
    const hipass = ctx.createBiquadFilter()
    hipass.type = 'highpass'
    hipass.frequency.value = 900

    const lopass = ctx.createBiquadFilter()
    lopass.type = 'lowpass'
    lopass.frequency.value = 3800

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

    noise.connect(hipass)
    hipass.connect(lopass)
    lopass.connect(gain)
    gain.connect(ctx.destination)

    noise.start()
    noise.stop(ctx.currentTime + duration)
  }

  // Soft chime — for unlocking achievements/secrets
  // Lighter than playUnlock(), single bell-like tone
  public playChime() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const freq = 1046.5 // C6 — bright, clear, celebratory
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    osc.frequency.exponentialRampToValueAtTime(freq * 0.995, now + 0.6)

    // Slight overtone shimmer
    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(freq * 2.756, now) // inharmonic overtone
    osc2.frequency.exponentialRampToValueAtTime(freq * 2.76, now + 0.3)

    const gainMain = ctx.createGain()
    gainMain.gain.setValueAtTime(0.07, now)
    gainMain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9)

    const gainOvertone = ctx.createGain()
    gainOvertone.gain.setValueAtTime(0.022, now)
    gainOvertone.gain.exponentialRampToValueAtTime(0.0001, now + 0.3)

    osc.connect(gainMain)
    osc2.connect(gainOvertone)
    gainMain.connect(ctx.destination)
    gainOvertone.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.9)
    osc2.start(now)
    osc2.stop(now + 0.3)
  }

  // Achievement unlock chime (4-note cascade)
  public playUnlock() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const notes = [523.25, 659.25, 783.99, 1046.50] // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'triangle'
      osc.frequency.value = freq

      const startTime = ctx.currentTime + idx * 0.08
      gain.gain.setValueAtTime(0.08, startTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.4)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(startTime)
      osc.stop(startTime + 0.4)
    })
  }

  // Synthesized Violin string note (Rich harmonics & vibrato)
  public playViolinNote(freq: number = 440) {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime
    const duration = 1.8

    // Primary SAW wave for bowed string harmonic complexity
    const sawOsc = ctx.createOscillator()
    sawOsc.type = 'sawtooth'
    sawOsc.frequency.setValueAtTime(freq, now)

    // Sub sine wave for deep warmth
    const sineOsc = ctx.createOscillator()
    sineOsc.type = 'sine'
    sineOsc.frequency.setValueAtTime(freq, now)

    // Vibrato LFO
    const vibrato = ctx.createOscillator()
    vibrato.frequency.setValueAtTime(5.5, now) // 5.5 Hz vibrato rate
    const vibratoGain = ctx.createGain()
    vibratoGain.gain.setValueAtTime(freq * 0.018, now) // Vibrato depth

    vibrato.connect(sawOsc.frequency)
    vibrato.connect(sineOsc.frequency)

    // Biquad filter modeling violin wooden body resonance
    const bodyFilter = ctx.createBiquadFilter()
    bodyFilter.type = 'bandpass'
    bodyFilter.frequency.setValueAtTime(2200, now)
    bodyFilter.Q.setValueAtTime(2.5, now)

    // Envelope generator (realistic bow stroke attack & release)
    const masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.001, now)
    masterGain.gain.linearRampToValueAtTime(0.18, now + 0.15) // Bow attack
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration) // Soft bow trail

    sawOsc.connect(bodyFilter)
    sineOsc.connect(bodyFilter)
    bodyFilter.connect(masterGain)
    masterGain.connect(ctx.destination)

    vibrato.start(now)
    sawOsc.start(now)
    sineOsc.start(now)

    vibrato.stop(now + duration)
    sawOsc.stop(now + duration)
    sineOsc.stop(now + duration)
  }

  // Cute voice "I love you" melody chime
  public playILoveYouVoice() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    // Melody corresponding to "I (E5) - Love (G5) - You (C6)"
    const tones = [
      { freq: 659.25, time: 0, dur: 0.35 },    // I
      { freq: 783.99, time: 0.35, dur: 0.4 },   // Love
      { freq: 1046.50, time: 0.75, dur: 0.8 },  // You!
    ]

    tones.forEach(t => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(t.freq, ctx.currentTime + t.time)

      gain.gain.setValueAtTime(0.1, ctx.currentTime + t.time)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t.time + t.dur)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(ctx.currentTime + t.time)
      osc.stop(ctx.currentTime + t.time + t.dur)
    })
  }
}

export const sound = new SoundManager()
