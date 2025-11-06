'use client'

  import usePatternStore from '@/stores/usePatternStore'
  import useTransportStore from '@/stores/useTransportStore'

  export default function Sequencer() {
    const { pattern, toggleStep } = usePatternStore()
    const currentStep = useTransportStore((s) => s.currentStep ?? 0)

    const handleStepClick = (rowIndex, stepIndex) => {
      toggleStep(rowIndex, stepIndex)
    }

    return (
      <section className="p-4 bg-black/30 backdrop-blur-md rounded-lg border border-white/10">
        <h2 className="text-lg font-semibold text-white mb-4">Sequencer</h2>
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            {/* Steps header */}
            <div className="grid grid-cols-[auto_repeat(16,minmax(0,1fr))] gap-1 mb-2">
              <div className="text-white text-xs font-semibold p-2" />
              {[...Array(16)].map((_, i) => (
                <div key={i} className="text-white text-xs font-semibold p-2 text-center">
                  {i + 1}
                </div>
              ))}
            </div>

            {/* Pattern rows */}
            {pattern && pattern.map((row, rowIndex) => (
              <div key={rowIndex} className="grid grid-cols-[auto_repeat(16,minmax(0,1fr))] gap-1 mb-1 items-center">
                <div className="text-white text-sm font-medium p-2 flex items-center justify-center bg-black/20 rounded">
                  Pad {rowIndex}
                </div>
                {row.map((isActive, stepIndex) => {
                  const isCurrent = currentStep === stepIndex
                  const classes = `aspect-square w-full h-full rounded cursor-pointer flex items-center justify-center transition-all ${
                    isCurrent ? 'bg-emerald-500/70 border-white/80 ring-2 ring-emerald-400/40 scale-105' : isActive ? 'bg-white/20 border-white' : 'bg-white/5 border-white/10'
                  }`
                  return (
                    <button
                      key={stepIndex}
                      onClick={() => handleStepClick(rowIndex, stepIndex)}
                      className={classes}
                      aria-pressed={!!isActive}
                      aria-label={`Pad ${rowIndex} step ${stepIndex + 1}`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }


