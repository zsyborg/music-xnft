// Bundlr + remote upload helpers (Solana-first)
import { WebBundlr } from '@bundlr-network/client'
import { clusterApiUrl } from '@solana/web3.js'

let bundlr = null

// Connect using Solana provider (xNFT or window.solana / Phantom)
export async function connectWallet() {
  try {
    const solProvider = window.xnft?.solana || window.solana
    if (!solProvider) {
      throw new Error('No Solana provider found. Open in xNFT or a Solana wallet (Phantom).')
    }

    // For Solana, pass the provider object directly to WebBundlr
    bundlr = new WebBundlr('https://node1.bundlr.network', 'solana', solProvider, {
      providerUrl: clusterApiUrl('devnet')
    })

    await bundlr.ready()
    return bundlr
  } catch (error) {
    console.error('Failed to connect Solana wallet to Bundlr:', error)
    throw error
  }
}

// Upload data (Uint8Array or Blob) to Bundlr (Solana)
async function _uploadToBundlr(data, contentType = 'application/octet-stream') {
  if (!bundlr) throw new Error('Bundlr not initialized. Call connectWallet() first.')

  // Accept Blob or ArrayBuffer or Uint8Array
  let uint8
  if (data instanceof Blob) {
    uint8 = new Uint8Array(await data.arrayBuffer())
  } else if (data instanceof ArrayBuffer) {
    uint8 = new Uint8Array(data)
  } else if (data instanceof Uint8Array) {
    uint8 = data
  } else {
    // Fallback, convert to string bytes
    const s = String(data)
    uint8 = new TextEncoder().encode(s)
  }

  const tx = bundlr.createTransaction(uint8, {
    tags: [{ name: 'Content-Type', value: contentType }]
  })

  await tx.sign()
  const result = await tx.upload()
  return `https://arweave.net/${result.id}`
}

export async function uploadWavBundlr(blob) {
  return _uploadToBundlr(blob, 'audio/wav')
}

export async function uploadJSONBundlr(json) {
  const payload = typeof json === 'string' ? json : JSON.stringify(json)
  return _uploadToBundlr(new TextEncoder().encode(payload), 'application/json')
}

// Generic remote upload helper (S3 presigned PUT, HTTP endpoints, etc.)
export async function uploadToUrl(blob, url, method = 'PUT', headers = {}) {
  try {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': blob.type || 'application/octet-stream',
        ...headers
      },
      body: blob
    })

    if (!res.ok) {
      throw new Error(`Upload failed with status ${res.status}`)
    }

    // If this was a presigned S3 PUT, the uploaded file will be available at the URL without query params
    return url.split('?')[0]
  } catch (error) {
    console.error('Remote upload failed:', error)
    throw error
  }
}

// Backwards-compatible default export: uploadWav will use Bundlr by default
export async function uploadWav(blob, opts = { method: 'bundlr', uploadUrl: null }) {
  if (opts.method === 'bundlr') {
    return uploadWavBundlr(blob)
  }

  if (opts.method === 'remote') {
    if (!opts.uploadUrl) throw new Error('uploadUrl required for remote uploads')
    return uploadToUrl(blob, opts.uploadUrl, opts.httpMethod || 'PUT', opts.headers || {})
  }

  throw new Error('Unknown upload method')
}

export async function uploadJSON(json, opts = { method: 'bundlr', uploadUrl: null }) {
  if (opts.method === 'bundlr') {
    return uploadJSONBundlr(json)
  }
  if (opts.method === 'remote') {
    if (!opts.uploadUrl) throw new Error('uploadUrl required for remote JSON uploads')
    const blob = new Blob([JSON.stringify(json)], { type: 'application/json' })
    return uploadToUrl(blob, opts.uploadUrl, opts.httpMethod || 'PUT', opts.headers || {})
  }
  throw new Error('Unknown upload method')
}

export default {
  connectWallet,
  uploadWav,
  uploadJSON,
  uploadWavBundlr,
  uploadJSONBundlr,
  uploadToUrl
}
import { WebBundlr } from '@bundlr-network/client'
import { clusterApiUrl } from '@solana/web3.js'

let bundlr = null

// Connect using Solana provider (xNFT or window.solana / Phantom)
export async function connectWallet() {
  try {
    const solProvider = window.xnft?.solana || window.solana
    if (!solProvider) {
      throw new Error('No Solana provider found. Open in xNFT or a Solana wallet (Phantom).')
    }

    // For Solana, pass the provider object directly to WebBundlr
    bundlr = new WebBundlr('https://node1.bundlr.network', 'solana', solProvider, {
      providerUrl: clusterApiUrl('devnet')
    })

    await bundlr.ready()
    return bundlr
  } catch (error) {
    console.error('Failed to connect Solana wallet to Bundlr:', error)
    throw error
  }
}

// Upload data (Uint8Array or Blob) to Bundlr (Solana)
async function _uploadToBundlr(data, contentType = 'application/octet-stream') {
  if (!bundlr) throw new Error('Bundlr not initialized. Call connectWallet() first.')

  // Accept Blob or ArrayBuffer or Uint8Array
  let uint8
  if (data instanceof Blob) {
    uint8 = new Uint8Array(await data.arrayBuffer())
  } else if (data instanceof ArrayBuffer) {
    uint8 = new Uint8Array(data)
  } else if (data instanceof Uint8Array) {
    uint8 = data
  } else {
    // Fallback, convert to string bytes
    const s = String(data)
    uint8 = new TextEncoder().encode(s)
  }

  const tx = bundlr.createTransaction(uint8, {
    tags: [{ name: 'Content-Type', value: contentType }]
  })

  await tx.sign()
  const result = await tx.upload()
  return `https://arweave.net/${result.id}`
}

export async function uploadWavBundlr(blob) {
  return _uploadToBundlr(blob, 'audio/wav')
}

export async function uploadJSONBundlr(json) {
  const payload = typeof json === 'string' ? json : JSON.stringify(json)
  return _uploadToBundlr(new TextEncoder().encode(payload), 'application/json')
}

// Generic remote upload helper (S3 presigned PUT, HTTP endpoints, etc.)
export async function uploadToUrl(blob, url, method = 'PUT', headers = {}) {
  try {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': blob.type || 'application/octet-stream',
        ...headers
      },
      body: blob
    })

    if (!res.ok) {
      throw new Error(`Upload failed with status ${res.status}`)
    }

    // If this was a presigned S3 PUT, the uploaded file will be available at the URL without query params
    return url.split('?')[0]
  } catch (error) {
    console.error('Remote upload failed:', error)
    throw error
  }
}

// Backwards-compatible default export: uploadWav will use Bundlr by default
export async function uploadWav(blob, opts = { method: 'bundlr', uploadUrl: null }) {
  if (opts.method === 'bundlr') {
    return uploadWavBundlr(blob)
  }

  if (opts.method === 'remote') {
    if (!opts.uploadUrl) throw new Error('uploadUrl required for remote uploads')
    return uploadToUrl(blob, opts.uploadUrl, opts.httpMethod || 'PUT', opts.headers || {})
  }

  throw new Error('Unknown upload method')
}

export async function uploadJSON(json, opts = { method: 'bundlr', uploadUrl: null }) {
  if (opts.method === 'bundlr') {
    return uploadJSONBundlr(json)
  }
  if (opts.method === 'remote') {
    if (!opts.uploadUrl) throw new Error('uploadUrl required for remote JSON uploads')
    const blob = new Blob([JSON.stringify(json)], { type: 'application/json' })
    return uploadToUrl(blob, opts.uploadUrl, opts.httpMethod || 'PUT', opts.headers || {})
  }
  throw new Error('Unknown upload method')
}

export default {
  connectWallet,
  uploadWav,
  uploadJSON,
  uploadWavBundlr,
  uploadJSONBundlr,
  uploadToUrl
}
import { WebBundlr } from '@bundlr-network/client'
import { providers } from 'ethers'

let bundlr = null

// Initialize Bundlr with user's wallet
export async function connectWallet() {
  try {
    // Check if window.ethereum is available (MetaMask)
    if (!window.ethereum) {
      throw new Error('Please install MetaMask to mint NFTs')
    }

    import { WebBundlr } from '@bundlr-network/client'
    import { clusterApiUrl } from '@solana/web3.js'

    let bundlr = null

    // Connect using Solana provider (xNFT or window.solana / Phantom)
    export async function connectWallet() {
      try {
        const solProvider = window.xnft?.solana || window.solana
        if (!solProvider) {
          throw new Error('No Solana provider found. Open in xNFT or a Solana wallet (Phantom).')
        }

        // For Solana, pass the provider object directly to WebBundlr
        bundlr = new WebBundlr('https://node1.bundlr.network', 'solana', solProvider, {
          providerUrl: clusterApiUrl('devnet')
        })

        await bundlr.ready()
        return bundlr
      } catch (error) {
        console.error('Failed to connect Solana wallet to Bundlr:', error)
        throw error
      }
    }

    // Upload data (Uint8Array or Blob) to Bundlr (Solana)
    async function _uploadToBundlr(data, contentType = 'application/octet-stream') {
      if (!bundlr) throw new Error('Bundlr not initialized. Call connectWallet() first.')

      // Accept Blob or ArrayBuffer or Uint8Array
      let uint8
      if (data instanceof Blob) {
        uint8 = new Uint8Array(await data.arrayBuffer())
      } else if (data instanceof ArrayBuffer) {
        uint8 = new Uint8Array(data)
      } else if (data instanceof Uint8Array) {
        uint8 = data
      } else {
        uint8 = new Uint8Array(Buffer.from(String(data)))
      }

      const tx = bundlr.createTransaction(uint8, {
        tags: [{ name: 'Content-Type', value: contentType }]
      })

      await tx.sign()
      const result = await tx.upload()
      return `https://arweave.net/${result.id}`
    }

    export async function uploadWavBundlr(blob) {
      return _uploadToBundlr(blob, 'audio/wav')
    }

    export async function uploadJSONBundlr(json) {
      const payload = typeof json === 'string' ? json : JSON.stringify(json)
      return _uploadToBundlr(new TextEncoder().encode(payload), 'application/json')
    }

    // Generic remote upload helper (S3 presigned PUT, HTTP endpoints, etc.)
    export async function uploadToUrl(blob, url, method = 'PUT', headers = {}) {
      try {
        const res = await fetch(url, {
          method,
          headers: {
            'Content-Type': blob.type || 'application/octet-stream',
            ...headers
          },
          body: blob
        })

        if (!res.ok) {
          throw new Error(`Upload failed with status ${res.status}`)
        }

        // If this was a presigned S3 PUT, the uploaded file will be available at the URL without query params
        return url.split('?')[0]
      } catch (error) {
        console.error('Remote upload failed:', error)
        throw error
      }
    }

    // Backwards-compatible default export: uploadWav will use Bundlr by default
    export async function uploadWav(blob, opts = { method: 'bundlr', uploadUrl: null }) {
      if (opts.method === 'bundlr') {
        return uploadWavBundlr(blob)
      }

      if (opts.method === 'remote') {
        if (!opts.uploadUrl) throw new Error('uploadUrl required for remote uploads')
        return uploadToUrl(blob, opts.uploadUrl, opts.httpMethod || 'PUT', opts.headers || {})
      }

      throw new Error('Unknown upload method')
    }

    export async function uploadJSON(json, opts = { method: 'bundlr', uploadUrl: null }) {
      if (opts.method === 'bundlr') {
        return uploadJSONBundlr(json)
      }
      if (opts.method === 'remote') {
        if (!opts.uploadUrl) throw new Error('uploadUrl required for remote JSON uploads')
        const blob = new Blob([JSON.stringify(json)], { type: 'application/json' })
        return uploadToUrl(blob, opts.uploadUrl, opts.httpMethod || 'PUT', opts.headers || {})
      }
      throw new Error('Unknown upload method')
    }

    export default {
      connectWallet,
      uploadWav,
      uploadJSON,
      uploadWavBundlr,
      uploadJSONBundlr,
      uploadToUrl
    }