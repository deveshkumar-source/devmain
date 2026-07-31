'use client'
import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { sound } from '@/lib/sound'

const VIOLIN_STRINGS = [
  { x: 0.40, note: 'G3', freq: 196.00, label: 'G String (Warm)' },
  { x: 0.46, note: 'D4', freq: 293.66, label: 'D String (Rich)' },
  { x: 0.53, note: 'A4', freq: 440.00, label: 'A String (Bright)' },
  { x: 0.59, note: 'E5', freq: 659.25, label: 'E String (Sweet)' },
]

export default function ViolinSection() {
  const ref = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.2)
  const timeRef = useRef(0)
  const animRef = useRef<number>(0)
  const lastPluckTime = useRef<number[]>([0, 0, 0, 0])

  const [notes, setNotes] = useState<{ id: number; x: number; y: number; note: string; opacity: number }[]>([])
  const [activeString, setActiveString] = useState<string | null>(null)
  const [speakingMessage, setSpeakingMessage] = useState<string | null>(null)
  const noteIdRef = useRef(0)

  const handleSayILoveYou = () => {
    sound.playILoveYouVoice()
    setSpeakingMessage("I love you, my violinist 🎻💙")
    setTimeout(() => setSpeakingMessage(null), 4000)

    const newNotes = [
      { id: noteIdRef.current++, x: 150, y: 250, note: '❤️', opacity: 1 },
      { id: noteIdRef.current++, x: 200, y: 230, note: '♫', opacity: 1 },
      { id: noteIdRef.current++, x: 250, y: 250, note: '✨', opacity: 1 },
    ]
    setNotes(prev => [...prev.slice(-15), ...newNotes])
  }

  const triggerStringPluck = (index: number) => {
    const str = VIOLIN_STRINGS[index]
    if (!str) return
    const now = Date.now()
    if (now - lastPluckTime.current[index] > 120) {
      lastPluckTime.current[index] = now
      sound.playViolinNote(str.freq)
      setActiveString(str.note)
      setTimeout(() => setActiveString(null), 1200)

      setNotes(prev => [...prev.slice(-15), {
        id: noteIdRef.current++,
        x: 140 + index * 40,
        y: 260,
        note: ['♩', '♪', '♫', '♬'][index % 4],
        opacity: 1,
      }])
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width = canvas.offsetWidth * Math.min(window.devicePixelRatio, 2)
      canvas.height = canvas.offsetHeight * Math.min(window.devicePixelRatio, 2)
      ctx.scale(Math.min(window.devicePixelRatio, 2), Math.min(window.devicePixelRatio, 2))
    }
    resize()
    window.addEventListener('resize', resize)

    const mouseLocal = { x: canvas.offsetWidth / 2, y: canvas.offsetHeight / 2 }

    function drawViolin(ctx: CanvasRenderingContext2D, W: number, H: number) {
      const cx = W / 2
      const cy = H / 2

      // Deeper purple body gradient
      const bodyGrad = ctx.createLinearGradient(cx - 80, cy - 120, cx + 80, cy + 120)
      bodyGrad.addColorStop(0, 'rgba(30, 15, 50, 0.85)')
      bodyGrad.addColorStop(0.5, 'rgba(10, 5, 30, 0.95)')
      bodyGrad.addColorStop(1, 'rgba(25, 10, 45, 0.85)')

      ctx.save()
      ctx.fillStyle = bodyGrad
      ctx.strokeStyle = 'rgba(200, 160, 80, 0.6)'
      ctx.lineWidth = 2.5

      ctx.beginPath()
      ctx.arc(cx, cy - 80, 58, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(cx, cy + 65, 76, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      ctx.beginPath()
      ctx.rect(cx - 40, cy - 35, 80, 105)
      ctx.fill()

      ctx.beginPath()
      ctx.arc(cx - 40, cy + 15, 26, Math.PI / 2, (3 * Math.PI) / 2)
      ctx.fillStyle = 'rgba(4, 3, 10, 0.95)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(cx + 40, cy + 15, 26, -Math.PI / 2, Math.PI / 2)
      ctx.fill()

      ctx.fillStyle = 'rgba(4, 3, 10, 0.9)'
      for (const side of [-1, 1]) {
        ctx.save()
        ctx.translate(cx + side * 30, cy)
        ctx.beginPath()
        ctx.ellipse(0, -15, 3.5, 12, side * 0.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.ellipse(0, 15, 3.5, 12, side * 0.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // Golden Bridge
      ctx.strokeStyle = 'rgba(220, 190, 120, 0.8)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx - 32, cy + 12)
      ctx.lineTo(cx + 32, cy + 12)
      ctx.stroke()

      ctx.fillStyle = 'rgba(20, 10, 35, 0.95)'
      ctx.strokeStyle = 'rgba(200, 160, 80, 0.5)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.rect(cx - 18, cy - 210, 36, 150)
      ctx.fill()
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(cx, cy - 220, 20, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(30, 15, 50, 0.95)'
      ctx.strokeStyle = 'rgba(200, 160, 80, 0.6)'
      ctx.fill()
      ctx.stroke()

      // Warm Amber Glow overlay
      const glowGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 160)
      glowGrad.addColorStop(0, 'rgba(200, 140, 60, 0.12)')
      glowGrad.addColorStop(1, 'transparent')
      ctx.fillStyle = glowGrad
      ctx.beginPath()
      ctx.arc(cx, cy, 160, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    }

    function drawStrings(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, mouseX: number) {
      const cy = H / 2

      VIOLIN_STRINGS.forEach((str, i) => {
        const sx = str.x * W
        const topY = cy - 210
        const bottomY = cy + 140

        const dist = Math.abs(mouseX - sx)
        if (dist < 14) {
          triggerStringPluck(i)
        }

        const vibration = Math.max(0, 1 - dist / 70)
        const amplitude = vibration * 14

        ctx.save()
        // Golden strings
        ctx.strokeStyle = `rgba(240, 220, 160, ${0.7 + vibration * 0.3})`
        ctx.lineWidth = 1 + vibration * 0.8
        ctx.shadowColor = 'rgba(240, 192, 96, 0.9)'
        ctx.shadowBlur = vibration * 20

        ctx.beginPath()
        ctx.moveTo(sx, topY)

        const points = 35
        for (let j = 0; j <= points; j++) {
          const y = topY + (j / points) * (bottomY - topY)
          const wave = Math.sin((j / points) * Math.PI)
          const vibr = Math.sin(t * str.freq * 0.08 + j * 0.6) * amplitude * wave
          ctx.lineTo(sx + vibr, y)
        }

        ctx.stroke()
        ctx.restore()
      })
    }

    function render() {
      const W = canvas.offsetWidth
      const H = canvas.offsetHeight
      ctx.clearRect(0, 0, W, H)

      timeRef.current += 0.016
      const t = timeRef.current

      drawViolin(ctx, W, H)
      drawStrings(ctx, W, H, t, mouseLocal.x)

      animRef.current = requestAnimationFrame(render)
    }

    const updateMouse = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseLocal.x = e.clientX - rect.left
      mouseLocal.y = e.clientY - rect.top
    }
    canvas.addEventListener('mousemove', updateMouse)

    render()

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('mousemove', updateMouse)
    }
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setNotes(prev => prev
        .map(n => ({ ...n, opacity: n.opacity - 0.03, y: n.y - 1.8 }))
        .filter(n => n.opacity > 0)
      )
    }, 40)
    return () => clearInterval(interval)
  }, [])

  return (
    <section ref={ref} className="section py-24 md:py-32 min-h-screen bg-[#08040d] relative">
      {/* Soft amber/rose ambient glow matching surrounding sections */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 70% 50% at 50% 40%, rgba(45, 18, 70, 0.5) 0%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
        >
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="section-label">for the violinist</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>
          <h2 className="font-serif text-5xl md:text-7xl text-[var(--ivory)] font-light mb-3">
            Your Magical <span className="gradient-text italic">Violin</span> 🎻
          </h2>
          <p className="font-hand text-[var(--gold-pale)] text-2xl">
            Hover over golden strings to pluck real notes, or tap below!
          </p>
        </motion.div>

        <motion.div
          className="flex justify-center gap-3 mb-8 flex-wrap"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3 }}
        >
          {VIOLIN_STRINGS.map((str, idx) => (
            <motion.button
              key={str.note}
              className={`glass px-6 py-3.5 rounded-2xl flex items-center gap-3 border transition-all ${
                activeString === str.note
                  ? 'border-[rgba(240,192,96,0.8)] bg-[rgba(60,30,10,0.5)] shadow-[0_0_25px_rgba(240,192,96,0.5)]'
                  : 'border-[rgba(240,192,96,0.2)]'
              }`}
              onClick={() => triggerStringPluck(idx)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              data-cursor="true"
            >
              <span className="font-serif text-xl text-[var(--gold-pale)] font-semibold">{str.note}</span>
              <span className="font-sans text-xs text-[var(--ivory-dim)]">({str.label})</span>
            </motion.button>
          ))}
        </motion.div>

        <motion.div
          className="relative mx-auto"
          style={{ maxWidth: '420px', height: '540px' }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1, delay: 0.4, type: 'spring' }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-pointer"
          />

          <AnimatePresence>
            {speakingMessage && (
              <motion.div
                className="absolute top-12 left-1/2 -translate-x-1/2 glass-light px-6 py-3 rounded-2xl z-20 text-center border border-[rgba(240,192,96,0.3)]"
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.9 }}
              >
                <p className="font-hand text-2xl text-[var(--gold-pale)]">{speakingMessage}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {notes.map(note => (
            <div
              key={note.id}
              className="absolute pointer-events-none font-serif text-2xl text-[var(--gold)] select-none"
              style={{
                left: note.x,
                top: note.y,
                opacity: note.opacity,
                transform: 'translate(-50%, -50%)',
                textShadow: '0 0 14px rgba(240, 192, 96, 0.9)',
              }}
            >
              {note.note}
            </div>
          ))}
        </motion.div>

        <motion.div
          className="text-center mt-8"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.7 }}
        >
          <motion.button
            onClick={handleSayILoveYou}
            className="btn-brush text-lg inline-flex items-center gap-3 px-9 py-4"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            data-cursor="true"
          >
            <span>🎻 Make Violin Say &ldquo;I Love You&rdquo; ❤️</span>
          </motion.button>
        </motion.div>

        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.9 }}
        >
          <p className="font-serif text-2xl text-[var(--ivory-dim)] italic">
            &ldquo;Every note you play is a piece of your soul.&rdquo;
          </p>
          <p className="font-hand text-[var(--gold)] text-2xl mt-3">I am in awe of you 🎻💙</p>
        </motion.div>
      </div>
    </section>
  )
}
