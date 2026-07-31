'use client'
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { FUTURE_DREAMS } from '@/lib/config'
import { sound } from '@/lib/sound'

const WARM_DREAM_COLORS = ['#f0c060', '#e8a0b8', '#c4a8e8', '#a8d4a8', '#f0b060', '#d4789a', '#f7e4b0', '#80c8e0']

export default function FutureDreamsSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.1)

  // Ambient floating background particles (GPU CSS keyframe accelerated)
  const [particles] = useState(() =>
    Array.from({ length: 12 }, (_, i) => ({
      w: Math.random() * 4 + 2,
      left: `${(Math.random() * 92 + 4).toFixed(2)}%`,
      top: `${(Math.random() * 90 + 5).toFixed(2)}%`,
      dur: (Math.random() * 3 + 3).toFixed(1),
      delay: (Math.random() * 3).toFixed(1),
      color: i % 2 === 0 ? '#f0c060' : '#e8a0b8',
    }))
  )

  return (
    <section
      ref={ref}
      className="relative w-full min-h-screen py-[clamp(120px,12vh,180px)] bg-[#06040e] overflow-hidden flex flex-col items-center justify-center"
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

      {/* Ambient floating dust particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {particles.map((p, i) => (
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

      {/* Subtle edge vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(6,4,14,0.85)_100%)] pointer-events-none" />

      {/* 2. Main Centered Container (max 1500px) */}
      <div className="relative z-10 w-full max-w-[1500px] mx-auto px-[clamp(48px,8vw,120px)] flex flex-col items-center justify-center">
        
        {/* Centered Heading Block */}
        <motion.div
          className="text-center mb-16 md:mb-24 w-full flex flex-col items-center justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-center gap-6 mb-4">
            <div className="h-[1px] w-20 md:w-36 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
              ✦ OUR SHARED ROADMAP ✦
            </span>
            <div className="h-[1px] w-20 md:w-36 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>

          <h2 className="font-serif text-[clamp(3rem,8vw,6.5rem)] font-light text-[var(--ivory)] mb-3 leading-tight text-center">
            Future <span className="gradient-text italic font-normal">Dreams</span> ✨
          </h2>

          <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.3rem,2.8vw,2.2rem)] text-center">
            everything we are going to build, explore, and share together 💙
          </p>
        </motion.div>

        {/* 3. Centered 4-Column Responsive Card Grid (Occupies 80-90% width) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[clamp(24px,3vw,40px)] w-full max-w-[1400px] mx-auto justify-center justify-items-center items-stretch">
          {FUTURE_DREAMS.map((dream, i) => {
            const color = WARM_DREAM_COLORS[i % WARM_DREAM_COLORS.length]

            return (
              <motion.div
                key={i}
                className="group cursor-pointer flex w-full"
                initial={{ opacity: 0, y: 40, scale: 0.9 }}
                animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
                transition={{ delay: i * 0.08, duration: 0.7, type: 'spring', stiffness: 180 }}
                whileHover={{ y: -10, scale: 1.04 }}
                onClick={() => sound.playPop()}
                data-cursor="true"
              >
                <div
                  className="rounded-[28px] p-7 md:p-9 text-center w-full min-h-[240px] md:min-h-[280px] flex flex-col items-center justify-between relative overflow-hidden transition-all duration-500 border backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
                  style={{
                    background: `linear-gradient(135deg, ${color}20 0%, rgba(12, 8, 24, 0.85) 100%)`,
                    borderColor: `${color}45`,
                    boxShadow: `0 20px 50px rgba(0,0,0,0.75), inset 0 0 20px ${color}15`,
                  }}
                >
                  {/* Glowing hover spotlight */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, ${color}35 0%, transparent 70%)`,
                    }}
                  />

                  {/* Animated bouncing icon */}
                  <motion.div
                    className="text-5xl md:text-6xl mb-4 block relative z-10"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}
                  >
                    {dream.icon}
                  </motion.div>

                  <div className="relative z-10 flex-1 flex flex-col justify-center">
                    <h3 className="font-serif text-xl sm:text-2xl text-[var(--ivory)] mb-2 font-light">
                      {dream.title}
                    </h3>
                    <p
                      className="font-sans text-xs sm:text-sm md:text-base leading-relaxed font-light opacity-95"
                      style={{ color: color }}
                    >
                      {dream.description}
                    </p>
                  </div>

                  {/* Top-right sparkle */}
                  <motion.div
                    className="absolute top-4 right-4 text-lg select-none"
                    animate={{ opacity: [0.3, 1, 0.3], rotate: [0, 180] }}
                    transition={{ duration: 4, repeat: Infinity, delay: i * 0.5 }}
                  >
                    ✨
                  </motion.div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* 4. Centered Quote Card at Bottom */}
        <motion.div
          className="text-center mt-20 md:mt-28 w-full flex justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.7 }}
        >
          <div className="glass-light max-w-3xl w-full mx-auto p-8 md:p-12 rounded-[32px] border border-[rgba(240,192,96,0.45)] shadow-[0_0_60px_rgba(240,192,96,0.3)] backdrop-blur-2xl relative overflow-hidden text-center">
            {/* Shimmer light effect overlay */}
            <motion.div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(240,192,96,0.3), transparent)',
              }}
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />

            <p className="font-serif text-2xl sm:text-3xl md:text-4xl text-[var(--ivory)] italic font-light leading-relaxed mb-3">
              &ldquo;Every dream is better when it&apos;s shared with you.&rdquo;
            </p>
            <p className="font-hand text-[var(--gold-pale)] text-2xl md:text-3xl">
              — can&apos;t wait for our forever 💙
            </p>
          </div>
        </motion.div>

      </div>
    </section>
  )
}
