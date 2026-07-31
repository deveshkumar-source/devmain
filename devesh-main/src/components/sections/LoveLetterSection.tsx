'use client'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { LOVE_LETTER, NAMES } from '@/lib/config'
import { sound } from '@/lib/sound'

export default function LoveLetterSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.2)
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'open' | 'reading'>('sealed')

  const handleSealClick = () => {
    if (phase !== 'sealed') return
    sound.playPaperRustle()
    setTimeout(() => sound.playChime(), 200)
    setPhase('opening')
    setTimeout(() => setPhase('open'), 900)
    setTimeout(() => setPhase('reading'), 1700)
  }

  const handleDownload = () => {
    sound.playPop()
    const content = `For ${NAMES.her}\n\n${LOVE_LETTER}\n\nWith all my love,\n${NAMES.him}`
    const blob = new Blob([content], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `Letter-for-${NAMES.her}.txt`
    a.click()
  }

  const paragraphs = LOVE_LETTER.split('\n\n').filter(p => p.trim())

  return (
    <section
      ref={ref}
      className="section py-36 min-h-screen relative"
      style={{
        background: 'radial-gradient(ellipse at 30% 60%, #1a0a10 0%, #08040f 60%, #04030a 100%)',
      }}
    >
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
          className="mb-16"
        >
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="section-label">a handwritten keepsake</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>
          <h2 className="font-serif text-5xl md:text-7xl text-[var(--ivory)] font-light">
            Words from the <span className="gradient-text italic">heart</span>
          </h2>
          {phase === 'sealed' && (
            <p className="font-hand text-[var(--gold-pale)] text-2xl mt-4">Touch the wax seal to unseal 💌</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="relative mx-auto"
          style={{ maxWidth: '640px' }}
        >
          <AnimatePresence mode="wait">
            {phase === 'sealed' && (
              <motion.div
                key="envelope-sealed"
                exit={{ opacity: 0, y: -30, scale: 0.95 }}
                className="relative cursor-pointer group"
                onClick={handleSealClick}
                data-cursor="true"
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <div
                  className="relative glass mx-auto rounded-xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.8)] border border-[rgba(240,192,96,0.3)]"
                  style={{
                    width: '100%',
                    paddingBottom: '62%',
                    background: 'linear-gradient(135deg, rgba(25, 10, 20, 0.95) 0%, rgba(15, 5, 15, 0.9) 100%)',
                  }}
                >
                  <div className="absolute top-0 left-0 right-0 overflow-hidden" style={{ height: '52%' }}>
                    <div
                      style={{
                        width: 0,
                        height: 0,
                        borderLeft: '320px solid transparent',
                        borderRight: '320px solid transparent',
                        borderTop: '160px solid rgba(35, 12, 22, 0.9)',
                        position: 'absolute',
                        top: 0,
                        left: '50%',
                        transform: 'translateX(-50%)',
                      }}
                    />
                  </div>

                  {/* Romantic Red Wax Seal */}
                  <motion.div
                    className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center font-serif text-2xl text-white font-bold tracking-wider"
                      style={{
                        background: 'radial-gradient(circle at 35% 35%, #c84040 0%, #8a1a1a 70%, #400a0a 100%)',
                        boxShadow: '0 0 30px rgba(200, 64, 64, 0.8), inset 0 2px 4px rgba(255,220,180,0.3)',
                        border: '3px solid rgba(255, 200, 150, 0.5)',
                      }}
                    >
                      {NAMES.initials}
                    </div>
                  </motion.div>

                  <div className="absolute bottom-4 left-6 font-hand text-[var(--rose-soft)] text-xl font-bold">
                    To: {NAMES.her} 💙
                  </div>
                </div>

                <p className="font-hand text-[var(--gold-pale)] text-2xl mt-6 animate-pulse">
                  ✨ Click the red wax seal to open
                </p>
              </motion.div>
            )}

            {(phase === 'opening' || phase === 'open') && (
              <motion.div
                key="opening"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1.05 }}
                className="text-7xl text-center py-20"
              >
                <motion.span
                  animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: 2 }}
                >
                  💌
                </motion.span>
              </motion.div>
            )}

            {phase === 'reading' && (
              <motion.div
                key="letter"
                initial={{ opacity: 0, y: 50, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              >
                <div
                  className="relative text-left p-10 md:p-16 rounded-3xl"
                  style={{
                    background: 'linear-gradient(135deg, rgba(20, 14, 32, 0.92) 0%, rgba(12, 8, 22, 0.94) 100%)',
                    border: '1.5px solid rgba(240, 192, 96, 0.25)',
                    boxShadow: '0 20px 60px rgba(0, 0, 15, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                  }}
                >
                  {['top-3 left-3', 'top-3 right-3', 'bottom-3 left-3', 'bottom-3 right-3'].map((pos, idx) => (
                    <div key={idx} className={`absolute ${pos} w-5 h-5`} style={{ borderColor: 'rgba(240, 192, 96, 0.4)', borderWidth: '2px 0 0 2px' }} />
                  ))}

                  <div className="relative z-10">
                    <p className="font-hand text-[var(--gold-soft)] text-right mb-8 text-2xl">
                      {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>

                    <p className="font-serif text-3xl text-[var(--ivory)] mb-6 font-light italic">
                      My Dearest {NAMES.her},
                    </p>

                    {paragraphs.map((para, i) => (
                      <motion.p
                        key={i}
                        className="font-serif text-xl text-[var(--ivory)] leading-relaxed mb-6 relative z-10 font-light"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.3, duration: 0.7 }}
                      >
                        {para}
                      </motion.p>
                    ))}

                    <motion.div
                      className="mt-10 text-right"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: paragraphs.length * 0.3 + 0.6 }}
                    >
                      <p className="font-serif text-lg text-[var(--ivory-dim)] italic mb-1">Forever yours,</p>
                      <p className="font-hand text-4xl text-[var(--gold-pale)]">{NAMES.him} ❤️</p>
                    </motion.div>
                  </div>
                </div>

                <motion.div
                  className="mt-10 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.2 }}
                >
                  <button
                    onClick={handleDownload}
                    className="btn-brush px-10 py-4 text-xl"
                    data-cursor="true"
                  >
                    Download Letter 💌
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
