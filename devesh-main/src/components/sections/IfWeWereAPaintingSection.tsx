'use client'
import { useRef, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useInView, usePrefersReducedMotion } from '@/hooks/useScrollProgress'
import { NAMES } from '@/lib/config'
import { sound } from '@/lib/sound'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

interface Stroke {
  x: number; y: number; dx: number; dy: number
  width: number; color: string; alpha: number
  length: number; drawn: number
}

export default function IfWeWereAPaintingSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const inView = useInView(sectionRef as React.RefObject<HTMLElement>, 0.1)
  const reduced = usePrefersReducedMotion()

  const [revealProgress, setRevealProgress] = useState(0)
  const [signatureVisible, setSignatureVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  const strokesRef = useRef<Stroke[]>([])
  const signatureShownRef = useRef(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  // ─────────────────────────────────────────────
  // 1. GSAP ScrollTrigger Pinned Scroll Lock
  // Pins the viewport until revealProgress reaches 100%
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!mounted || !sectionRef.current || !pinRef.current) return

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      pin: pinRef.current,
      start: 'top top',
      end: '+=3600', // Pinned duration maps directly to 0-100% reveal
      scrub: 1.2,    // Smooth 60fps scrub
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = Math.min(Math.max(self.progress, 0), 1)
        setRevealProgress(p)
      },
    })

    return () => {
      trigger.kill()
    }
  }, [mounted])

  // ─────────────────────────────────────────────
  // 2. Trigger Signature & Sound on 100% Reveal
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (revealProgress >= 0.98 && !signatureShownRef.current) {
      signatureShownRef.current = true
      setSignatureVisible(true)
      sound.playUnlock()
    }
  }, [revealProgress])

  // ─────────────────────────────────────────────
  // 3. Watercolor Canvas Renderer
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!mounted || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')!

    canvas.width = canvas.offsetWidth * window.devicePixelRatio
    canvas.height = canvas.offsetHeight * window.devicePixelRatio
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    const W = canvas.offsetWidth
    const H = canvas.offsetHeight

    if (strokesRef.current.length === 0) {
      const palette = [
        'rgba(100,140,220', 'rgba(79,160,210', 'rgba(140,170,240',
        'rgba(80,120,200', 'rgba(180,200,255', 'rgba(60,100,180',
        'rgba(200,180,240', 'rgba(140,200,240',
      ]

      // Background broad washes
      for (let i = 0; i < 45; i++) {
        const color = palette[Math.floor(Math.random() * palette.length)]
        strokesRef.current.push({
          x: Math.random() * W, y: Math.random() * H,
          dx: (Math.random() - 0.5) * 120, dy: (Math.random() - 0.5) * 60,
          width: 30 + Math.random() * 50, color,
          alpha: 0.06 + Math.random() * 0.12,
          length: 60 + Math.random() * 80, drawn: 0,
        })
      }

      // Foreground portrait detail strokes
      for (let i = 0; i < 110; i++) {
        const cx = W / 2 + (Math.random() - 0.5) * W * 0.45
        const cy = H * 0.38 + (Math.random() - 0.5) * H * 0.5
        const color = i % 3 === 0 ? 'rgba(100,140,220' : i % 3 === 1 ? 'rgba(140,170,240' : 'rgba(60,100,180'
        strokesRef.current.push({
          x: cx, y: cy,
          dx: (Math.random() - 0.5) * 40, dy: (Math.random() - 0.5) * 30,
          width: 6 + Math.random() * 20, color,
          alpha: 0.22 + Math.random() * 0.32,
          length: 30 + Math.random() * 60, drawn: 0,
        })
      }
    }

    let raf: number
    function render() {
      if (!canvas || !ctx) return
      ctx.clearRect(0, 0, W, H)

      const bg = ctx.createLinearGradient(0, 0, W, H)
      bg.addColorStop(0, '#f7f2ea')
      bg.addColorStop(0.5, '#eee8df')
      bg.addColorStop(1, '#f2ede4')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)

      const totalStrokes = strokesRef.current.length
      const strokesToDraw = Math.floor(revealProgress * totalStrokes)

      strokesRef.current.forEach((stroke, idx) => {
        if (idx >= strokesToDraw) return

        const strokeProgress = Math.min(1, (revealProgress * totalStrokes - idx) / 1)

        ctx.save()
        ctx.globalAlpha = stroke.alpha * strokeProgress
        ctx.strokeStyle = `${stroke.color},${stroke.alpha})`
        ctx.lineWidth = stroke.width
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        const blurR = stroke.width * 0.85
        const radGrad = ctx.createRadialGradient(
          stroke.x + stroke.dx * strokeProgress,
          stroke.y + stroke.dy * strokeProgress,
          0,
          stroke.x + stroke.dx * strokeProgress,
          stroke.y + stroke.dy * strokeProgress,
          blurR
        )
        radGrad.addColorStop(0, `${stroke.color},${stroke.alpha * 1.2})`)
        radGrad.addColorStop(0.6, `${stroke.color},${stroke.alpha * 0.6})`)
        radGrad.addColorStop(1, `${stroke.color},0)`)

        ctx.beginPath()
        ctx.moveTo(stroke.x, stroke.y)
        ctx.lineTo(
          stroke.x + stroke.dx * strokeProgress,
          stroke.y + stroke.dy * strokeProgress,
        )
        ctx.strokeStyle = radGrad as unknown as string
        ctx.stroke()
        ctx.restore()
      })
    }

    render()
  }, [revealProgress, mounted, inView])

  return (
    <section ref={sectionRef} className="relative w-full bg-[#04030a]">
      {/* Pinned Viewport Container */}
      <div ref={pinRef} className="relative w-full h-screen overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 aurora-bg opacity-70 pointer-events-none" />

        <div className="relative z-10 w-full max-w-6xl px-6 mx-auto flex flex-col items-center">
          {/* Header */}
          <motion.div
            className="text-center mb-8 md:mb-10"
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: reduced ? 0 : 0.9 }}
          >
            <div className="flex items-center justify-center gap-4 mb-3">
              <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-blue-400" />
              <span className="font-hand text-blue-300 text-xl">an artwork of us</span>
              <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-blue-400" />
            </div>
            <h2 className="font-serif text-[clamp(2.5rem,7vw,6.5rem)] text-white font-light leading-tight">
              If we were a <span className="gradient-text italic">painting</span>
            </h2>
            <p className="font-hand text-blue-300 text-[clamp(1.2rem,2.8vw,1.8rem)] mt-2">
              scroll to watch our story unfold in watercolor 🎨
            </p>
          </motion.div>

          {/* Canvas frame */}
          <motion.div
            className="relative mx-auto rounded-2xl overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_50px_rgba(100,140,220,0.25)] border border-blue-400/40 w-full"
            style={{ maxWidth: '840px' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <canvas
              ref={canvasRef}
              className="w-full block"
              style={{ height: 'clamp(320px, 45vh, 520px)' }}
            />

            {/* Signature */}
            <AnimatedSignature visible={signatureVisible} signature={NAMES.initials} />
          </motion.div>

          {/* Progress bar (0% to 100% sync) */}
          <div className="mt-8 max-w-sm w-full mx-auto text-center">
            <div className="h-2 bg-blue-950/80 rounded-full overflow-hidden border border-blue-500/30 p-[1px] shadow-inner">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-400 via-purple-400 to-rose-400 rounded-full shadow-[0_0_15px_rgba(100,140,220,0.6)]"
                animate={{ width: `${revealProgress * 100}%` }}
                transition={{ duration: 0.1, ease: 'easeOut' }}
              />
            </div>
            <p className="font-hand text-blue-300 text-xl mt-3 tracking-wide">
              {Math.round(revealProgress * 100)}% revealed
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function AnimatedSignature({ visible, signature }: { visible: boolean; signature: string }) {
  return (
    <motion.div
      className="absolute bottom-6 right-8 font-hand text-3xl md:text-4xl text-blue-400 font-bold"
      initial={{ opacity: 0, x: 20 }}
      animate={visible ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      style={{ textShadow: '0 0 25px rgba(79, 195, 247, 0.9)' }}
    >
      {signature}
    </motion.div>
  )
}
