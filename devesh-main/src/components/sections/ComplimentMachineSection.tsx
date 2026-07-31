'use client'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { COMPLIMENTS } from '@/lib/config'
import { sound } from '@/lib/sound'

export default function ComplimentMachineSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.15)
  const [compliment, setCompliment] = useState<string | null>(null)
  const [pulling, setPulling] = useState(false)
  const [prevIndex, setPrevIndex] = useState(-1)
  const [spinning, setSpinning] = useState(false)

  // Floating background particles
  const [particles] = useState(() =>
    Array.from({ length: 32 }, (_, i) => ({
      w: Math.random() * 4 + 2,
      left: `${(Math.random() * 92 + 4).toFixed(2)}%`,
      top: `${(Math.random() * 90 + 5).toFixed(2)}%`,
      dur: Math.random() * 4 + 3,
      delay: Math.random() * 3,
      color: i % 2 === 0 ? '#f0c060' : '#e8a0b8',
      icon: ['💙', '✨', '💛', '🌸'][i % 4],
    }))
  )

  const pullLever = () => {
    if (pulling) return
    sound.playPop()
    setPulling(true)
    setSpinning(true)
    setCompliment(null)

    setTimeout(() => {
      let idx
      do {
        idx = Math.floor(Math.random() * COMPLIMENTS.length)
      } while (idx === prevIndex)
      sound.playUnlock()
      setPrevIndex(idx)
      setCompliment(COMPLIMENTS[idx])
      setSpinning(false)
    }, 1000)

    setTimeout(() => setPulling(false), 1200)
  }

  return (
    <section
      ref={ref}
      className="relative w-full min-h-screen py-[clamp(120px,12vh,180px)] px-6 bg-[#06040e] overflow-hidden flex flex-col items-center justify-center"
    >
      {/* 1. Full Viewport Background Mesh & Ambient Glow */}
      <div
        className="absolute inset-0 opacity-75 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 50%, rgba(45, 18, 70, 0.75) 0%, transparent 80%),
            radial-gradient(ellipse 50% 40% at 20% 20%, rgba(240, 192, 96, 0.12) 0%, transparent 70%),
            radial-gradient(ellipse 50% 40% at 80% 80%, rgba(212, 120, 154, 0.12) 0%, transparent 70%)
          `,
        }}
      />

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute text-sm select-none pointer-events-none"
            style={{
              left: p.left,
              top: p.top,
              opacity: 0.5,
              filter: 'drop-shadow(0 0 10px rgba(240, 192, 96, 0.4))',
            }}
            animate={{
              y: [0, -40, 0],
              opacity: [0.2, 0.75, 0.2],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
          >
            {p.icon}
          </motion.div>
        ))}
      </div>

      {/* Subtle edge vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(6,4,14,0.85)_100%)] pointer-events-none" />

      {/* 2. Main Centered Composition */}
      <div className="relative z-10 w-full max-w-[700px] mx-auto flex flex-col items-center justify-center text-center gap-10 md:gap-12">
        
        {/* Heading Section (Reduced 20%) */}
        <motion.div
          className="text-center w-full flex flex-col items-center justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-center gap-6 mb-3">
            <div className="h-[1px] w-16 md:w-28 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
              ✦ INFINITE REASSURANCE ✦
            </span>
            <div className="h-[1px] w-16 md:w-28 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>

          <h2 className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-light text-[var(--ivory)] mb-2 leading-tight text-center">
            Compliment <span className="gradient-text italic font-normal">Machine</span> ✨
          </h2>

          <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.1rem,2.4vw,1.8rem)] text-center">
            Pull the golden lever whenever you need a reminder of how amazing you are 💙
          </p>
        </motion.div>

        {/* 3. Compact Machine Widget (Max width 420px) */}
        <motion.div
          className="w-full max-w-[420px] mx-auto"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.8, type: 'spring', stiffness: 180 }}
        >
          <motion.div
            className="p-8 md:p-10 rounded-[32px] glass border border-[rgba(240,192,96,0.4)] shadow-[0_25px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl text-center relative overflow-hidden"
            animate={pulling ? { x: [-4, 4, -4, 4, 0] } : {}}
            transition={{ duration: 0.3 }}
          >
            {/* Shimmer light effect overlay */}
            <motion.div
              className="absolute inset-0 opacity-25 pointer-events-none"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(240,192,96,0.3), transparent)',
              }}
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Compliment Screen Card */}
            <div className="rounded-[24px] mb-8 p-6 md:p-8 min-h-[170px] flex items-center justify-center relative overflow-hidden bg-black/60 border border-[rgba(240,192,96,0.3)] shadow-inner">
              <AnimatePresence mode="wait">
                {spinning && (
                  <motion.div
                    key="spinning"
                    className="flex gap-3 text-3xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {['✨', '🌹', '⭐'].map((e, i) => (
                      <motion.span
                        key={i}
                        animate={{ y: [-15, 15] }}
                        transition={{ duration: 0.15, repeat: Infinity, repeatType: 'reverse', delay: i * 0.05 }}
                      >
                        {e}
                      </motion.span>
                    ))}
                  </motion.div>
                )}

                {!spinning && compliment && (
                  <motion.p
                    key="compliment"
                    className="font-serif text-lg md:text-xl text-[var(--ivory)] italic leading-relaxed font-light"
                    initial={{ opacity: 0, y: 15, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -15, filter: 'blur(8px)' }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    &ldquo;{compliment}&rdquo;
                  </motion.p>
                )}

                {!spinning && !compliment && (
                  <motion.p
                    key="idle"
                    className="font-hand text-[var(--gold-pale)] text-2xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Pull the lever! 🎰
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Arcade Lever Button */}
            <motion.button
              onClick={pullLever}
              disabled={pulling}
              className="btn-brush text-lg md:text-xl py-4 px-8 w-full shadow-[0_0_30px_rgba(240,192,96,0.3)] border border-[rgba(240,192,96,0.45)] flex items-center justify-center gap-3"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.94, y: 4 }}
              data-cursor="true"
            >
              <span>🎰 Dispense Compliment</span>
            </motion.button>

          </motion.div>

          {/* Helper Text */}
          <motion.p
            className="font-sans text-xs uppercase tracking-[0.25em] text-[var(--ivory-dim)] font-medium mt-6"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 0.8 } : {}}
            transition={{ delay: 0.5 }}
          >
            ✦ 100% TRUE, SCIENTIFIC, NON-REFUNDABLE FACTS ✦
          </motion.p>
        </motion.div>

      </div>
    </section>
  )
}
