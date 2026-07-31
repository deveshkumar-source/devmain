'use client'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { QUIZ } from '@/lib/config'
import { sound } from '@/lib/sound'

export default function LoveQuizSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.15)
  const [currentQ, setCurrentQ] = useState(0)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)

  // Floating background hearts & particles
  const [particles] = useState(() =>
    Array.from({ length: 32 }, (_, i) => ({
      w: Math.random() * 4 + 2,
      left: `${(Math.random() * 92 + 4).toFixed(2)}%`,
      top: `${(Math.random() * 90 + 5).toFixed(2)}%`,
      dur: Math.random() * 4 + 3,
      delay: Math.random() * 3,
      icon: ['💙', '✨', '💛', '🌸'][i % 4],
    }))
  )

  const handleAnswer = (optionIndex: number) => {
    if (selectedAnswer !== null) return
    setSelectedAnswer(optionIndex)
    const isCorrect = optionIndex === QUIZ[currentQ].correct

    if (isCorrect) {
      sound.playChime()
      setScore(s => s + 1)
    } else {
      sound.playPop()
    }

    // Auto-advance after 1.0 second (zero "Next" button click needed)
    setTimeout(() => {
      if (currentQ + 1 >= QUIZ.length) {
        sound.playUnlock()
        setFinished(true)
      } else {
        setCurrentQ(q => q + 1)
        setSelectedAnswer(null)
      }
    }, 1000)
  }

  const reset = () => {
    sound.playPop()
    setCurrentQ(0)
    setScore(0)
    setFinished(false)
    setSelectedAnswer(null)
  }

  const optionLabels = ['A', 'B', 'C', 'D']

  return (
    <section
      ref={ref}
      className="relative w-full min-h-screen pt-[clamp(140px,16vh,220px)] pb-[clamp(140px,16vh,220px)] px-[clamp(24px,5vw,80px)] bg-[#06040e] overflow-hidden flex flex-col items-center justify-start gap-10 md:gap-14"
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
            className="absolute text-sm select-none"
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

      {/* 2. Top Header Section */}
      <motion.div
        className="relative z-10 text-center max-w-4xl mx-auto w-full"
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-center justify-center gap-6 mb-3">
          <div className="h-[1px] w-16 md:w-32 bg-gradient-to-r from-transparent to-[var(--gold)]" />
          <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
            ✦ HOW WELL DO YOU KNOW HIM? ✦
          </span>
          <div className="h-[1px] w-16 md:w-32 bg-gradient-to-l from-transparent to-[var(--gold)]" />
        </div>

        <h2 className="font-serif text-[clamp(2.8rem,7vw,5.5rem)] font-light text-[var(--ivory)] mb-2 leading-tight">
          The Love <span className="gradient-text italic font-normal">Quiz</span> 💙
        </h2>

        <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.3rem,2.8vw,2.2rem)]">
          test how well you know his heart & mind ✨
        </p>
      </motion.div>

      {/* 3. Middle Main Quiz Container */}
      <div className="relative z-10 max-w-2xl w-full mx-auto flex items-center justify-center">
        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={`q-${currentQ}`}
              className="glass p-7 sm:p-10 md:p-12 rounded-[32px] border border-[rgba(240,192,96,0.38)] shadow-[0_25px_70px_rgba(0,0,0,0.85),0_0_50px_rgba(240,192,96,0.15)] backdrop-blur-2xl w-full"
              initial={{ opacity: 0, x: 30, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -30, scale: 0.95 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Question Header & Milestone Dots */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[rgba(240,192,96,0.2)]">
                <span className="font-sans text-xs md:text-sm text-[var(--gold-soft)] tracking-widest uppercase font-semibold">
                  Question {currentQ + 1} of {QUIZ.length}
                </span>

                {/* Dot Milestones */}
                <div className="flex items-center gap-2">
                  {QUIZ.map((_, i) => (
                    <div
                      key={i}
                      className="w-2.5 h-2.5 rounded-full transition-all duration-300"
                      style={{
                        background: i <= currentQ ? 'var(--gold)' : 'rgba(240,192,96,0.2)',
                        boxShadow: i === currentQ ? '0 0 10px rgba(240,192,96,0.9)' : 'none',
                        scale: i === currentQ ? 1.25 : 1,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Question Headline */}
              <h3 className="font-serif text-xl sm:text-2xl md:text-3xl text-[var(--ivory)] font-light leading-snug mb-8 text-center">
                {QUIZ[currentQ].question}
              </h3>

              {/* Option Cards */}
              <div className="flex flex-col gap-3.5 sm:gap-4">
                {QUIZ[currentQ].options.map((opt, i) => {
                  const isSelected = selectedAnswer === i
                  const isCorrect = i === QUIZ[currentQ].correct

                  let cardStyle = 'border-[rgba(240,192,96,0.25)] bg-[rgba(15,10,30,0.5)] text-[var(--ivory)] hover:border-[rgba(240,192,96,0.6)]'
                  if (selectedAnswer !== null) {
                    if (isCorrect) cardStyle = 'border-[rgba(240,192,96,0.9)] bg-[rgba(240,192,96,0.2)] shadow-[0_0_25px_rgba(240,192,96,0.4)] text-[var(--gold-pale)]'
                    else if (isSelected) cardStyle = 'border-rose-400/80 bg-rose-950/60 shadow-[0_0_25px_rgba(244,63,94,0.4)] text-rose-200'
                  }

                  return (
                    <motion.button
                      key={i}
                      className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all text-base sm:text-lg md:text-xl font-serif flex items-center justify-between gap-4 ${cardStyle}`}
                      onClick={() => handleAnswer(i)}
                      whileHover={selectedAnswer === null ? { scale: 1.02, y: -2 } : {}}
                      whileTap={selectedAnswer === null ? { scale: 0.98 } : {}}
                      data-cursor="true"
                    >
                      <div className="flex items-center gap-4">
                        <span className="w-8 h-8 md:w-9 md:h-9 rounded-xl glass border border-[rgba(240,192,96,0.3)] flex items-center justify-center font-sans text-xs md:text-sm text-[var(--gold)] font-bold flex-shrink-0">
                          {optionLabels[i]}
                        </span>
                        <span>{opt}</span>
                      </div>

                      {selectedAnswer !== null && isCorrect && (
                        <span className="text-xl text-[var(--gold)] font-bold">✓</span>
                      )}
                      {selectedAnswer !== null && isSelected && !isCorrect && (
                        <span className="text-xl text-rose-400 font-bold">✕</span>
                      )}
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>
          ) : (
            /* Celebration Screen */
            <motion.div
              key="results"
              className="glass p-8 sm:p-12 rounded-[32px] text-center border border-[rgba(240,192,96,0.45)] shadow-[0_25px_70px_rgba(240,192,96,0.3)] backdrop-blur-2xl w-full"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            >
              <div className="w-20 h-20 rounded-full bg-[rgba(240,192,96,0.15)] border border-[var(--gold)] flex items-center justify-center mx-auto mb-6 text-4xl shadow-[0_0_30px_rgba(240,192,96,0.3)]">
                💙
              </div>

              <h3 className="font-serif text-3xl md:text-4xl text-[var(--ivory)] font-light mb-2">
                You Know Him So Well!
              </h3>

              {/* Star Rating Display */}
              <div className="flex items-center justify-center gap-2 text-2xl md:text-3xl text-[var(--gold)] my-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={i < score ? 'opacity-100' : 'opacity-30'}>
                    ★
                  </span>
                ))}
              </div>

              <p className="font-serif text-5xl md:text-6xl text-[var(--ivory)] mb-4 gradient-text font-light">
                {score} / {QUIZ.length}
              </p>

              <p className="font-hand text-xl md:text-2xl text-[var(--gold-pale)] mb-8 max-w-md mx-auto leading-relaxed">
                &ldquo;You remembered the little things, and that&apos;s what love is about.&rdquo;
              </p>

              <button
                onClick={reset}
                className="btn-brush text-lg md:text-xl px-10 py-4 shadow-[0_0_30px_rgba(240,192,96,0.3)]"
                data-cursor="true"
              >
                Try Again 🔄
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Bottom Footer Note */}
      <motion.div
        className="relative z-10 text-center px-6 mt-4"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 0.85 } : {}}
      >
        <span className="font-sans text-xs text-[var(--ivory-dim)] tracking-widest uppercase">
          ✦ MADE WITH LOVE FOR MY RADHUU ✦
        </span>
      </motion.div>
    </section>
  )
}
