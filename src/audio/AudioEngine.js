import defaultKit from '@/kits/defaultKit.json'

class AudioEngine {
  constructor() {
    this.audioContext = null
    this.sampleBuffers = []
    this.isInitialized = false
    this.kit = defaultKit
  }

  async init() {
    if (this.isInitialized) {
      return
    }

    try {
      // Initialize AudioContext (handles browser compatibility)
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      this.audioContext = new AudioContextClass()

      // Load all samples
      await this.loadSamples()

      this.isInitialized = true
      console.log('AudioEngine initialized successfully')
    } catch (error) {
      console.error('Failed to initialize AudioEngine:', error)
      throw error
    }
  }

  async loadSamples() {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized. Call init() first.')
    }

    this.sampleBuffers = []

    // Load each sample URL into an AudioBuffer
    const loadPromises = this.kit.samples.map(async (url, index) => {
      try {
        const response = await fetch(url)
        if (!response.ok) {
          throw new Error(`Failed to fetch sample ${index}: ${response.statusText}`)
        }

        const arrayBuffer = await response.arrayBuffer()
        const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer)
        
        console.log(`Loaded sample ${index} from ${url}`)
        return audioBuffer
      } catch (error) {
        console.warn(`Failed to load sample ${index} from ${url}:`, error)
        // Return null for failed samples (could create a silent buffer instead)
        return null
      }
    })

    this.sampleBuffers = await Promise.all(loadPromises)
    console.log(`Loaded ${this.sampleBuffers.filter(Boolean).length} samples`)
  }

  playSample(padIndex) {
    if (!this.isInitialized || !this.audioContext) {
      console.warn('AudioEngine not initialized. Call init() first.')
      return
    }

    if (padIndex < 0 || padIndex >= this.sampleBuffers.length) {
      console.warn(`Invalid pad index: ${padIndex}`)
      return
    }

    const buffer = this.sampleBuffers[padIndex]
    if (!buffer) {
      console.warn(`No sample loaded for pad ${padIndex}`)
      return
    }

    // Resume AudioContext if it's suspended (browser autoplay policy)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume()
    }

    // Create a buffer source and play the sample
    const source = this.audioContext.createBufferSource()
    source.buffer = buffer
    source.connect(this.audioContext.destination)
    source.start(0)

    console.log(`Playing sample for pad ${padIndex}`)
  }

  // Cleanup method
  dispose() {
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
    this.sampleBuffers = []
    this.isInitialized = false
  }
}

// Export a singleton instance
const audioEngine = new AudioEngine()
export default audioEngine

