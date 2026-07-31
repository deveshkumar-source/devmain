'use client'
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { NAMES } from '@/lib/config'
import { sound } from '@/lib/sound'

export default function EndingSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.15)
  const [playedSound, setPlayedSound] = useState(false)

  // Floating background stars & particles
  const [particles] = useState(() =>
    Array.from({ length: 40 }, (_, i) => ({
      w: Math.random() * 3 + 1.5,
      left: `${(Math.random() * 92 + 4).toFixed(2)}%`,
      top: `${(Math.random() * 90 + 5).toFixed(2)}%`,
      dur: Math.random() * 4 + 3,
      delay: Math.random() * 3,
      color: i % 2 === 0 ? '#f0c060' : '#e8a0b8',
    }))
  )

  const handleReplay = () => {
    sound.playPop()
    window.dispatchEvent(new CustomEvent('lenis-scroll-to', { detail: { target: 0 } }))
  }

  if (inView && !playedSound) {
    sound.playUnlock()
    setPlayedSound(true)
  }

  return (
    <section
      ref={ref}
      className="relative w-full min-h-screen py-[clamp(100px,12vh,160px)] px-6 bg-[#04030a] overflow-hidden flex flex-col items-center justify-center"
    >
      {/* 1. Full Viewport Background Mesh & Ambient Glow */}
      <div
        className="absolute inset-0 opacity-80 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 50%, rgba(45, 18, 70, 0.85) 0%, transparent 80%),
            radial-gradient(ellipse 50% 40% at 20% 20%, rgba(240, 192, 96, 0.15) 0%, transparent 70%),
            radial-gradient(ellipse 50% 40% at 80% 80%, rgba(212, 120, 154, 0.15) 0%, transparent 70%)
          `,
        }}
      />

      {/* Floating stars */}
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
              boxShadow: `0 0 10px ${p.color}`,
            }}
            animate={{
              y: [0, -35, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* Subtle edge vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(4,3,10,0.9)_100%)] pointer-events-none" />

      {/* 2. Main Centered Composition */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center">
        
        {/* Top Badge: Happy Girlfriend's Day */}
        <motion.div
          className="mb-8 md:mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <div className="glass-light px-8 py-3.5 rounded-full border border-[rgba(240,192,96,0.45)] shadow-[0_0_35px_rgba(240,192,96,0.25)] flex items-center gap-3">
            <span className="text-xl">❤️</span>
            <span className="font-sans text-xs md:text-sm tracking-[0.3em] uppercase text-[var(--gold-pale)] font-medium">
              HAPPY GIRLFRIEND&apos;S DAY
            </span>
            <span className="text-xl">❤️</span>
          </div>
        </motion.div>

        {/* 3. Hero Centerpiece: Enormous Glowing Heart Framing the Quote (+50-70% Enlarged) */}
        <div className="relative flex items-center justify-center w-full max-w-[720px] aspect-[1.1/1] my-4">
          
          {/* Layered Bloom Light Spotlight Behind Heart */}
          <div
            className="absolute inset-0 rounded-full opacity-60 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 50% 45%, rgba(240, 192, 96, 0.22) 0%, rgba(212, 120, 154, 0.15) 50%, transparent 75%)',
              filter: 'blur(40px)',
            }}
          />

          {/* Glowing Self-Drawing & Rhythmic Heartbeat SVG Heart */}
          <motion.svg
            viewBox="0 0 500 460"
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{
              filter: `
                drop-shadow(0 0 15px rgba(240, 192, 96, 0.85))
                drop-shadow(0 0 35px rgba(212, 120, 154, 0.6))
                drop-shadow(0 0 65px rgba(240, 192, 96, 0.35))
              `,
            }}
            animate={{
              scale: [1, 1.035, 1, 1.02, 1],
            }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <defs>
              <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f0c060" />
                <stop offset="50%" stopColor="#e8a0b8" />
                <stop offset="100%" stopColor="#d4789a" />
              </linearGradient>
            </defs>

            {/* Background Soft Glow Path */}
            <path
              d="M 250 420 C 120 330 30 240 30 140 C 30 65 90 20 160 20 C 205 20 238 42 250 65 C 262 42 295 20 340 20 C 410 20 470 65 470 140 C 470 240 380 330 250 420 Z"
              fill="rgba(18, 10, 32, 0.45)"
              stroke="rgba(240, 192, 96, 0.25)"
              strokeWidth="2"
            />

            {/* Self-Drawing Glowing Heart Outline */}
            <motion.path
              d="M 250 420 C 120 330 30 240 30 140 C 30 65 90 20 160 20 C 205 20 238 42 250 65 C 262 42 295 20 340 20 C 410 20 470 65 470 140 C 470 240 380 330 250 420 Z"
              fill="none"
              stroke="url(#heartGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
              initial={{ strokeDasharray: 1800, strokeDashoffset: 1800 }}
              animate={inView ? { strokeDashoffset: 0 } : {}}
              transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Traveling Sparkle 1 */}
            <motion.circle
              r="4.5"
              fill="#ffffff"
              style={{ filter: 'drop-shadow(0 0 8px #f0c060)' }}
              animate={{
                cx: [250, 160, 30, 250, 470, 340, 250],
                cy: [420, 20, 140, 420, 140, 20, 420],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            />
          </motion.svg>

          {/* Centered Quote Framed Perfectly Inside the Heart */}
          <div className="relative z-10 px-8 py-6 text-center flex flex-col items-center justify-center max-w-[85%]">
            <motion.p
              className="font-hand text-[clamp(2rem,4vw,3.2rem)] text-[var(--gold-pale)] mb-2"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              {NAMES.initials}
            </motion.p>

            <motion.h2
              className="font-serif text-[clamp(2.4rem,6.5vw,5.2rem)] font-light text-[var(--ivory)] leading-tight mb-4"
              initial={{ opacity: 0, y: 25 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.9, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ textShadow: '0 0 40px rgba(240, 192, 96, 0.45)' }}
            >
              I&apos;d choose you in every lifetime
              <br />
              <span className="gradient-text italic font-normal">my love for you is soo much dat it doesn't fit in</span>
            </motion.h2>

            <motion.p
              className="font-hand text-[clamp(1.3rem,2.8vw,2.2rem)] text-[var(--gold-pale)]"
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 1.4 }}
            >
              Forever &amp; always, {NAMES.him} 💙
            </motion.p>
          </div>
        </div>

        {/* 4. Closing Dedicated Sign-Off & Replay Experience CTA */}
        <motion.div
          className="mt-12 md:mt-16 flex flex-col items-center gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.8, duration: 0.8 }}
        >
          <p className="font-serif text-sm md:text-base text-[var(--ivory-dim)] italic tracking-wide">
            — stood up late for nights.. to make this.. entirely with love, for {NAMES.her} ✨
          </p>

          <motion.button
            className="btn-brush text-base md:text-lg px-9 py-4 rounded-full shadow-[0_0_35px_rgba(240,192,96,0.3)] border border-[rgba(240,192,96,0.45)]"
            onClick={handleReplay}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            data-cursor="true"
          >
            Replay Our Story 🔄
          </motion.button>
        </motion.div>

      </div>
    </section>
  )
}
