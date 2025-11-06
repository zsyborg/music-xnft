import useTransportStore from '@/stores/useTransportStore'

class Scheduler {
  constructor() {
    this.lookahead = 25 // milliseconds
    this.scheduleAheadTime = 0.1 // seconds
    this.isRunning = false
    this.intervalId = null
    this.currentStep = 0
    this.nextNoteTime = 0.0
    this.bpm = 120
    this.pattern = null
    this.audioEngine = null
    this.stepsPerBeat = 4 // 16 steps = 4 beats
  }

  start(bpm, pattern, audioEngine) {
    if (this.isRunning) {
      this.stop()
    }

    if (!audioEngine || !audioEngine.audioContext) {
      console.error('AudioEngine not initialized')
      return
    }

    this.bpm = bpm
    this.pattern = pattern
    this.audioEngine = audioEngine

    // Calculate seconds per step
    const secondsPerBeat = 60.0 / this.bpm
    const secondsPerStep = secondsPerBeat / this.stepsPerBeat

    // Initialize timing
    this.currentStep = 0
    this.nextNoteTime = audioEngine.audioContext.currentTime + this.scheduleAheadTime

    // Start the scheduler loop
    this.isRunning = true
    this.schedule()

    // Schedule the lookahead interval
    this.intervalId = setInterval(() => {
      this.schedule()
    }, this.lookahead)

    console.log('Scheduler started', { bpm, stepsPerStep: secondsPerStep })
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.isRunning = false
    this.currentStep = 0
    this.nextNoteTime = 0.0
    console.log('Scheduler stopped')
  }

  schedule() {
    if (!this.isRunning || !this.audioEngine || !this.pattern) {
      return
    }

    const audioContext = this.audioEngine.audioContext
    const secondsPerBeat = 60.0 / this.bpm
    const secondsPerStep = secondsPerBeat / this.stepsPerBeat

    // Schedule notes while we're ahead of schedule
    while (
      this.nextNoteTime <
      audioContext.currentTime + this.scheduleAheadTime
    ) {
    // Update transport store current step immediately for UI sync
    const setCurrentStep = useTransportStore.getState().setCurrentStep
    setCurrentStep(this.currentStep)

    this.scheduleNote(this.currentStep, this.nextNoteTime)

    // Advance to next step
    this.nextNoteTime += secondsPerStep
    this.currentStep = (this.currentStep + 1) % 16
    }
  }

  scheduleNote(step, time) {
    if (!this.pattern || !this.audioEngine) {
      return
    }

    // Check each pad (8 pads, indices 0-7)
    for (let padIndex = 0; padIndex < 8; padIndex++) {
      if (this.pattern[padIndex] && this.pattern[padIndex][step]) {
        // Schedule this sample to play at the specified time
        this.playSampleAtTime(padIndex, time)
        // schedule UI hit at real playback time
        try {
          const audioContext = this.audioEngine.audioContext
          const now = audioContext.currentTime
          const delayMs = Math.max(0, (time - now) * 1000)
          const setLastHitPad = useTransportStore.getState().setLastHitPad
          setTimeout(() => setLastHitPad(padIndex), delayMs)
        } catch (e) {
          // ignore UI sync errors
        }
      }
    }
  }

  playSampleAtTime(padIndex, time) {
    if (!this.audioEngine || !this.audioEngine.audioContext) {
      return
    }

    const audioContext = this.audioEngine.audioContext

    // Resume AudioContext if it's suspended
    if (audioContext.state === 'suspended') {
      audioContext.resume()
    }

    // Get the sample buffer
    if (
      padIndex < 0 ||
      padIndex >= this.audioEngine.sampleBuffers.length
    ) {
      return
    }

    const buffer = this.audioEngine.sampleBuffers[padIndex]
    if (!buffer) {
      return
    }

    // Create a buffer source and schedule it to play at the specified time
    const source = audioContext.createBufferSource()
    source.buffer = buffer
    source.connect(audioContext.destination)
    source.start(time)
  }
}

// Export a singleton instance
const scheduler = new Scheduler()
export default scheduler

