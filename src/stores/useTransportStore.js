import { create } from 'zustand'

const useTransportStore = create((set) => ({
  currentStep: 0,
  lastHitPad: null,
  isPlaying: false,
  setCurrentStep: (step) => set(() => ({ currentStep: step })),
  setLastHitPad: (pad) => set(() => ({ lastHitPad: pad })),
  setIsPlaying: (v) => set(() => ({ isPlaying: v })),
}))

export default useTransportStore
