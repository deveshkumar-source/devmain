'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { NAMES } from '@/lib/config'

interface Star {
  width: number
  height: number
  left: string
  top: string
  opacity: number
  duration: number
  delay: number
  isRose: boolean
}

// Deterministic pseudo-random generator so SSR and client hydration match 100%
function generateStars(): Star[] {
  return Array.from({ length: 60 }, (_, i) => {
    const r1 = (Math.sin(i * 9999 + 1) + 1) / 2
    const r2 = (Math.cos(i * 8888 + 2) + 1) / 2
    const r3 = (Math.sin(i * 7777 + 3) + 1) / 2
    const r4 = (Math.cos(i * 6666 + 4) + 1) / 2
    const r5 = (Math.sin(i * 5555 + 5) + 1) / 2
    return {
      width: Number((r1 * 3 + 1).toFixed(2)),
      height: Number((r2 * 3 + 1).toFixed(2)),
      left: `${(r3 * 100).toFixed(2)}%`,
      top: `${(r4 * 100).toFixed(2)}%`,
      opacity: Number((r5 * 0.7 + 0.1).toFixed(2)),
      duration: Number((r1 * 3 + 2).toFixed(2)),
      delay: Number((r2 * 3).toFixed(2)),
      isRose: i % 2 === 0,
    }
  })
}

export default function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState(0)
  const [done, setDone] = useState(false)
  const [stars] = useState<Star[]>(() => generateStars())

  useEffect(() => {
    let current = 0
    const interval = setInterval(() => {
      setProgress(p => {
        const next = p + Math.random() * 18 + 5
        if (next >= 100) {
          clearInterval(interval)
          setTimeout(() => {
            setDone(true)
            setTimeout(onComplete, 800)
          }, 400)
          return 100
        }
        return next
      })
      setPhase(current < 25 ? 0 : current < 50 ? 1 : current < 75 ? 2 : 3)
      current += Math.random() * 18 + 5
    }, 200)

    return () => clearInterval(interval)
  }, [onComplete])

  const messages = ['Gathering stars...', 'Mixing paint...', 'Tuning strings...', 'Wrapping love...']

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="loading-screen fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#04030a] text-center px-6 overflow-hidden"
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Deterministic starfield — no hydration mismatch */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            {stars.map((s, i) => (
              <motion.div
                key={i}
                className={`absolute rounded-full ${s.isRose ? 'bg-[var(--rose)]' : 'bg-[var(--gold)]'}`}
                style={{
                  width: `${s.width}px`,
                  height: `${s.height}px`,
                  left: s.left,
                  top: s.top,
                  opacity: s.opacity,
                }}
                animate={{ opacity: [s.opacity * 0.3, s.opacity, s.opacity * 0.3] }}
                transition={{ duration: s.duration, repeat: Infinity, delay: s.delay }}
              />
            ))}
          </div>

          <div className="relative z-10 max-w-sm w-full flex flex-col items-center">
            {/* Pulsing monogram heart */}
            <motion.div
              className="w-20 h-20 rounded-full glass flex items-center justify-center mb-8 border border-[rgba(240,192,96,0.3)] shadow-[0_0_40px_rgba(240,192,96,0.25)]"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className="font-hand text-3xl text-[var(--gold-pale)] font-bold">
                {NAMES.initials}
              </span>
            </motion.div>

            {/* Title */}
            <h1 className="font-serif text-3xl md:text-4xl text-[var(--ivory)] font-light mb-2">
              For {NAMES.her}
            </h1>

            {/* Subtitle */}
            <p className="font-hand text-lg text-[var(--gold-pale)] mb-8 min-h-[28px] transition-all duration-300">
              {messages[phase]}
            </p>

            {/* Progress bar container */}
            <div className="w-full h-1.5 bg-purple-950/40 rounded-full overflow-hidden mb-3 border border-[rgba(240,192,96,0.2)] p-[1px]">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, var(--gold-soft), var(--rose))',
                  boxShadow: '0 0 15px rgba(240, 192, 96, 0.6)',
                }}
                animate={{ width: `${progress}%` }}
                transition={{ ease: 'easeOut', duration: 0.2 }}
              />
            </div>

            {/* Percentage */}
            <span className="font-sans text-xs text-[var(--ivory-dim)] tracking-widest">
              {Math.round(progress)}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
