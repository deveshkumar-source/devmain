'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, type Variants } from 'framer-motion'
import { sound } from '@/lib/sound'

const AURORA_COLORS = [
  'rgba(240, 192, 96, 0.16)',
  'rgba(212, 120, 154, 0.12)',
  'rgba(160, 100, 200, 0.09)',
  'rgba(240, 160, 80, 0.08)',
]

interface Particle {
  x: number; y: number
  vx: number; vy: number
  size: number; opacity: number
  color: string; life: number; maxLife: number
}

export default function LandingSection({ onBegin }: { onBegin: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animRef = useRef<number>(0)
  const [textVisible, setTextVisible] = useState(false)

  useEffect(() => {
    setTimeout(() => setTextVisible(true), 200)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const stars: { x: number; y: number; r: number; twinkle: number; phase: number }[] = []
    for (let i = 0; i < 350; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.2 + 0.4,
        twinkle: Math.random() * 0.009 + 0.002,
        phase: Math.random() * Math.PI * 2,
      })
    }

    for (let i = 0; i < 80; i++) {
      particlesRef.current.push(createParticle(canvas))
    }

    let t = 0
    let mouseX = canvas.width / 2
    let mouseY = canvas.height / 2

    function createParticle(canvas: HTMLCanvasElement): Particle {
      const colors = ['#f0c060', '#e8a0b8', '#d4789a', '#f7e4b0', '#c4a8e8', '#ffffff']
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -Math.random() * 0.7 - 0.15,
        size: Math.random() * 4 + 1.2,
        opacity: Math.random() * 0.75 + 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        maxLife: Math.random() * 320 + 160,
      }
    }

    function drawAurora(ctx: CanvasRenderingContext2D, t: number) {
      for (let i = 0; i < 4; i++) {
        ctx.save()
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height * 0.85)
        AURORA_COLORS.forEach((c, idx) => grad.addColorStop(idx / (AURORA_COLORS.length - 1), c))

        ctx.globalAlpha = 0.75 + Math.sin(t * 0.35 + i) * 0.2
        ctx.beginPath()

        const points = 10
        const offsetX = mouseX * 0.03
        const offsetY = mouseY * 0.02

        for (let j = 0; j <= points; j++) {
          const px = (j / points) * canvas.width
          const py = canvas.height * 0.15 + Math.sin(j * 1.3 + t * 0.45 + i * 1.5) * 90
            + Math.sin(j * 0.8 + t * 0.25) * 60 + offsetY + i * 45
          if (j === 0) ctx.moveTo(px + offsetX, py)
          else ctx.lineTo(px + offsetX, py)
        }

        ctx.lineTo(canvas.width, 0)
        ctx.lineTo(0, 0)
        ctx.closePath()
        ctx.fillStyle = grad
        ctx.fill()
        ctx.restore()
      }
    }

    function render() {
      t += 0.016
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const bg = ctx.createLinearGradient(0, 0, 0, canvas.height)
      bg.addColorStop(0, '#04030a')
      bg.addColorStop(0.5, '#0d0a18')
      bg.addColorStop(1, '#04030a')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      drawAurora(ctx, t)

      stars.forEach(star => {
        star.phase += star.twinkle
        const alpha = 0.35 + Math.sin(star.phase) * 0.5
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(245, 240, 232, ${Math.max(0, alpha)})`
        ctx.fill()
      })

      particlesRef.current = particlesRef.current.map(p => {
        p.x += p.vx
        p.y += p.vy
        p.life++
        const lifeRatio = p.life / p.maxLife
        const alpha = lifeRatio < 0.2 ? lifeRatio / 0.2 : lifeRatio > 0.8 ? (1 - lifeRatio) / 0.2 : 1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.opacity * alpha
        ctx.fill()
        ctx.globalAlpha = 1

        if (p.life >= p.maxLife || p.y < -10) {
          return createParticle(canvas)
        }
        return p
      })

      const mouseGrad = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 220)
      mouseGrad.addColorStop(0, 'rgba(240, 192, 96, 0.12)')
      mouseGrad.addColorStop(1, 'transparent')
      ctx.fillStyle = mouseGrad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      animRef.current = requestAnimationFrame(render)
    }

    const updateMouse = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }
    window.addEventListener('mousemove', updateMouse)

    render()

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', updateMouse)
    }
  }, [])

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.25, delayChildren: 0.15 } },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 45 },
    visible: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] } },
  }

  return (
    <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden py-24 md:py-36 bg-[#04030a]">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Radial vignette mask */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(4,3,10,0.9)_100%)] pointer-events-none" />

      {/* Top Left Floating Tag */}
      <motion.div
        className="absolute top-10 left-8 md:top-14 md:left-14 hidden sm:flex items-center gap-3 glass px-5 py-2.5 rounded-full border border-[rgba(240,192,96,0.25)] shadow-[0_0_20px_rgba(240,192,96,0.15)]"
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 0.85, x: 0 }}
        transition={{ delay: 1, duration: 1 }}
      >
        <span className="w-2 h-2 rounded-full bg-[var(--gold)] animate-ping" />
        <span className="font-sans text-xs text-[var(--gold-pale)] tracking-[0.2em] uppercase font-medium">
          A Love Story • For radhey
        </span>
      </motion.div>

      {/* Top Right Floating Tag */}
      <motion.div
        className="absolute top-10 right-8 md:top-14 md:right-14 hidden sm:flex items-center gap-3 glass px-5 py-2.5 rounded-full border border-[rgba(240,192,96,0.25)] shadow-[0_0_20px_rgba(240,192,96,0.15)]"
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 0.85, x: 0 }}
        transition={{ delay: 1.2, duration: 1 }}
      >
        <span className="font-hand text-sm text-[var(--ivory)]">
          500km • Infinite Memories 💙
        </span>
      </motion.div>

      {/* Main Content Box — Full Width & Grand Spacing */}
      <motion.div
        className="relative z-10 text-center px-6 md:px-12 max-w-7xl w-full mx-auto my-auto flex flex-col items-center justify-center min-h-[80vh]"
        variants={containerVariants}
        initial="hidden"
        animate={textVisible ? "visible" : "hidden"}
      >
        {/* Top Header Tag & Line */}
        <motion.div variants={itemVariants} className="flex flex-col items-center mb-8 md:mb-12">
          <div className="flex items-center justify-center gap-6 mb-4">
            <div className="h-px w-24 md:w-40 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
              ✦ Made For You my love .. now yk wht is code hehe ✦
            </span>
            <div className="h-px w-24 md:w-40 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>
        </motion.div>

        {/* Main Headline — Massive, Spacious & Grand */}
        <motion.h1
          variants={itemVariants}
          className="font-serif text-[clamp(3.5rem,10vw,10.5rem)] font-light text-[var(--ivory)] mb-8 md:mb-12 leading-[1.04] tracking-tight"
          style={{ textShadow: '0 0 90px rgba(240, 192, 96, 0.4), 0 0 160px rgba(240, 192, 96, 0.18)' }}
        >
          FOR RADHEY
          <br />
          <span className="gradient-text italic font-normal">LOVE OF MY LIFE</span>
        </motion.h1>

        {/* Subtitle Stanza — Extended & Extended Copy */}
        <motion.div variants={itemVariants} className="max-w-3xl mx-auto mb-10 md:mb-14">
          <p className="font-serif text-[clamp(1.6rem,3.8vw,3.2rem)] text-[var(--ivory)] font-light italic mb-3"
            style={{ textShadow: '0 0 40px rgba(240, 192, 96, 0.25)' }}
          >
            Happy Girlfriend&apos;s Day ❤️
          </p>
          <p className="font-hand text-[clamp(1.4rem,3vw,2.4rem)] text-[var(--gold-pale)] opacity-95 leading-relaxed">
            — smthing built with every single particle of my heart,
            <br />
            celebrating your beauty, your smile, and every second we shared.
          </p>
        </motion.div>

        {/* CTA Button — Large, Spacious & Glowing */}
        <motion.div variants={itemVariants} className="flex flex-col items-center gap-4 mb-14 md:mb-20">
          <motion.button
            onClick={() => {
              sound.playUnlock()
              onBegin()
            }}
            className="btn-brush group relative px-12 md:px-16 py-6 md:py-7 text-2xl md:text-3xl rounded-full border border-[rgba(240,192,96,0.45)] shadow-[0_0_50px_rgba(240,192,96,0.35)] bg-gradient-to-r from-[rgba(240,192,96,0.12)] to-[rgba(212,120,154,0.12)]"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            data-cursor="true"
          >
            <span className="relative z-10 font-serif tracking-wider text-[var(--ivory)] group-hover:text-[var(--gold-pale)] transition-colors">
              Begin Our Journey ✨
            </span>
            <motion.div
              className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(240, 192, 96, 0.3) 0%, transparent 70%)',
                boxShadow: '0 0 50px rgba(240, 192, 96, 0.5)',
              }}
            />
          </motion.button>
          <span className="font-sans text-xs text-[var(--ivory-dim)] tracking-widest uppercase opacity-70">
            Click to enter or scroll down to explore
          </span>
        </motion.div>

        {/* Floating Decorative Elements */}
        {[...Array(7)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute select-none pointer-events-none"
            style={{
              left: `${8 + i * 14}%`,
              top: `${20 + Math.sin(i * 1.5) * 30}%`,
              fontSize: `${20 + i * 6}px`,
              color: i % 2 === 0 ? 'var(--gold)' : 'var(--rose)',
              filter: 'drop-shadow(0 0 15px rgba(240, 192, 96, 0.5))',
            }}
            animate={{
              y: [0, -45, 0],
              opacity: [0.35, 0.9, 0.35],
              rotate: [0, 15, -15, 0],
            }}
            transition={{
              duration: 4.5 + i * 0.8,
              repeat: Infinity,
              delay: i * 0.7,
              ease: 'easeInOut',
            }}
          >
            {['✨', '🌹', '💛', '🎨', '🌸', '💫', '🎻'][i]}
          </motion.div>
        ))}
      </motion.div>

      {/* Bottom Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-20 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.85 }}
        transition={{ delay: 2.2 }}
      >
        <span className="font-sans text-[11px] text-[var(--gold)] tracking-[0.3em] uppercase">
          scroll to explore our world
        </span>
        <motion.div
          className="w-0.5 h-16 rounded-full"
          style={{ background: 'linear-gradient(to bottom, var(--gold), transparent)' }}
          animate={{ scaleY: [0, 1, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </section>
  )
}
