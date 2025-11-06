// Convert an AudioBuffer to a WAV Blob
// Returns a Blob with 'audio/wav' MIME type
export function audioBufferToWav(buffer) {
  const numChannels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const format = 1 // PCM
  const bitsPerSample = 16

  const samples = buffer.length
  const blockAlign = numChannels * bitsPerSample / 8
  const byteRate = sampleRate * blockAlign
  const dataSize = samples * blockAlign

  const bufferLength = 44 + dataSize
  const arrayBuffer = new ArrayBuffer(bufferLength)
  const view = new DataView(arrayBuffer)

  let offset = 0

  function writeString(s) {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(offset++, s.charCodeAt(i))
    }
  }

  // RIFF chunk descriptor
  writeString('RIFF')
  view.setUint32(offset, 36 + dataSize, true)
  offset += 4
  writeString('WAVE')

  // fmt sub-chunk
  writeString('fmt ')
  view.setUint32(offset, 16, true) // subchunk1Size (16 for PCM)
  offset += 4
  view.setUint16(offset, format, true) // audioFormat
  offset += 2
  view.setUint16(offset, numChannels, true)
  offset += 2
  view.setUint32(offset, sampleRate, true)
  offset += 4
  view.setUint32(offset, byteRate, true)
  offset += 4
  view.setUint16(offset, blockAlign, true)
  offset += 2
  view.setUint16(offset, bitsPerSample, true)
  offset += 2

  // data sub-chunk
  writeString('data')
  view.setUint32(offset, dataSize, true)
  offset += 4

  // Write interleaved PCM samples (16-bit)
  const channelData = []
  for (let ch = 0; ch < numChannels; ch++) {
    channelData.push(buffer.getChannelData(ch))
  }

  for (let i = 0; i < samples; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      // Clamp and convert to 16-bit PCM
      let sample = Math.max(-1, Math.min(1, channelData[ch][i] || 0))
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff
      view.setInt16(offset, intSample, true)
      offset += 2
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' })
}

export default audioBufferToWav
