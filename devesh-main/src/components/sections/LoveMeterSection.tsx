'use client'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { sound } from '@/lib/sound'

// Reduced to exactly 5 meaningful rating bars for luxury minimalism
const METER_CATEGORIES = [
  { label: 'eyes', score: 'infinity/10', emoji: '💙', percent: 100 },
  { label: 'Smile', score: 'infinity/10', emoji: '😊', percent: 100 },
  { label: 'my love for you', score: 'infinity/10', emoji: '🎨', percent: 100 },
  { label: 'Momo typ baby', score: 'infinity/10', emoji: '🥟', percent: 100 },
  { label: 'your music', score: 'infinity/10', emoji: '🎻', percent: 100 },
]

export default function LoveMeterSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.15)
  const [acceptedOption, setAcceptedOption] = useState<string | null>(null)

  // Floating background particles
  const [particles] = useState(() =>
    Array.from({ length: 32 }, (_, i) => ({
      w: Math.random() * 4 + 2,
      left: `${(Math.random() * 92 + 4).toFixed(2)}%`,
      top: `${(Math.random() * 90 + 5).toFixed(2)}%`,
      dur: Math.random() * 4 + 3,
      delay: Math.random() * 3,
      color: i % 2 === 0 ? '#f0c060' : '#e8a0b8',
    }))
  )

  const handleSelect = (option: string) => {
    sound.playUnlock()
    setAcceptedOption(option)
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
            className="absolute rounded-full"
            style={{
              width: `${p.w}px`,
              height: `${p.w}px`,
              background: p.color,
              left: p.left,
              top: p.top,
              boxShadow: `0 0 12px ${p.color}`,
            }}
            animate={{
              y: [0, -45, 0],
              opacity: [0.15, 0.75, 0.15],
              scale: [0.8, 1.3, 0.8],
            }}
            transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* Subtle edge vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(6,4,14,0.85)_100%)] pointer-events-none" />

      {/* 2. Main Centered Container (Max width 900px) */}
      <div className="relative z-10 w-full max-w-[900px] mx-auto flex flex-col items-center justify-center text-center gap-14 md:gap-16">
        
        {/* Centered Heading */}
        <motion.div
          className="text-center w-full flex flex-col items-center justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-center gap-6 mb-4">
            <div className="h-[1px] w-16 md:w-28 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
              ✦ SCIENTIFICALLY CALIBRATED ✦
            </span>
            <div className="h-[1px] w-16 md:w-28 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>

          <h2 className="font-serif text-[clamp(3rem,8vw,6.5rem)] font-light text-[var(--ivory)] mb-3 leading-tight text-center">
            The Love <span className="gradient-text italic font-normal">Meter</span> 💙
          </h2>

          <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.3rem,2.8vw,2.2rem)] text-center">
            Calibrated with infinite devotion and care ✨
          </p>
        </motion.div>

        {/* 3. 5 Sleek Rating Bars */}
        <div className="w-full space-y-5 md:space-y-6 max-w-[850px] mx-auto">
          {METER_CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.label}
              className="glass p-5 md:p-6 rounded-[24px] border border-[rgba(240,192,96,0.3)] shadow-[0_15px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl flex flex-col gap-3 text-left"
              initial={{ opacity: 0, x: -30 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ scale: 1.02 }}
              data-cursor="true"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl md:text-3xl">{cat.emoji}</span>
                  <span className="font-serif text-lg md:text-xl text-[var(--ivory)] font-light">
                    {cat.label}
                  </span>
                </div>
                <span className="font-sans text-sm md:text-base text-[var(--gold-pale)] font-semibold tracking-wider">
                  {cat.score}
                </span>
              </div>

              {/* Progress Bar Track */}
              <div className="h-3.5 md:h-4 w-full bg-black/60 rounded-full overflow-hidden border border-[rgba(240,192,96,0.2)] relative">
                <motion.div
                  className="h-full rounded-full relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(90deg, #f0c060 0%, #e8a0b8 50%, #f0c060 100%)',
                    boxShadow: '0 0 16px rgba(240, 192, 96, 0.8)',
                  }}
                  initial={{ width: 0 }}
                  animate={inView ? { width: `${cat.percent}%` } : {}}
                  transition={{ delay: i * 0.08 + 0.2, duration: 1.2, ease: 'easeOut' }}
                >
                  {/* Internal Shimmer */}
                  <motion.div
                    className="absolute inset-0 opacity-40 pointer-events-none"
                    style={{
                      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
                    }}
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 4. Final Love Score — Hero Visual Centerpiece Card */}
        <motion.div
          className="glass-light max-w-md w-full p-8 md:p-10 rounded-[32px] border border-[rgba(240,192,96,0.45)] shadow-[0_0_60px_rgba(240,192,96,0.25)] backdrop-blur-2xl text-center mx-auto relative overflow-hidden"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ delay: 0.6, duration: 0.7 }}
        >
          {/* Shimmer light overlay */}
          <motion.div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(240,192,96,0.3), transparent)',
            }}
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />

          <p className="font-sans text-xs tracking-[0.3em] uppercase text-[var(--gold)] font-semibold mb-3">
            OFFICIAL LOVE INDEX
          </p>

          <h3 className="font-serif text-5xl md:text-6xl text-[var(--ivory)] font-light gradient-text mb-2">
            (fu*kk).. my love broke the meter 
          </h3>

          <p className="font-hand text-xl md:text-2xl text-[var(--gold-pale)] italic">
            &ldquo;I&apos;ve checked a million times.&rdquo;
          </p>
        </motion.div>

        {/* 5. Proposal Buttons (Only 2 Options) */}
        <motion.div
          className="text-center w-full max-w-md mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8 }}
        >
          <h3 className="font-serif text-2xl md:text-3xl text-[var(--ivory)] font-light mb-6">
            Will you be my Girlfriend forever? 💙
          </h3>

          {!acceptedOption ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
              <motion.button
                className="btn-brush text-lg md:text-xl px-8 py-4 w-full sm:w-auto shadow-[0_0_30px_rgba(240,192,96,0.3)]"
                onClick={() => handleSelect('Absolutely Yes')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                data-cursor="true"
              >
                💙 Absolutely Yes
              </motion.button>

              <motion.button
                className="btn-brush text-lg md:text-xl px-8 py-4 w-full sm:w-auto shadow-[0_0_30px_rgba(240,192,96,0.3)]"
                onClick={() => handleSelect('Obviously Yes')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                data-cursor="true"
              >
                ❤️ Obviously Yes
              </motion.button>
            </div>
          ) : (
            <AnimatePresence>
              <motion.div
                className="glass-light p-8 rounded-[28px] border border-[rgba(240,192,96,0.5)] shadow-[0_0_50px_rgba(240,192,96,0.35)] backdrop-blur-2xl"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              >
                <div className="text-4xl mb-3">🎉 💙 ✨</div>
                <p className="font-hand text-3xl md:text-4xl text-[var(--gold-pale)] mb-2">
                  I knew it! You&apos;re stuck with me forever 💙
                </p>
                <span className="font-sans text-xs text-[var(--ivory-dim)] uppercase tracking-widest">
                  Choice recorded: {acceptedOption}
                </span>
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>

      </div>
    </section>
  )
}
