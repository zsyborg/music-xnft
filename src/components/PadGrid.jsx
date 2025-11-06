'use client'

import { useState } from 'react'

export default function PadGrid({ onPadClick }) {
  const [activePad, setActivePad] = useState(null)

  const handlePadClick = (index) => {
    setActivePad(index)
    if (onPadClick) {
      onPadClick(index)
    }
  }

  return (
    <section className="mb-6 p-4 bg-black/30 backdrop-blur-md rounded-lg border border-white/10">
      <h2 className="text-lg font-semibold text-white mb-4">Pads</h2>
      <div className="grid grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            onClick={() => handlePadClick(i)}
            className={`aspect-square rounded-lg border-2 transition-all cursor-pointer shadow-lg ${
              activePad === i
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

