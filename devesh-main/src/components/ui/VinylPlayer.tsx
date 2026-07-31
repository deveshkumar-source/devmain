'use client'
import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import { SONGS } from '@/lib/config'
import { sound } from '@/lib/sound'

const VINYL_COLORS = [
  ['#f0c060', '#3a1a0a'],
  ['#e8a0b8', '#2a0a1a'],
  ['#c4a8e8', '#1a0a2a'],
  ['#80c8a8', '#0a2a1a'],
]

function Tonearm({ isPlaying }: { isPlaying: boolean }) {
  return (
    <motion.div
      className="absolute top-2 right-4 z-20 pointer-events-none origin-top-right"
      style={{ width: '40px', height: '70px' }}
      animate={{ rotate: isPlaying ? 22 : 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="w-4 h-4 rounded-full bg-amber-200 border border-amber-400 shadow-md ml-auto" />
      <div className="w-1 h-14 bg-gradient-to-b from-amber-100 via-amber-200 to-amber-400 ml-auto mr-1 -mt-1 rounded-full shadow-sm" />
      <div className="w-3 h-4 bg-slate-900 border border-amber-400/80 rounded-xs ml-auto mr-[1px] shadow-lg" />
    </motion.div>
  )
}

function VinylRecord({ index, isPlaying, isSelected, onClick }: {
  index: number; isPlaying: boolean; isSelected: boolean; onClick: () => void
}) {
  const colors = VINYL_COLORS[index % VINYL_COLORS.length]

  return (
    <motion.div
      className="relative cursor-pointer select-none group flex-shrink-0"
      style={{ width: '110px', height: '110px' }}
      whileHover={{ y: -8, scale: 1.05 }}
      onClick={() => {
        sound.playPop()
        onClick()
      }}
      data-cursor="true"
    >
      {isSelected && <Tonearm isPlaying={isPlaying} />}

      <motion.div
        className="w-full h-full rounded-full relative overflow-hidden"
        animate={{ rotate: isPlaying && isSelected ? 360 : 0 }}
        transition={{ duration: 2.8, repeat: isPlaying && isSelected ? Infinity : 0, ease: 'linear' }}
        style={{
          background: `conic-gradient(from 0deg, ${colors[0]}33, ${colors[1]}, ${colors[0]}33, ${colors[1]}, ${colors[0]}33)`,
          boxShadow: isSelected ? `0 0 30px ${colors[0]}90, 0 10px 35px rgba(0,0,0,0.6)` : '0 10px 25px rgba(0,0,0,0.5)',
          border: isSelected ? `2.5px solid ${colors[0]}` : '2px solid rgba(120,120,170,0.3)',
        }}
      >
        {[30, 42, 54].map(r => (
          <div
            key={r}
            className="absolute rounded-full border border-white/10"
            style={{
              width: `${r * 2}px`,
              height: `${r * 2}px`,
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}

        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center border border-white/30"
          style={{ background: `radial-gradient(circle, ${colors[0]}, ${colors[1]})` }}
        >
          <span className="text-white font-hand text-sm font-bold">{index + 1}</span>
        </div>

        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-slate-950 border border-slate-700"
        />
      </motion.div>

      <div className="text-center mt-2">
        <p className="font-serif text-xs text-[var(--ivory)] truncate max-w-[110px] font-semibold">{SONGS[index]?.title}</p>
        <p className="font-sans text-[11px] text-[var(--gold-soft)] truncate">{SONGS[index]?.artist}</p>
      </div>

      {isSelected && isPlaying && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[var(--gold)] flex items-center justify-center shadow-lg">
          <motion.div
            className="w-2.5 h-2.5 rounded-full bg-slate-950"
            animate={{ scale: [1, 0.5, 1] }}
            transition={{ duration: 0.6, repeat: Infinity }}
          />
        </div>
      )}
    </motion.div>
  )
}

function WaveformViz({ isPlaying }: { isPlaying: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const setSize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    setSize()

    // ResizeObserver keeps the canvas correctly sized if the panel reflows
    const ro = new ResizeObserver(setSize)
    ro.observe(canvas)

    const bars = 36

    function render() {
      const W = canvas.width
      const H = canvas.height
      ctx.clearRect(0, 0, W, H)
      const t = Date.now() * 0.003
      for (let i = 0; i < bars; i++) {
        const x = (i / bars) * W + (W / bars) * 0.1
        const barW = (W / bars) * 0.65
        const h = isPlaying
          ? (0.2 + Math.abs(Math.sin(t + i * 0.4) * Math.sin(t * 1.4 + i * 0.25)) * 0.8) * H
          : H * 0.08
        const y = H / 2 - h / 2

        const grad = ctx.createLinearGradient(x, y, x, y + h)
        grad.addColorStop(0, 'rgba(240, 192, 96, 0.95)')
        grad.addColorStop(1, 'rgba(212, 120, 154, 0.45)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.roundRect(x, y, barW, h, 2)
        ctx.fill()
      }
      animRef.current = requestAnimationFrame(render)
    }

    render()
    return () => {
      cancelAnimationFrame(animRef.current)
      ro.disconnect()
    }
  }, [isPlaying])

  return <canvas ref={canvasRef} className="w-full" style={{ height: '52px' }} />
}

export default function VinylShelfSection() {
  const {
    isPlaying, currentIndex, progress, volume,
    isShuffle, play, toggle, playNext, playPrev,
    setVolume, seek, toggleShuffle,
  } = useAudioPlayer()

  const [showPlayer, setShowPlayer] = useState(false)

  return (
    <>
      {/* Floating trigger button — respects safe-area-inset-bottom */}
      <motion.button
        className="fixed bottom-6 right-6 z-50 glass w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center text-2xl md:text-3xl shadow-[0_0_30px_rgba(240,192,96,0.4)] border border-[rgba(240,192,96,0.5)]"
        style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)', minWidth: '44px', minHeight: '44px' }}
        onClick={() => {
          sound.playPop()
          setShowPlayer(s => !s)
        }}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.94 }}
        data-cursor="true"
        aria-label={isPlaying ? 'Music playing — click to open player' : 'Open music player'}
      >
        {isPlaying ? '🎵' : '🎶'}
      </motion.button>

      <AnimatePresence>
        {showPlayer && (
          <motion.div
            className="fixed z-50 glass rounded-3xl p-5 md:p-6 shadow-[0_20px_70px_rgba(0,0,15,0.9)] border border-[rgba(240,192,96,0.25)]"
            style={{
              // Responsive: max 95vw on mobile, 360px on desktop
              width: 'min(360px, calc(100vw - 48px))',
              bottom: 'calc(env(safe-area-inset-bottom, 0px) + 96px)',
              right: '24px',
            }}
            initial={{ opacity: 0, y: 30, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.88 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="flex justify-between items-center mb-4">
              <span className="font-hand text-[var(--gold-soft)] text-base md:text-lg">luxury vinyl player</span>
              <button
                className="text-xs text-[var(--ivory-dim)] hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
                onClick={() => setShowPlayer(false)}
                aria-label="Close player"
              >
                ✕
              </button>
            </div>

            {/* Vinyl shelf — scrollable on mobile */}
            <div className="flex gap-3 justify-start md:justify-center mb-5 pb-4 border-b border-purple-950/60 overflow-x-auto scrollbar-none">
              {SONGS.map((_, i) => (
                <VinylRecord
                  key={i}
                  index={i}
                  isPlaying={isPlaying}
                  isSelected={currentIndex === i}
                  onClick={() => play(i)}
                />
              ))}
            </div>

            <div className="mb-4">
              <p className="font-sans text-xs text-[var(--gold)] tracking-widest uppercase mb-1">Now Playing</p>
              <p className="font-serif text-lg md:text-xl text-[var(--ivory)] font-light truncate">{SONGS[currentIndex]?.title}</p>
              <p className="font-sans text-sm text-[var(--ivory-dim)]">{SONGS[currentIndex]?.artist}</p>
            </div>

            <div className="mb-4">
              <WaveformViz isPlaying={isPlaying} />
            </div>

            {/* Seek bar */}
            <div
              className="h-1.5 bg-black/60 rounded-full mb-4 cursor-pointer relative overflow-hidden border border-[rgba(240,192,96,0.2)]"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                seek((e.clientX - rect.left) / rect.width)
              }}
              style={{ minHeight: '12px' }}
              aria-label="Seek track"
            >
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, var(--gold-soft), var(--rose))',
                  width: `${progress * 100}%`,
                }}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mb-4">
              <button
                className={`text-xl min-w-[44px] min-h-[44px] flex items-center justify-center transition-opacity ${isShuffle ? 'opacity-100' : 'opacity-40'}`}
                onClick={() => { sound.playPop(); toggleShuffle() }}
                data-cursor="true"
                aria-label="Toggle shuffle"
              >
                🔀
              </button>
              <button
                className="text-2xl opacity-75 hover:opacity-100 transition-opacity text-[var(--ivory)] min-w-[44px] min-h-[44px] flex items-center justify-center"
                onClick={() => { sound.playPop(); playPrev() }}
                data-cursor="true"
                aria-label="Previous track"
              >
                ⏮
              </button>
              <motion.button
                className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center text-xl md:text-2xl"
                style={{
                  background: 'linear-gradient(135deg, var(--gold-soft), var(--rose))',
                  boxShadow: '0 0 25px rgba(240, 192, 96, 0.4)',
                }}
                onClick={() => { sound.playPop(); toggle() }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.94 }}
                data-cursor="true"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? '⏸' : '▶'}
              </motion.button>
              <button
                className="text-2xl opacity-75 hover:opacity-100 transition-opacity text-[var(--ivory)] min-w-[44px] min-h-[44px] flex items-center justify-center"
                onClick={() => { sound.playPop(); playNext() }}
                data-cursor="true"
                aria-label="Next track"
              >
                ⏭
              </button>
              <span className="text-xl opacity-40 min-w-[44px] flex items-center justify-center">🔁</span>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-3">
              <span className="text-sm opacity-60">🔈</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={e => setVolume(parseFloat(e.target.value))}
                className="flex-1 h-1.5 rounded-full"
                style={{ accentColor: '#f0c060' }}
                aria-label="Volume"
              />
              <span className="text-sm opacity-60">🔊</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
