'use client'

import { useState } from 'react'
import { savePattern, loadPattern, listPatterns, deletePattern } from '@/stores/patternStorage'
import usePatternStore from '@/stores/usePatternStore'
import defaultKit from '@/kits/defaultKit.json'
import { renderPatternToWav } from '@/audio/offlineRenderer'
import { uploadWav, uploadJSON } from '@/blockchain/bundlrClientSolana'
import { createMetadata } from '@/blockchain/createMetadata'
import { mintBeat } from '@/blockchain/mintBeat'
import MintSuccessModal from './MintSuccessModal'

export default function Controls({ bpm = 120, onPlay, onStop }) {
  const [showLoadModal, setShowLoadModal] = useState(false)
  const [savedPatterns, setSavedPatterns] = useState([])
  const [exporting, setExporting] = useState(false)
  const [minting, setMinting] = useState(false)
  const [mintStatus, setMintStatus] = useState('')
  const [mintResult, setMintResult] = useState(null)
  const { pattern, loadPatternData } = usePatternStore()

  const handleSave = async () => {
    const name = prompt('Enter a name for this pattern:')
    if (!name || name.trim() === '') {
      return
    }

    try {
      await savePattern(name.trim(), { pattern, bpm })
      alert(`Pattern "${name}" saved successfully!`)
    } catch (error) {
      alert(`Error saving pattern: ${error.message}`)
    }
  }

  const handleLoadClick = async () => {
    try {
      const patterns = await listPatterns()
      setSavedPatterns(patterns)
      setShowLoadModal(true)
    } catch (error) {
      alert(`Error loading patterns: ${error.message}`)
    }
  }

  const handleLoadPattern = async (patternName) => {
    try {
      const patternData = await loadPattern(patternName)
      loadPatternData(patternData)
      setShowLoadModal(false)
      alert(`Pattern "${patternName}" loaded successfully!`)
    } catch (error) {
      alert(`Error loading pattern: ${error.message}`)
    }
  }

  const handleDeletePattern = async (patternName, e) => {
    e.stopPropagation()
    if (!confirm(`Are you sure you want to delete "${patternName}"?`)) {
      return
    }

    try {
      await deletePattern(patternName)
      const patterns = await listPatterns()
      setSavedPatterns(patterns)
      alert(`Pattern "${patternName}" deleted successfully!`)
    } catch (error) {
      alert(`Error deleting pattern: ${error.message}`)
    }
  }

  const handleMintNFT = async () => {
    if (minting) return
    
    try {
      setMinting(true)
      setMintStatus('Checking wallet...')

      if (!window.xnft?.solana) {
        throw new Error('Please open this app in an xNFT compatible wallet')
      }

      // Get pattern name
      const name = prompt('Enter a name for your NFT:')
      if (!name || name.trim() === '') {
        throw new Error('Name is required')
      }

      // Generate WAV
      setMintStatus('Rendering audio...')
      const wav = await renderPatternToWav({ pattern, bpm, kit: defaultKit })

      // Choose upload method
      const methodChoice = prompt('Upload method: type "bundlr" for on-chain (Arweave via Bundlr) or "remote" for a presigned URL (S3/FTP). Type "bundlr" or "remote":')
      if (!methodChoice) throw new Error('Upload method required')
      const method = methodChoice.trim().toLowerCase()

      setMintStatus('Uploading audio...')
      let audioUrl
      if (method === 'bundlr') {
        audioUrl = await uploadWav(wav)
      } else if (method === 'remote') {
        const wavUploadUrl = prompt('Enter presigned upload URL for WAV (PUT):')
        if (!wavUploadUrl) throw new Error('WAV upload URL required for remote upload')
        audioUrl = await uploadWav(wav, { method: 'remote', uploadUrl: wavUploadUrl })
      } else {
        throw new Error('Unknown upload method')
      }
      console.log('Audio uploaded:', audioUrl)

      // Create and upload metadata
      setMintStatus('Creating metadata...')
      const metadata = createMetadata({
        name: name.trim(),
        description: `${name.trim()} - A ${bpm} BPM music loop created with Music Synth`,
        bpm,
        kit: defaultKit,
        audioUrl
      })

      setMintStatus('Uploading metadata...')
      let metadataUrl
      if (method === 'bundlr') {
        metadataUrl = await uploadJSON(metadata)
      } else {
        const metadataUploadUrl = prompt('Enter presigned upload URL for metadata JSON (PUT):')
        if (!metadataUploadUrl) throw new Error('Metadata upload URL required for remote upload')
        metadataUrl = await uploadJSON(metadata, { method: 'remote', uploadUrl: metadataUploadUrl })
      }
      console.log('Metadata uploaded:', metadataUrl)

      // Mint NFT using Metaplex
      setMintStatus('Minting NFT...')
      const { mintAddress, signature } = await mintBeat(metadataUrl)
      
      // Show success modal
      setMintResult({
        mintAddress,
        signature,
        audioUrl,
        metadataUrl
      })
      setMintStatus('Success!')

    } catch (error) {
      console.error('Mint failed:', error)
      alert('Failed to mint NFT: ' + (error && error.message))
      setMintStatus('')
    } finally {
      setMinting(false)
    }
  }
  

  return (
    <>
      <header className="mb-6 p-4 bg-black/30 backdrop-blur-md rounded-lg border border-white/10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="text-2xl font-bold text-white">Music Synth</h1>
            <div className="flex items-center gap-2">
              <label className="text-white text-sm">BPM:</label>
              <input
                type="number"
                value={bpm}
                className="w-20 px-2 py-1 bg-black/50 border border-white/20 rounded text-white text-sm"
                readOnly
              />
            </div>
            {mintStatus && (
              <div className="text-sm text-white/70">
                {mintStatus}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2 md:mt-0">
            <button
              onClick={handleSave}
              className="px-3 md:px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
            >
              Save
            </button>
            <button
              onClick={handleLoadClick}
              className="px-3 md:px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors text-sm"
            >
              Load
            </button>
            <button
              onClick={onPlay}
              className="px-4 md:px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors text-sm"
            >
              Play
            </button>
            <button
              onClick={onStop}
              className="px-4 md:px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors text-sm"
            >
              Stop
            </button>
            <button
              onClick={async () => {
                if (exporting) return
                setExporting(true)
                try {
                  // Render one full loop and download
                  const wav = await renderPatternToWav({ pattern, bpm, kit: defaultKit })
                  const url = URL.createObjectURL(wav)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = 'loop.wav'
                  document.body.appendChild(a)
                  a.click()
                  a.remove()
                  URL.revokeObjectURL(url)
                } catch (e) {
                  console.error('Export failed', e)
                  alert('Failed to export loop: ' + (e && e.message))
                } finally {
                  setExporting(false)
                }
              }}
              className="px-3 md:px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors text-sm"
            >
              {exporting ? 'Exporting...' : 'Export Loop'}
            </button>
            <button
              onClick={handleMintNFT}
              disabled={minting}
              className="px-3 md:px-4 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 disabled:hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors text-sm"
            >
              {minting ? 'Minting...' : 'Mint as NFT'}
            </button>
          </div>
        </div>
      </header>

      {/* Mint Success Modal */}
      <MintSuccessModal
        isOpen={!!mintResult}
        onClose={() => setMintResult(null)}
        {...mintResult}
      />

      {/* Load Modal */}
      {showLoadModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg border border-white/20 p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Load Pattern</h2>
              <button
                onClick={() => setShowLoadModal(false)}
                className="text-white hover:text-gray-300 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {savedPatterns.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No saved patterns found</p>
              ) : (
                <div className="space-y-2">
                  {savedPatterns.map((p) => (
                    <div
                      key={p.name}
                      onClick={() => handleLoadPattern(p.name)}
                      className="flex items-center justify-between p-3 bg-gray-700 hover:bg-gray-600 rounded-lg cursor-pointer transition-colors"
                    >
                      <div>
                        <div className="text-white font-medium">{p.name}</div>
                        <div className="text-gray-400 text-sm">BPM: {p.bpm}</div>
                        <div className="text-gray-500 text-xs">
                          {new Date(p.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <button
                        onClick={(e) => handleDeletePattern(p.name, e)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
