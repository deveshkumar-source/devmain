'use client'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { REASONS } from '@/lib/config'
import { sound } from '@/lib/sound'

function ReasonCard({ reason, index, inView, onSelect }: {
  reason: string; index: number; inView: boolean; onSelect: () => void
}) {
  const [flipped, setFlipped] = useState(false)

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    sound.playFlip()
    setFlipped(f => !f)
  }

  return (
    <motion.div
      className="flip-card cursor-pointer group"
      style={{ height: 'clamp(130px, 16vw, 170px)' }}
      initial={{ opacity: 0, y: 24, scale: 0.9 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{
        delay: Math.min(index * 0.015, 0.8),
        duration: 0.5,
        type: 'spring',
        stiffness: 180,
        damping: 20,
      }}
      onClick={handleToggle}
      data-cursor="true"
      whileHover={{ y: -6, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      <div className={`flip-card-inner ${flipped ? 'flipped' : ''}`}>
        {/* Front — Monogram & Number */}
        <div
          className="flip-card-front flex flex-col items-center justify-center p-4 rounded-3xl transition-all duration-300 relative overflow-hidden"
          style={{
            background: 'linear-gradient(145deg, rgba(20, 12, 38, 0.95) 0%, rgba(8, 5, 20, 0.95) 100%)',
            border: '1px solid rgba(240, 192, 96, 0.22)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          {/* Subtle gold corner ornament */}
          <div className="absolute top-2.5 right-3 text-[10px] text-[var(--gold-soft)] opacity-40 font-sans tracking-widest">
            #{String(index + 1).padStart(2, '0')}
          </div>

          {/* Glow fill on hover */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(240,192,96,0.12)_0%,transparent_75%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

          {/* Number */}
          <span
            className="font-serif font-light gradient-text"
            style={{
              fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
              lineHeight: 1,
              position: 'relative',
              zIndex: 1,
            }}
          >
            {index + 1}
          </span>

          <span className="font-sans text-[11px] text-[var(--gold-pale)] mt-2 tracking-[0.2em] uppercase opacity-75 font-medium">
            Tap to reveal
          </span>
        </div>

        {/* Back — Reason Copy */}
        <div
          className="flip-card-back rounded-3xl flex flex-col items-center justify-center p-4 md:p-5 relative overflow-hidden text-center"
          style={{
            background: 'linear-gradient(135deg, rgba(45, 24, 70, 0.96) 0%, rgba(20, 10, 35, 0.96) 100%)',
            border: '1.5px solid rgba(240, 192, 96, 0.45)',
            boxShadow: '0 12px 35px rgba(0,0,0,0.5)',
          }}
        >
          <div className="absolute top-2 right-2 text-[10px] text-[var(--gold-soft)] opacity-50 font-serif">
            #{index + 1}
          </div>

          <p className="font-serif text-[clamp(0.85rem, 1.4vw, 1.05rem)] text-[var(--ivory)] leading-relaxed italic font-normal">
            &ldquo;{reason}&rdquo;
          </p>

          <button
            className="mt-3 font-sans text-[10px] text-[var(--gold)] uppercase tracking-wider hover:underline opacity-80"
            onClick={(e) => {
              e.stopPropagation()
              onSelect()
            }}
          >
            expand 🔍
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default function WhyILoveYouSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.05)
  const [selectedReason, setSelectedReason] = useState<number | null>(null)

  return (
    <section ref={ref} className="section py-24 md:py-32 min-h-screen bg-[#07040d] relative overflow-hidden">
      {/* Deep ambient radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(45, 20, 80, 0.5) 0%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full">
        {/* Section Header */}
        <motion.div
          className="text-center mb-10 md:mb-14"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-16 md:w-24 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="section-label">{REASONS.length} reasons why</span>
            <div className="h-px w-16 md:w-24 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>

          <h2 className="font-serif text-[clamp(2.8rem,8vw,6.5rem)] text-[var(--ivory)] font-light mb-3 leading-tight">
            Why I love <span className="gradient-text italic font-normal">you</span>
          </h2>

          <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.2rem,3vw,1.8rem)]">
            every card holds a memory, a feeling, a promise 💙
          </p>
        </motion.div>

        {/* Card Grid Starts Immediately Below Subtitle */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
          {REASONS.map((reason, i) => (
            <ReasonCard
              key={i}
              reason={reason}
              index={i}
              inView={inView}
              onSelect={() => setSelectedReason(i)}
            />
          ))}
        </div>

        {/* Detailed Modal view on click */}
        <AnimatePresence>
          {selectedReason !== null && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center px-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReason(null)}
            >
              <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
              <motion.div
                className="relative glass max-w-lg w-full p-8 md:p-12 rounded-3xl text-center border border-[rgba(240,192,96,0.4)] shadow-[0_0_70px_rgba(240,192,96,0.35)]"
                initial={{ scale: 0.85, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                onClick={e => e.stopPropagation()}
              >
                <div className="w-12 h-12 rounded-full bg-[rgba(240,192,96,0.15)] border border-[var(--gold)] flex items-center justify-center mx-auto mb-6">
                  <span className="font-serif text-lg text-[var(--gold-pale)] font-bold">
                    #{selectedReason + 1}
                  </span>
                </div>

                <p className="font-serif text-2xl md:text-3xl text-[var(--ivory)] leading-relaxed italic mb-8 font-light">
                  &ldquo;{REASONS[selectedReason]}&rdquo;
                </p>

                <p className="font-hand text-xl text-[var(--gold-pale)] mb-8">
                  Reason #{selectedReason + 1} of why you are my whole world 💙
                </p>

                <button
                  className="btn-brush text-sm px-6 py-2.5"
                  onClick={() => setSelectedReason(null)}
                >
                  Close ✕
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Note */}
        <motion.div
          className="text-center mt-14 md:mt-16"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8, duration: 0.8 }}
        >
          <p className="font-hand text-[clamp(1.4rem,3.5vw,2.4rem)] text-[var(--gold-pale)]">
            ...and a million more reasons I discover about you every single day 💙
          </p>
        </motion.div>
      </div>
    </section>
  )
}
