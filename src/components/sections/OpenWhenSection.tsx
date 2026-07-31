'use client'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { OPEN_WHEN } from '@/lib/config'
import { sound } from '@/lib/sound'

const CARD_COLORS = [
  { from: 'from-amber-950/80', to: 'to-purple-950/80', accent: '#f0c060' },
  { from: 'from-purple-950/80', to: 'to-rose-950/80', accent: '#e8a0b8' },
  { from: 'from-pink-950/80', to: 'to-amber-950/80', accent: '#d4789a' },
  { from: 'from-indigo-950/80', to: 'to-purple-950/80', accent: '#c4a8e8' },
  { from: 'from-violet-950/80', to: 'to-amber-950/80', accent: '#f7e4b0' },
  { from: 'from-rose-950/80', to: 'to-indigo-950/80', accent: '#f0b060' },
]

export default function OpenWhenSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.1)
  const [openCard, setOpenCard] = useState<number | null>(null)

  // Floating background particles
  const [particles] = useState(() =>
    Array.from({ length: 28 }, (_, i) => ({
      w: Math.random() * 4 + 2,
      left: `${(Math.random() * 92 + 4).toFixed(2)}%`,
      top: `${(Math.random() * 90 + 5).toFixed(2)}%`,
      dur: Math.random() * 4 + 3,
      delay: Math.random() * 3,
      color: i % 2 === 0 ? '#f0c060' : '#e8a0b8',
    }))
  )

  return (
    <section
      ref={ref}
      className="relative w-full min-h-screen py-[clamp(100px,12vh,180px)] px-[clamp(24px,5vw,80px)] bg-[#0e0716] overflow-hidden flex flex-col items-center justify-center"
    >
      {/* Background Glow */}
      <div
        className="absolute inset-0 opacity-75 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 50%, rgba(45, 18, 70, 0.75) 0%, transparent 80%),
            radial-gradient(ellipse 50% 40% at 20% 20%, rgba(240, 192, 96, 0.12) 0%, transparent 70%)
          `,
        }}
      />

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {particles.slice(0, 12).map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full float-dust"
            style={{
              width: `${p.w}px`,
              height: `${p.w}px`,
              background: p.color,
              left: p.left,
              top: p.top,
              boxShadow: `0 0 10px ${p.color}`,
              ['--dust-dur' as string]: `${p.dur}s`,
              ['--dust-delay' as string]: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-6xl w-full mx-auto flex flex-col items-center justify-center">
        {/* Header */}
        <motion.div
          className="text-center mb-16 md:mb-20 w-full flex flex-col items-center justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-center gap-6 mb-4">
            <div className="h-[1px] w-20 md:w-36 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
              ✦ FOR EVERY EMOTION ✦
            </span>
            <div className="h-[1px] w-20 md:w-36 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>

          <h2 className="font-serif text-[clamp(3rem,8vw,6.5rem)] font-light text-[var(--ivory)] mb-3 leading-tight text-center">
            Open When... <span className="gradient-text italic font-normal">💌</span>
          </h2>

          <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.3rem,2.8vw,2.2rem)] text-center">
            A handwritten note for every feeling 💙
          </p>
        </motion.div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full max-w-6xl mx-auto">
          {OPEN_WHEN.map((card, i) => {
            const colors = CARD_COLORS[i % CARD_COLORS.length]
            const isOpen = openCard === i

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.08, duration: 0.7, type: 'spring' }}
              >
                <motion.div
                  className={`relative rounded-[28px] overflow-hidden cursor-pointer bg-gradient-to-br ${colors.from} ${colors.to} shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-all duration-300`}
                  style={{ border: `1.5px solid ${colors.accent}40`, minHeight: '260px' }}
                  whileHover={{ scale: 1.04, y: -6 }}
                  onClick={() => {
                    sound.playUnlock()
                    setOpenCard(isOpen ? null : i)
                  }}
                  data-cursor="true"
                >
                  <AnimatePresence mode="wait">
                    {!isOpen ? (
                      <motion.div
                        key="closed"
                        className="p-8 sm:p-9 flex flex-col items-center justify-center text-center h-full min-h-[260px]"
                        exit={{ opacity: 0, scale: 0.8 }}
                      >
                        <span className="text-5xl mb-4">{card.emoji}</span>
                        <p className="font-serif text-2xl text-[var(--ivory)] font-light">
                          Open when
                        </p>
                        <p className="font-hand text-3xl mt-1 font-bold" style={{ color: colors.accent }}>
                          {card.label}
                        </p>
                        <p className="font-sans text-xs text-[var(--gold)] mt-5 tracking-widest uppercase font-medium">
                          ✦ Click to unseal ✦
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="open"
                        className="p-8 sm:p-9 flex flex-col justify-between h-full min-h-[260px]"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-3xl">{card.emoji}</span>
                            <span className="font-hand text-2xl text-[var(--gold-pale)]">{card.label}</span>
                          </div>
                          <p className="font-serif text-base sm:text-lg text-[var(--ivory)] italic leading-relaxed font-light">
                            &ldquo;{card.message}&rdquo;
                          </p>
                        </div>
                        <p className="font-hand text-right text-[var(--rose-soft)] text-xl mt-4">
                          — always here for you 💙
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
