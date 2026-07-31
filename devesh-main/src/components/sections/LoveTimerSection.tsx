'use client'
import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLoveTimer } from '@/hooks/useLoveTimer'
import { useInView, usePrefersReducedMotion } from '@/hooks/useScrollProgress'

// Floating Memory Cards Data
const FLOATING_MEMORIES = [
  { id: 'date', text: 'First Date ❤️', pos: { top: '18%', left: '6%' }, delay: 0, duration: 6.5 },
  { id: 'hug', text: 'First Hug 🫂', pos: { top: '65%', left: '8%' }, delay: 1.2, duration: 7.2 },
  { id: 'trip', text: 'First Trip ✈️', pos: { top: '22%', right: '6%' }, delay: 0.6, duration: 8.0 },
  { id: 'love', text: 'First "I Love You" 💬', pos: { top: '70%', right: '8%' }, delay: 1.8, duration: 6.8 },
  { id: 'anniv', text: 'First Anniversary 💍', pos: { top: '44%', left: '3%' }, delay: 2.4, duration: 7.5 },
  { id: 'forever', text: 'Forever & Always ✨', pos: { top: '48%', right: '3%' }, delay: 3.0, duration: 8.4 },
]

// Rotating Romantic Quotes
const ROTATING_QUOTES = [
  "Every second with you is my favorite.",
  "My favorite place in the world is beside you.",
  "Forever starts again every single morning.",
  "Loving you is as natural as breathing.",
  "Time passes, but my love for you remains timeless.",
]

// Star & Shooting Star Background Canvas Component
function StarfieldBackground({ mousePos }: { mousePos: { x: number; y: number } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    let animId: number
    let W = (canvas.width = window.innerWidth)
    let H = (canvas.height = window.innerHeight)

    const handleResize = () => {
      if (!canvas) return
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    // Twinkling stars
    const stars = Array.from({ length: 240 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.4,
      alpha: Math.random() * 0.7 + 0.2,
      twinkleSpeed: Math.random() * 0.012 + 0.003,
      phase: Math.random() * Math.PI * 2,
    }))

    // Floating ambient dust
    const dust = Array.from({ length: 45 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 3 + 1,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -Math.random() * 0.3 - 0.1,
      alpha: Math.random() * 0.5 + 0.15,
      color: Math.random() > 0.5 ? '#f0c060' : '#e8a0b8',
    }))

    // Shooting star state
    let shootingStar: { x: number; y: number; len: number; speed: number; angle: number; alpha: number } | null = null
    let nextShootingStarTime = Date.now() + 4000

    function spawnShootingStar() {
      shootingStar = {
        x: Math.random() * W * 0.7 + W * 0.1,
        y: Math.random() * H * 0.3,
        len: Math.random() * 80 + 100,
        speed: Math.random() * 12 + 14,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.2,
        alpha: 1,
      }
      nextShootingStarTime = Date.now() + Math.random() * 7000 + 5000
    }

    function render() {
      ctx.clearRect(0, 0, W, H)

      // Base atmospheric gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H)
      bgGrad.addColorStop(0, '#06040e')
      bgGrad.addColorStop(0.5, '#0b0718')
      bgGrad.addColorStop(1, '#06040e')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, W, H)

      // Parallax mouse offset
      const offsetX = (mousePos.x - W / 2) * 0.015
      const offsetY = (mousePos.y - H / 2) * 0.015

      // Render stars
      stars.forEach(s => {
        s.phase += s.twinkleSpeed
        const currentAlpha = Math.max(0.1, Math.min(1, s.alpha + Math.sin(s.phase) * 0.35))
        ctx.beginPath()
        ctx.arc(s.x + offsetX, s.y + offsetY, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(245, 240, 232, ${currentAlpha})`
        ctx.fill()
      })

      // Render floating dust particles
      dust.forEach(d => {
        d.x += d.vx
        d.y += d.vy
        if (d.y < -10) {
          d.y = H + 10
          d.x = Math.random() * W
        }
        ctx.beginPath()
        ctx.arc(d.x + offsetX * 1.5, d.y + offsetY * 1.5, d.r, 0, Math.PI * 2)
        ctx.fillStyle = d.color
        ctx.globalAlpha = d.alpha
        ctx.shadowColor = d.color
        ctx.shadowBlur = 10
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.globalAlpha = 1
      })

      // Render shooting star
      if (!shootingStar && Date.now() > nextShootingStarTime) {
        spawnShootingStar()
      }

      if (shootingStar) {
        shootingStar.x += Math.cos(shootingStar.angle) * shootingStar.speed
        shootingStar.y += Math.sin(shootingStar.angle) * shootingStar.speed
        shootingStar.alpha -= 0.015

        if (shootingStar.alpha <= 0 || shootingStar.x > W || shootingStar.y > H) {
          shootingStar = null
        } else {
          ctx.save()
          ctx.globalAlpha = shootingStar.alpha
          const headX = shootingStar.x
          const headY = shootingStar.y
          const tailX = headX - Math.cos(shootingStar.angle) * shootingStar.len
          const tailY = headY - Math.sin(shootingStar.angle) * shootingStar.len

          const grad = ctx.createLinearGradient(headX, headY, tailX, tailY)
          grad.addColorStop(0, 'rgba(255, 240, 200, 1)')
          grad.addColorStop(0.3, 'rgba(240, 192, 96, 0.6)')
          grad.addColorStop(1, 'transparent')

          ctx.beginPath()
          ctx.moveTo(headX, headY)
          ctx.lineTo(tailX, tailY)
          ctx.strokeStyle = grad
          ctx.lineWidth = 2
          ctx.stroke()
          ctx.restore()
        }
      }

      // Cursor spotlight ambient aura
      const spotGrad = ctx.createRadialGradient(mousePos.x, mousePos.y, 0, mousePos.x, mousePos.y, 280)
      spotGrad.addColorStop(0, 'rgba(240, 192, 96, 0.09)')
      spotGrad.addColorStop(1, 'transparent')
      ctx.fillStyle = spotGrad
      ctx.fillRect(0, 0, W, H)

      animId = requestAnimationFrame(render)
    }

    render()
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
    }
  }, [mousePos])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

// Flip-Clock Digit Card
function FlipDigit({ value, label }: { value: number; label: string }) {
  const [displayValue, setDisplayValue] = useState(value)
  const [flipping, setFlipping] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const padded = String(displayValue).padStart(2, '0')

  useEffect(() => {
    if (value !== displayValue) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFlipping(true)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        setDisplayValue(value)
        setFlipping(false)
        timerRef.current = null
      }, 360)
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <div className="flex flex-col items-center gap-3.5 md:gap-5 group">
      <motion.div
        className="relative glass px-5 sm:px-7 md:px-9 py-6 sm:py-8 md:py-10 min-w-[95px] sm:min-w-[125px] md:min-w-[155px] lg:min-w-[180px] flex items-center justify-center overflow-hidden border border-[rgba(240,192,96,0.32)] shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_45px_rgba(240,192,96,0.14)] backdrop-blur-2xl transition-all duration-500"
        style={{ borderRadius: '28px' }}
        whileHover={{ y: -8, scale: 1.04 }}
      >
        {/* Soft specular reflection highlight */}
        <div
          className="absolute inset-0 opacity-40 group-hover:opacity-75 transition-opacity duration-500 pointer-events-none"
          style={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, transparent 60%, rgba(240, 192, 96, 0.1) 100%)',
          }}
        />

        {/* Ambient radial center glow */}
        <div
          className="absolute inset-0 opacity-45 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(240, 192, 96, 0.38) 0%, transparent 70%)',
          }}
        />

        {/* Gold filigree top & bottom accent borders */}
        <div className="absolute top-2.5 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-[rgba(240,192,96,0.45)] to-transparent" />
        <div className="absolute bottom-2.5 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-[rgba(240,192,96,0.45)] to-transparent" />

        {/* Value */}
        <div className="relative z-10">
          <motion.span
            key={`${label}-${displayValue}`}
            className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-light text-[var(--ivory)] block tracking-tight"
            style={{ textShadow: '0 0 40px rgba(240, 192, 96, 0.9), 0 0 80px rgba(240, 192, 96, 0.35)' }}
            initial={flipping ? { rotateX: -90, opacity: 0 } : false}
            animate={{ rotateX: 0, opacity: 1 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            {padded}
          </motion.span>
        </div>

        {/* Center Split Line (Tactile flip clock split) */}
        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-[rgba(240,192,96,0.22)] shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
      </motion.div>

      {/* Label */}
      <span className="font-sans text-[11px] sm:text-xs md:text-sm text-[var(--gold-soft)] tracking-[0.25em] uppercase font-semibold opacity-90">
        {label}
      </span>
    </div>
  )
}

export default function LoveTimerSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>)
  const reduced = usePrefersReducedMotion()
  const timer = useLoveTimer()

  const [mousePos, setMousePos] = useState({ x: 960, y: 540 })
  const [quoteIndex, setQuoteIndex] = useState(0)

  // Track mouse movement for parallax & light leak follow
  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouse)
    return () => window.removeEventListener('mousemove', handleMouse)
  }, [])

  // Rotate romantic messages every 4.5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex(prev => (prev + 1) % ROTATING_QUOTES.length)
    }, 4500)
    return () => clearInterval(interval)
  }, [])

  const units = [
    { value: timer.years, label: 'Years' },
    { value: timer.months, label: 'Months' },
    { value: timer.days, label: 'Days' },
    { value: timer.hours, label: 'Hours' },
    { value: timer.minutes, label: 'Minutes' },
    { value: timer.seconds, label: 'Seconds' },
  ]

  return (
    <section className="section py-28 md:py-44 min-h-screen bg-[#06040e] relative overflow-hidden flex flex-col justify-center" ref={ref}>
      {/* 1. Starfield & Shooting Stars Canvas */}
      <StarfieldBackground mousePos={mousePos} />

      {/* 2. Soft Ambient Blurred Light Leaks Behind Timer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full opacity-35 blur-[140px]"
          style={{
            background: 'radial-gradient(circle, rgba(240,192,96,0.3) 0%, rgba(212,120,154,0.2) 50%, transparent 80%)',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(6,4,14,0.85)_100%)]" />
      </div>

      {/* 3. Drifting Memory Cards — Desktop (Slow Float Parallax) */}
      {!reduced && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden hidden xl:block z-20">
          {FLOATING_MEMORIES.map((mem) => (
            <motion.div
              key={mem.id}
              className="absolute glass px-5 py-3 rounded-full border border-[rgba(240,192,96,0.3)] shadow-[0_10px_30px_rgba(0,0,0,0.6)] backdrop-blur-xl"
              style={{ ...mem.pos }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={
                inView
                  ? {
                      opacity: [0.4, 0.9, 0.4],
                      y: [-12, 12, -12],
                      x: [-6, 6, -6],
                      rotate: [-2, 2, -2],
                    }
                  : {}
              }
              transition={{
                duration: mem.duration,
                repeat: Infinity,
                delay: mem.delay,
                ease: 'easeInOut',
              }}
            >
              <span className="font-hand text-base md:text-lg text-[var(--gold-pale)] tracking-wide">
                {mem.text}
              </span>
            </motion.div>
          ))}
        </div>
      )}

      {/* 4. Section Main Container */}
      <div className="relative z-10 text-center px-4 md:px-8 max-w-7xl mx-auto w-full flex flex-col items-center">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center mb-12 md:mb-16"
        >
          {/* Section Tag */}
          <div className="flex items-center justify-center gap-6 mb-6">
            <div className="h-[1px] w-20 md:w-36 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="font-sans text-xs md:text-sm tracking-[0.45em] uppercase text-[var(--gold)] font-medium">
              ✦ OUR LIVE LOVE CLOCK ✦
            </span>
            <div className="h-[1px] w-20 md:w-36 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>

          {/* Headline */}
          <h2 className="font-serif text-[clamp(2.8rem,8vw,6.5rem)] font-light text-[var(--ivory)] mb-4 leading-[1.08] tracking-tight">
            We&apos;ve been{' '}
            <span className="gradient-text italic font-normal text-[clamp(3.5rem,9.5vw,7.5rem)] inline-block">
              in love for
            </span>
          </h2>

          {/* Subtitle */}
          <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.4rem,3vw,2.4rem)] opacity-95">
            every second, every breath, every heartbeat has been a gift 💙
          </p>
        </motion.div>

        {/* Mobile Memory Cards Row (Carousel / Pill Bar) */}
        <motion.div
          className="flex xl:hidden flex-wrap justify-center gap-2.5 mb-10 px-2 max-w-lg"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.4 }}
        >
          {FLOATING_MEMORIES.slice(0, 4).map((mem) => (
            <span
              key={mem.id}
              className="glass px-4 py-2 rounded-full text-xs font-hand text-[var(--gold-pale)] border border-[rgba(240,192,96,0.25)] shadow-sm"
            >
              {mem.text}
            </span>
          ))}
        </motion.div>

        {/* Flip-Clock Digit Grid */}
        <motion.div
          className="flex flex-wrap justify-center gap-3.5 sm:gap-6 md:gap-8 lg:gap-10 mb-14 md:mb-20"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: reduced ? 0 : 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {units.map((unit, i) => (
            <motion.div
              key={unit.label}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: reduced ? 0 : 0.08 * i + 0.3, duration: 0.6 }}
            >
              <FlipDigit value={unit.value} label={unit.label} />
            </motion.div>
          ))}
        </motion.div>

        {/* Total Days Banner with Rhythmic Heartbeat Pulse */}
        <motion.div
          className="glass-light inline-flex items-center gap-4 md:gap-6 px-8 md:px-14 py-5 md:py-7 rounded-full border border-[rgba(240,192,96,0.45)] shadow-[0_0_60px_rgba(240,192,96,0.3)] bg-gradient-to-r from-[rgba(240,192,96,0.12)] via-[rgba(212,120,154,0.15)] to-[rgba(240,192,96,0.12)] mb-10"
          initial={{ opacity: 0, y: 25 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8, duration: 0.7 }}
        >
          <span className="font-hand text-[var(--ivory)] text-[clamp(1.5rem,3.8vw,2.6rem)] font-bold tracking-wide">
            {timer.totalDays.toLocaleString()} days of choosing you
          </span>

          {/* Rhythmic Double-Beat Pulse (simulate real heartbeat) */}
          <motion.span
            animate={reduced ? {} : { scale: [1, 1.25, 1, 1.35, 1] }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              repeatDelay: 1.2,
              ease: 'easeInOut',
            }}
            className="text-3xl md:text-5xl inline-block"
          >
            ❤️
          </motion.span>
        </motion.div>

        {/* Rotating Romantic Messages (Smooth Cross-Fade) */}
        <div className="min-h-[48px] flex items-center justify-center relative w-full max-w-xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.p
              key={quoteIndex}
              className="font-serif text-[clamp(1.1rem,2.2vw,1.6rem)] text-[var(--gold-pale)] italic font-light tracking-wide text-center"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              &ldquo;{ROTATING_QUOTES[quoteIndex]}&rdquo;
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
