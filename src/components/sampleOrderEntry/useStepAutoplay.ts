import { useEffect, useRef, useState } from 'react'
import { stepAutoplayMs } from './mockOrder'

type StepId = 1 | 2 | 3 | 4

export function useStepAutoplay(
  step: StepId,
  reducedMotion: boolean,
  onAdvance: () => void,
) {
  const [progress, setProgress] = useState(0)
  const cancelRef = useRef<() => void>(() => {})
  const generationRef = useRef(0)

  const resetAutoplay = () => {
    generationRef.current += 1
    cancelRef.current()
    setProgress(0)
  }

  useEffect(() => {
    const dwell = stepAutoplayMs[step]
    if (reducedMotion || dwell == null) {
      return
    }

    const generation = generationRef.current
    const start = performance.now()
    let raf = 0

    const tick = (now: number) => {
      if (generation !== generationRef.current) return
      const elapsed = now - start
      const p = Math.min(1, elapsed / dwell)
      setProgress(p)
      if (p >= 1) {
        generationRef.current += 1
        onAdvance()
        return
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    cancelRef.current = () => cancelAnimationFrame(raf)

    return () => cancelAnimationFrame(raf)
  }, [step, reducedMotion, onAdvance])

  const dwell = stepAutoplayMs[step]
  const showProgress = !reducedMotion && dwell != null

  return { progress, showProgress, resetAutoplay }
}