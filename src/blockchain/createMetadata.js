// Default placeholder image for audio NFTs
const DEFAULT_IMAGE = "https://arweave.net/PLACEHOLDER_IMAGE_ID"

/**
 * Create NFT metadata for an audio loop
 * @param {Object} params
 * @param {string} params.name - NFT name
 * @param {string} params.description - NFT description
 * @param {number} params.bpm - Tempo in beats per minute
 * @param {Object} params.kit - Sample kit used
 * @param {string} params.audioUrl - Arweave URL of the WAV file
 * @returns {Object} NFT metadata object
 */
export function createMetadata({
  name,
  description,
  bpm,
  kit,
  audioUrl
}) {
  // Validate required fields
  if (!name || !audioUrl) {
    throw new Error('Name and audioUrl are required')
  }

  // Build metadata object following NFT standards
  const metadata = {
    name,
    description: description || `${name} - ${bpm} BPM Loop`,
    animation_url: audioUrl,
    image: DEFAULT_IMAGE,
    attributes: [
      {
        trait_type: "BPM",
        value: bpm
      },
      {
        trait_type: "Kit",
        value: kit.name || "Default Kit"
      }
    ],
    properties: {
      files: [
        {
          uri: audioUrl,
          type: "audio/wav"
        }
      ],
      category: "audio",
      creators: [] // Can be populated with wallet address later
    }
  }

  return metadata
}

export default createMetadata