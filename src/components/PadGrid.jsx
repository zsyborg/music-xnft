'use client'

import { useState, useEffect } from 'react'
import useTransportStore from '@/stores/useTransportStore'

export default function PadGrid({ onPadClick }) {
  const [activePad, setActivePad] = useState(null)
  const lastHitPad = useTransportStore((s) => s.lastHitPad)

  const handlePadClick = (index) => {
    setActivePad(index)
    if (onPadClick) {
      onPadClick(index)
    }
  }

  // transient animation state per pad
  const [flashPad, setFlashPad] = useState(null)

  useEffect(() => {
    if (lastHitPad !== null) {
      setFlashPad(lastHitPad)
      const t = setTimeout(() => setFlashPad(null), 180)
      return () => clearTimeout(t)
    }
  }, [lastHitPad])

  return (
    <section className="mb-6 p-4 bg-black/30 backdrop-blur-md rounded-lg border border-white/10">
      <h2 className="text-lg font-semibold text-white mb-4">Pads</h2>
      <div className="grid grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            onClick={() => handlePadClick(i)}
            className={`aspect-square rounded-lg border-2 transition-all cursor-pointer shadow-lg transform ${
              flashPad === i
                ? 'bg-white/20 border-white/80 scale-110 ring-4 ring-white/30'
                : activePad === i
                ? 'bg-gradient-to-br from-green-500 to-emerald-600 border-white/60 scale-105'
                : 'bg-gradient-to-br from-indigo-500 to-purple-600 border-white/20 hover:border-white/40 hover:scale-105'
            }`}
          >
            <div className="w-full h-full flex items-center justify-center text-white font-bold text-xl">
              {i}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

