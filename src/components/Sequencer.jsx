'use client'

import usePatternStore from '@/stores/usePatternStore'

export default function Sequencer() {
  const { pattern, toggleStep } = usePatternStore()

  const handleStepClick = (rowIndex, stepIndex) => {
    toggleStep(rowIndex, stepIndex)
  }

  return (
    <section className="p-4 bg-black/30 backdrop-blur-md rounded-lg border border-white/10">
      <h2 className="text-lg font-semibold text-white mb-4">Sequencer</h2>
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {/* Step numbers header */}
          <div className="grid grid-cols-[auto_repeat(16,minmax(0,1fr))] gap-1 mb-2">
            <div className="text-white text-xs font-semibold p-2"></div>
            {[...Array(16)].map((_, i) => (
              <div
                key={i}
                className="text-white text-xs font-semibold p-2 text-center"
              >
                {i + 1}
              </div>
            ))}
          </div>
          {/* Sequencer rows - 8 rows x 16 steps */}
          {pattern && pattern.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="grid grid-cols-[auto_repeat(16,minmax(0,1fr))] gap-1 mb-1"
            >
              <div className="text-white text-sm font-medium p-2 flex items-center justify-center bg-black/20 rounded">
                Pad {rowIndex}
              </div>
              {row.map((isActive, stepIndex) => (
                <div
                  key={stepIndex}
                  onClick={() => handleStepClick(rowIndex, stepIndex)}
                  className={`aspect-square border rounded cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-green-500 border-green-400'
                      : 'bg-gray-700 hover:bg-gray-600 border-gray-600'
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

