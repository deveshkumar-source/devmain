'use client'
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { TIMELINE } from '@/lib/config'
import { sound } from '@/lib/sound'

const TYPE_COLORS = {
  milestone: { bg: 'rgba(180, 120, 30, 0.28)', border: 'rgba(240, 192, 96, 0.55)', dot: '#f0c060' },
  future: { bg: 'rgba(180, 80, 120, 0.25)', border: 'rgba(212, 120, 154, 0.50)', dot: '#e8a0b8' },
  dream: { bg: 'rgba(120, 80, 180, 0.25)', border: 'rgba(196, 168, 232, 0.45)', dot: '#c4a8e8' },
}

export default function TimelineSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.1)

  // Ambient floating background particles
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

      {/* Floating dust particles */}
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

      {/* Subtle edge vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(6,4,14,0.85)_100%)] pointer-events-none" />

      {/* 2. Main Centered Wrapper (Max 1500px) */}
      <div className="relative z-10 w-full max-w-[1500px] mx-auto px-[clamp(32px,6vw,96px)] flex flex-col items-center justify-center">
        
        {/* Centered Section Header */}
        <motion.div
          className="text-center mb-16 md:mb-24 w-full flex flex-col items-center justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-center gap-6 mb-4">
            <div className="h-[1px] w-20 md:w-36 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
              ✦ OUR CINEMATIC JOURNEY ✦
            </span>
            <div className="h-[1px] w-20 md:w-36 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>

          <h2 className="font-serif text-[clamp(3rem,8vw,6.5rem)] font-light text-[var(--ivory)] mb-3 leading-tight text-center">
            Our <span className="gradient-text italic font-normal">Timeline</span>
          </h2>

          <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.3rem,2.8vw,2.2rem)] text-center">
            Every milestone, every moment that made us, us 💙
          </p>
        </motion.div>

        {/* 3. Perfectly Centered Vertical Timeline Composition */}
        <div className="relative w-full max-w-[1300px] mx-auto flex flex-col items-center">
          
          {/* Flowing glowing line down the exact horizontal center */}
          <div
            className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded-full pointer-events-none hidden md:block"
            style={{
              background: 'linear-gradient(to bottom, var(--gold), var(--rose), var(--gold))',
              boxShadow: '0 0 25px rgba(240, 192, 96, 0.8), 0 0 45px rgba(240, 192, 96, 0.3)',
            }}
          />

          <div className="flex flex-col gap-12 md:gap-20 w-full items-center">
            {TIMELINE.map((item, i) => {
              const colors = TYPE_COLORS[item.type as keyof typeof TYPE_COLORS] || TYPE_COLORS.milestone
              const isLeft = i % 2 === 0

              return (
                <div key={i} className="relative w-full flex items-center justify-center">
                  
                  {/* Center Breathing Dot (Desktop) */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 hidden md:flex items-center justify-center pointer-events-none">
                    <motion.div
                      className="w-7 h-7 rounded-full border-2 border-white/90"
                      style={{
                        background: colors.dot,
                        boxShadow: `0 0 25px ${colors.dot}, 0 0 50px ${colors.dot}`,
                      }}
                      animate={{ scale: [1, 1.4, 1] }}
                      transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.3 }}
                    />
                  </div>

                  {/* 2-Column Symmetrical Desktop Layout & Centered Mobile Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-24 w-full items-center">
                    
                    {/* Left Column (Card if isLeft, empty spacer if !isLeft) */}
                    <div className="w-full flex justify-center md:justify-end">
                      {isLeft ? (
                        <motion.div
                          className="w-full max-w-lg md:max-w-xl rounded-[28px] p-7 md:p-9 cursor-pointer transition-all duration-500 relative overflow-hidden"
                          style={{
                            background: colors.bg,
                            border: `1px solid ${colors.border}`,
                            boxShadow: '0 15px 40px rgba(0,0,0,0.6)',
                          }}
                          initial={{ opacity: 0, x: -60, y: 20 }}
                          animate={inView ? { opacity: 1, x: 0, y: 0 } : {}}
                          transition={{ delay: i * 0.1, duration: 0.8, type: 'spring', stiffness: 150 }}
                          whileHover={{
                            scale: 1.04,
                            y: -6,
                            rotate: -1.5,
                            boxShadow: `0 0 40px ${colors.dot}66`,
                          }}
                          onClick={() => sound.playPop()}
                          data-cursor="true"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <span
                              className="font-sans text-xs md:text-sm px-4 py-1.5 rounded-full font-medium tracking-wide"
                              style={{
                                background: `${colors.dot}25`,
                                border: `1px solid ${colors.border}`,
                                color: colors.dot,
                              }}
                            >
                              {item.date}
                            </span>
                            {item.type === 'dream' && <span className="text-base">✨</span>}
                            {item.type === 'future' && <span className="text-base">🔮</span>}
                          </div>

                          <h3 className="font-serif text-2xl md:text-3xl text-[var(--ivory)] mb-2 font-light">
                            {item.title}
                          </h3>

                          <p className="font-sans text-base md:text-lg text-[var(--ivory-dim)] leading-relaxed font-light">
                            {item.description}
                          </p>
                        </motion.div>
                      ) : (
                        <div className="hidden md:block w-full" />
                      )}
                    </div>

                    {/* Right Column (Card if !isLeft, empty spacer if isLeft) */}
                    <div className="w-full flex justify-center md:justify-start">
                      {!isLeft ? (
                        <motion.div
                          className="w-full max-w-lg md:max-w-xl rounded-[28px] p-7 md:p-9 cursor-pointer transition-all duration-500 relative overflow-hidden"
                          style={{
                            background: colors.bg,
                            border: `1px solid ${colors.border}`,
                            boxShadow: '0 15px 40px rgba(0,0,0,0.6)',
                          }}
                          initial={{ opacity: 0, x: 60, y: 20 }}
                          animate={inView ? { opacity: 1, x: 0, y: 0 } : {}}
                          transition={{ delay: i * 0.1, duration: 0.8, type: 'spring', stiffness: 150 }}
                          whileHover={{
                            scale: 1.04,
                            y: -6,
                            rotate: 1.5,
                            boxShadow: `0 0 40px ${colors.dot}66`,
                          }}
                          onClick={() => sound.playPop()}
                          data-cursor="true"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <span
                              className="font-sans text-xs md:text-sm px-4 py-1.5 rounded-full font-medium tracking-wide"
                              style={{
                                background: `${colors.dot}25`,
                                border: `1px solid ${colors.border}`,
                                color: colors.dot,
                              }}
                            >
                              {item.date}
                            </span>
                            {item.type === 'dream' && <span className="text-base">✨</span>}
                            {item.type === 'future' && <span className="text-base">🔮</span>}
                          </div>

                          <h3 className="font-serif text-2xl md:text-3xl text-[var(--ivory)] mb-2 font-light">
                            {item.title}
                          </h3>

                          <p className="font-sans text-base md:text-lg text-[var(--ivory-dim)] leading-relaxed font-light">
                            {item.description}
                          </p>
                        </motion.div>
                      ) : (
                        <div className="hidden md:block w-full" />
                      )}
                    </div>

                  </div>
                </div>
              )
            })}
          </div>

          {/* Bottom Milestone Ribbon */}
          <motion.div
            className="flex justify-center mt-20"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: TIMELINE.length * 0.1 + 0.3, type: 'spring', stiffness: 180 }}
          >
            <div className="glass-light px-12 py-6 rounded-full flex items-center gap-4 border border-[rgba(240,192,96,0.45)] shadow-[0_0_40px_rgba(240,192,96,0.3)]">
              <motion.span
                className="text-4xl md:text-5xl"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                ❤️
              </motion.span>
              <span className="font-hand text-[var(--gold-pale)] text-3xl md:text-4xl">
                To be continued...
              </span>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  )
}
