'use client'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { sound } from '@/lib/sound'

const MOMO_REVEALS = [
  { type: 'love', content: 'I love you more than momo. And that\'s saying something. 💙', emoji: '💙' },
  { type: 'memory', content: 'One day I\'ll take you for the best momos in Delhi. Just us.', emoji: '🥟' },
  { type: 'compliment', content: 'You\'re the tastiest thing in my life. (heheeee.)', emoji: '😄' },
  { type: 'love', content: 'I\'d travel 500km just to share momo with you.', emoji: '✈️' },
  { type: 'secret', content: 'This is secret momo #5. There is no secret. I just wanted to say: I love you.', emoji: '🤫' },
  { type: 'my pledge', content: 'ill eat with you .', emoji: '🏡' },
]

interface SteamParticle {
  id: number; x: number; delay: number
}

function SteamEffect({ active }: { active: boolean }) {
  const particles: SteamParticle[] = [
    { id: 1, x: -10, delay: 0 },
    { id: 2, x: 0, delay: 0.3 },
    { id: 3, x: 10, delay: 0.6 },
  ]

  if (!active) return null

  return (
    <div className="absolute -top-10 left-1/2 -translate-x-1/2 pointer-events-none z-20">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute w-1 rounded-full"
          style={{
            left: p.x,
            background: 'linear-gradient(to top, rgba(240, 220, 180, 0.8), transparent)',
            height: '28px',
            filter: 'blur(1px)',
          }}
          animate={{
            y: [0, -45],
            opacity: [0.7, 0],
            scaleX: [1, 2.2],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

function MomoItem({ index, isRevealed, onClick }: {
  index: number; isRevealed: boolean; onClick: () => void
}) {
  return (
    <motion.div
      className="relative cursor-pointer select-none group flex flex-col items-center flex-shrink-0"
      onClick={onClick}
      whileHover={{ scale: 1.12, y: -6 }}
      whileTap={{ scale: 0.94 }}
      data-cursor="true"
    >
      <SteamEffect active={isRevealed} />

      {/* Symmetrical Momo Circle Container */}
      <div
        className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 rounded-full glass flex items-center justify-center relative overflow-hidden transition-all duration-500 border border-[rgba(240,192,96,0.35)] shadow-[0_15px_40px_rgba(0,0,0,0.75),0_0_25px_rgba(240,192,96,0.15)]"
      >
        {/* Hover glow highlight */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(240, 192, 96, 0.35) 0%, transparent 70%)',
          }}
        />

        <motion.span
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl relative z-10 block"
          animate={isRevealed ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 0.4 }}
        >
          🥟
        </motion.span>

        {isRevealed && (
          <div className="absolute inset-0 bg-[rgba(240,192,96,0.18)] backdrop-blur-xs flex items-center justify-center">
            <span className="text-2xl md:text-3xl">✨</span>
          </div>
        )}
      </div>

      <div className="text-center mt-2.5">
        <span className="font-sans text-xs md:text-sm text-[var(--gold-soft)] tracking-wider uppercase font-semibold">
          Momo #{index + 1}
        </span>
      </div>
    </motion.div>
  )
}

export default function MomoSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.15)
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const [activeReveal, setActiveReveal] = useState<{ content: string; emoji: string; index: number } | null>(null)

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

  const handleClick = (index: number) => {
    sound.playPop()
    const reveal = MOMO_REVEALS[index % MOMO_REVEALS.length]
    setRevealed(prev => new Set([...prev, index]))
    setActiveReveal({ ...reveal, index })
  }

  return (
    <section
      ref={ref}
      className="relative w-full min-h-screen min-h-[100dvh] flex flex-col items-center justify-center py-12 md:py-16 bg-[#08040d] overflow-hidden gap-6 md:gap-8"
    >
      {/* 1. Seamless Full Viewport Background Mesh & Ambient Glow */}
      <div
        className="absolute inset-0 opacity-75 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 50%, rgba(45, 18, 70, 0.7) 0%, transparent 80%),
            radial-gradient(ellipse 50% 40% at 20% 20%, rgba(240, 192, 96, 0.12) 0%, transparent 70%),
            radial-gradient(ellipse 50% 40% at 80% 80%, rgba(212, 120, 154, 0.12) 0%, transparent 70%)
          `,
        }}
      />

      {/* Ambient floating dust particles */}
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(8,4,13,0.85)_100%)] pointer-events-none" />

      {/* 2. Top Header Section */}
      <motion.div
        className="relative z-10 text-center px-6 max-w-4xl mx-auto w-full"
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-center justify-center gap-6 mb-3">
          <div className="h-[1px] w-16 md:w-28 bg-gradient-to-r from-transparent to-[var(--gold)]" />
          <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
            ✦ MOMO WORLD ✦
          </span>
          <div className="h-[1px] w-16 md:w-28 bg-gradient-to-l from-transparent to-[var(--gold)]" />
        </div>

        <h2 className="font-serif text-[clamp(2.5rem,6.5vw,5rem)] font-light text-[var(--ivory)] mb-2 leading-tight">
          squeeze your <span className="gradient-text italic font-normal">Momo </span> 🥟
        </h2>

        <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.2rem,2.5vw,2rem)]">
          tap each momo to unlock a secret love note 💙
        </p>
      </motion.div>

      {/* 3. Middle: ONE PERFECTLY STRAIGHT HORIZONTAL ROW OF ALL 6 MOMOS */}
      <div className="relative z-10 w-full max-w-6xl px-4 mx-auto">
        <div className="flex flex-row flex-nowrap items-center justify-center gap-3 sm:gap-6 md:gap-8 lg:gap-10 w-full overflow-x-auto scrollbar-none py-4 px-2">
          {MOMO_REVEALS.map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8, y: 25 }}
              animate={inView ? { opacity: 1, scale: 1, y: 0 } : {}}
              transition={{ delay: i * 0.08, duration: 0.6, type: 'spring', stiffness: 200 }}
            >
              <MomoItem
                index={i}
                isRevealed={revealed.has(i)}
                onClick={() => handleClick(i)}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* 4. Bottom: CENTERED LOVE LETTER CARD (DIRECTLY BENEATH THE MOMO ROW) */}
      <div className="relative z-10 max-w-xl md:max-w-2xl w-full px-6 mx-auto min-h-[170px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {activeReveal ? (
            <motion.div
              key={activeReveal.index}
              className="glass-light p-7 md:p-10 rounded-3xl text-center w-full border border-[rgba(240,192,96,0.45)] shadow-[0_20px_60px_rgba(240,192,96,0.25)]"
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            >
              <span className="text-4xl md:text-5xl mb-3 block">{activeReveal.emoji}</span>
              <p className="font-serif text-xl sm:text-2xl md:text-3xl text-[var(--ivory)] font-light leading-relaxed mb-3">
                &ldquo;{activeReveal.content}&rdquo;
              </p>
              <span className="font-sans text-xs text-[var(--gold)] tracking-widest uppercase font-semibold">
                Momo #{activeReveal.index + 1} Unlocked ✨
              </span>
            </motion.div>
          ) : (
            <motion.div
              className="glass px-8 py-4 rounded-full text-center border border-[rgba(240,192,96,0.25)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
            >
              <span className="font-hand text-base md:text-xl text-[var(--gold-pale)]">
                {revealed.size === MOMO_REVEALS.length
                  ? '🎉 All momos unlocked! You get infinite momos forever 🥟💙'
                  : `Tap any momo above (${revealed.size}/${MOMO_REVEALS.length} unlocked)`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
