'use client'

import { useEffect, useState } from 'react'
import Controls from '@/components/Controls'
import PadGrid from '@/components/PadGrid'
import Sequencer from '@/components/Sequencer'
import audioEngine from '@/audio/AudioEngine'
import scheduler from '@/audio/Scheduler'
import usePatternStore from '@/stores/usePatternStore'

export default function Home() {
  const [isInitialized, setIsInitialized] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const { bpm, pattern, setBpm } = usePatternStore()

  useEffect(() => {
    // Initialize AudioEngine on component mount
    const initAudio = async () => {
      try {
        await audioEngine.init()
        setIsInitialized(true)
      } catch (error) {
        console.error('Failed to initialize audio:', error)
      }
    }

    initAudio()

    // Cleanup on unmount
    return () => {
      scheduler.stop()
      audioEngine.dispose()
    }
  }, [])

  // Update scheduler when pattern or bpm changes while playing
  useEffect(() => {
    if (isPlaying && isInitialized) {
      scheduler.stop()
      scheduler.start(bpm, pattern, audioEngine)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pattern, bpm])

  const handlePlay = () => {
    if (!isInitialized) {
      console.warn('AudioEngine not initialized yet')
      return
    }

    if (!isPlaying) {
      scheduler.start(bpm, pattern, audioEngine)
      setIsPlaying(true)
    }
  }

  const handleStop = () => {
    if (isPlaying) {
      scheduler.stop()
      setIsPlaying(false)
    }
  }

  const handlePadClick = (index) => {
    if (isInitialized) {
      audioEngine.playSample(index)
    } else {
      console.warn('AudioEngine not initialized yet')
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-6xl mx-auto">
        <Controls bpm={bpm} onPlay={handlePlay} onStop={handleStop} />
        <PadGrid onPadClick={handlePadClick} />
        <Sequencer />
      </div>
    </main>
  )
}
