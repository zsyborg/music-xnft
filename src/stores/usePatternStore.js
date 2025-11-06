import { create } from 'zustand'

const usePatternStore = create((set) => ({
  // State
  bpm: 120,
  steps: 16,
  pads: 8,
  pattern: Array(8).fill(null).map(() => Array(16).fill(false)),

  // Actions
  toggleStep: (padIndex, stepIndex) =>
    set((state) => {
      const newPattern = state.pattern.map((row, pIdx) => {
        if (pIdx === padIndex) {
          const newRow = [...row]
          newRow[stepIndex] = !newRow[stepIndex]
          return newRow
        }
        return row
      })
      return { pattern: newPattern }
    }),

  setBpm: (newBpm) =>
    set(() => ({
      bpm: newBpm,
    })),

  resetPattern: () =>
    set(() => ({
      pattern: Array(8).fill(null).map(() => Array(16).fill(false)),
    })),

  loadPatternData: (patternData) =>
    set(() => ({
      pattern: patternData.pattern,
      bpm: patternData.bpm || 120,
    })),
}))

export default usePatternStore

