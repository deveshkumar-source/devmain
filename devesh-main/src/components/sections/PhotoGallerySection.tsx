'use client'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { PHOTOS } from '@/lib/config'
import { sound } from '@/lib/sound'

interface Photo {
  src: string; caption: string; date: string;
  rotation: number; x: number; y: number; z: number;
}

const PALETTE = [
  'bg-indigo-950', 'bg-slate-950', 'bg-purple-950', 'bg-stone-900',
]

function generatePhotos(): Photo[] {
  return PHOTOS.map((p, i) => ({
    ...p,
    rotation: Math.sin(i * 2.5) * 8,
    x: Math.cos(i * 1.8) * 30,
    y: Math.sin(i * 1.3) * 20,
    z: i,
  }))
}

const PHOTOS_DATA = generatePhotos()

export default function PhotoGallerySection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.2)
  const [selected, setSelected] = useState<number | null>(null)
  const [photos, setPhotos] = useState(PHOTOS_DATA)

  const bringToFront = (idx: number) => {
    sound.playPop()
    setPhotos(prev => prev.map((p, i) => ({
      ...p,
      z: i === idx ? Math.max(...prev.map(p => p.z)) + 1 : p.z,
    })))
  }

  return (
    <section ref={ref} className="section py-36 min-h-screen bg-[#04030a]">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
        >
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="section-label">your love for me</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>
          <h2 className="font-serif text-5xl md:text-7xl text-[var(--ivory)] font-light">
            A Wall of <span className="gradient-text italic">Memories</span>
          </h2>
          <p className="font-hand text-[var(--gold-pale)] text-2xl mt-4">
            click any photograph to inspect up close 💙
          </p>
        </motion.div>

        <div className="relative mx-auto" style={{ height: '800px' }}>
          {photos.map((photo, i) => (
            <motion.div
              key={i}
              className="absolute cursor-pointer"
              style={{
                left: `${6 + (i % 5) * 18.5}%`,
                top: `${6 + Math.floor(i / 5) * 46}%`,
                zIndex: photo.z,
              }}
              initial={{ opacity: 0, scale: 0, rotate: photo.rotation }}
              animate={inView ? {
                opacity: 1,
                scale: 1,
                rotate: photo.rotation,
                x: photo.x,
                y: photo.y,
              } : {}}
              transition={{
                delay: i * 0.08,
                duration: 0.7,
                type: 'spring',
                stiffness: 180,
                damping: 18,
              }}
              whileHover={{
                scale: 1.12,
                rotate: 0,
                zIndex: 150,
                transition: { duration: 0.3 },
              }}
              onClick={() => { setSelected(i); bringToFront(i) }}
              data-cursor="true"
            >
              <div
                className="bg-[#f5ede0] p-3 pb-10 rounded-xs relative transition-shadow duration-300 border border-[rgba(200,160,100,0.3)]"
                style={{
                  width: '180px',
                  boxShadow: '0 15px 40px rgba(0,0,0,0.7), 0 4px 12px rgba(0,0,0,0.4)',
                }}
              >
                <div
                  className={`${PALETTE[i % PALETTE.length]} w-full relative overflow-hidden rounded-xs`}
                  style={{ height: '150px' }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg, 
                        hsl(${270 + i * 15}, 45%, 18%) 0%, 
                        hsl(${280 + i * 12}, 35%, 10%) 100%)`,
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl opacity-60">
                      {['🌙', '🌹', '💙', '🎨', '🎻', '✨', '🌸', '💛', '🌟', '❤️'][i % 10]}
                    </span>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                </div>
                <p
                  className="absolute bottom-1 left-0 right-0 text-center font-hand text-[#4a3020] font-bold px-2 text-sm truncate"
                >
                  {photo.caption}
                </p>
              </div>
            </motion.div>
          ))}

          {[0, 2, 5, 7, 9].map(i => (
            <motion.div
              key={`tape-${i}`}
              className="absolute"
              style={{
                left: `${7 + (i % 5) * 18.5}%`,
                top: `${3 + Math.floor(i / 5) * 46}%`,
                width: '50px',
                height: '16px',
                background: 'rgba(240, 210, 160, 0.35)',
                borderRadius: '2px',
                transform: 'rotate(-6deg)',
                zIndex: 220,
                backdropFilter: 'blur(4px)',
              }}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: i * 0.1 + 0.5 }}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected !== null && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ background: 'rgba(4, 3, 10, 0.96)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              className="relative"
              initial={{ scale: 0.7, rotate: photos[selected]?.rotation }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.7 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              onClick={e => e.stopPropagation()}
            >
              <div
                className="bg-[#f5ede0] p-5 pb-20 rounded-xs relative border border-[rgba(200,160,100,0.4)]"
                style={{ width: '420px', boxShadow: '0 40px 100px rgba(0,0,0,0.9)' }}
              >
                <div
                  className={`${PALETTE[selected % PALETTE.length]} w-full relative overflow-hidden rounded-xs`}
                  style={{ height: '360px' }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg,
                        hsl(${270 + selected * 15}, 45%, 18%) 0%,
                        hsl(${280 + selected * 12}, 35%, 10%) 100%)`,
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-9xl opacity-50">
                      {['🌙', '🌹', '💙', '🎨', '🎻', '✨', '🌸', '💛', '🌟', '❤️'][selected % 10]}
                    </span>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PHOTOS_DATA[selected]?.src}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                </div>
                <p className="font-hand text-[#4a3020] text-center mt-5 text-2xl font-bold">
                  {PHOTOS_DATA[selected]?.caption}
                </p>
                <p className="font-serif text-center text-stone-600 text-sm mt-1">
                  {PHOTOS_DATA[selected]?.date}
                </p>
              </div>

              <button
                className="absolute -top-5 -right-5 w-12 h-12 rounded-full glass text-white flex items-center justify-center text-xl hover:scale-110 transition-transform"
                onClick={() => setSelected(null)}
                data-cursor="true"
              >
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
