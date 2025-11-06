import audioBufferToWav from './wavWriter'

// Render a pattern (one loop) offline and return a WAV Blob
// pattern: Array[padIndex][stepIndex] boolean
// bpm: number
// kit: { samples: [url] }
export async function renderPatternToWav({ pattern, bpm = 120, kit, stepsPerBeat = 4, sampleRate = 44100 }) {
  if (!pattern || !Array.isArray(pattern)) {
    throw new Error('Invalid pattern')
  }

  const steps = (pattern[0] && pattern[0].length) || 16
  const pads = pattern.length

  const secondsPerBeat = 60.0 / bpm
  const secondsPerStep = secondsPerBeat / stepsPerBeat
  const loopDuration = secondsPerStep * steps

  const offlineCtx = new OfflineAudioContext(2, Math.ceil(loopDuration * sampleRate), sampleRate)

  // Load and decode all sample buffers into the offline context
  const sampleUrls = (kit && kit.samples) || []

  const decodedBuffers = await Promise.all(sampleUrls.map(async (url) => {
    try {
      const resp = await fetch(url)
      if (!resp.ok) return null
      const arrayBuffer = await resp.arrayBuffer()
      // decodeAudioData on OfflineAudioContext
      const audioBuffer = await offlineCtx.decodeAudioData(arrayBuffer)
      return audioBuffer
    } catch (e) {
      console.warn('Failed to load sample for offline render:', url, e)
      return null
    }
  }))

  // Schedule all samples at their step times
  for (let step = 0; step < steps; step++) {
    const time = step * secondsPerStep
    for (let pad = 0; pad < pads; pad++) {
      try {
        if (pattern[pad] && pattern[pad][step]) {
          const buf = decodedBuffers[pad]
          if (!buf) continue
          const src = offlineCtx.createBufferSource()
          src.buffer = buf
          src.connect(offlineCtx.destination)
          src.start(time)
        }
      } catch (e) {
        console.warn('Error scheduling sample in offline render', e)
      }
    }
  }

  // Render
  const renderedBuffer = await offlineCtx.startRendering()

  // Convert to WAV Blob
  const wavBlob = audioBufferToWav(renderedBuffer)
  return wavBlob
}

export default renderPatternToWav
