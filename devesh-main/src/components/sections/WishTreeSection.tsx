'use client'
import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '@/hooks/useScrollProgress'
import { WISH_TREE_LEAVES } from '@/lib/config'
import { sound } from '@/lib/sound'

interface FallingLeaf {
  id: number
  x: number
  y: number
  rotation: number
  vx: number
  vy: number
  vr: number
  message: string
  color: string
  opacity: number
  scale: number
}

interface AttachedLeaf {
  x: number
  y: number
  rotation: number
  color: string
  scale: number
  swayOffset: number
}

export default function WishTreeSection() {
  const ref = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inView = useInView(ref as React.RefObject<HTMLElement>, 0.15)
  const [activeWish, setActiveWish] = useState<string | null>(null)
  const animRef = useRef<number>(0)
  const leafIdRef = useRef(0)

  // Floating background ambient particles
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

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = canvas.offsetWidth * dpr
      canvas.height = canvas.offsetHeight * dpr
      ctx.scale(dpr, dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const W = canvas.offsetWidth
    const H = canvas.offsetHeight
    const LEAF_COLORS = ['#f0c060', '#e8a0b8', '#c4a8e8', '#80c8a8', '#f7e4b0', '#7eb8f7']

    // Helper: Draw crisp vector leaf shape (No blurred blobs!)
    function drawLeafShape(
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      scale: number,
      rotation: number,
      color: string,
      glow = false
    ) {
      c.save()
      c.translate(x, y)
      c.rotate((rotation * Math.PI) / 180)
      c.scale(scale, scale)

      if (glow) {
        c.shadowColor = color
        c.shadowBlur = 14
      }

      c.fillStyle = color
      c.beginPath()
      c.moveTo(0, -9)
      c.quadraticCurveTo(5, -3, 4, 5)
      c.quadraticCurveTo(0, 9, 0, 9)
      c.quadraticCurveTo(0, 9, -4, 5)
      c.quadraticCurveTo(-5, -3, 0, -9)
      c.closePath()
      c.fill()

      // Center vein
      c.strokeStyle = 'rgba(255, 255, 255, 0.45)'
      c.lineWidth = 0.8
      c.beginPath()
      c.moveTo(0, -7)
      c.lineTo(0, 7)
      c.stroke()

      c.restore()
    }

    // 10 Major Branches & Twig Endpoint Generator
    const treeBaseX = W * 0.5
    const treeBaseY = H * 0.85
    const twigEndpoints: { x: number; y: number; angle: number }[] = []

    // Pre-calculate 180 attached canopy leaves at twig endpoints
    const attachedLeaves: AttachedLeaf[] = []

    // Helper to add branch and collect twig tips
    function buildTreeStructure() {
      const branches = [
        // Major Arm 1 (Left Lower)
        { sx: treeBaseX, sy: treeBaseY - 80, ex: W * 0.32, ey: H * 0.48, w: 18 },
        { sx: W * 0.32, sy: H * 0.48, ex: W * 0.22, ey: H * 0.36, w: 10 },
        { sx: W * 0.32, sy: H * 0.48, ex: W * 0.38, ey: H * 0.32, w: 9 },

        // Major Arm 2 (Right Lower)
        { sx: treeBaseX, sy: treeBaseY - 90, ex: W * 0.68, ey: H * 0.46, w: 18 },
        { sx: W * 0.68, sy: H * 0.46, ex: W * 0.78, ey: H * 0.34, w: 10 },
        { sx: W * 0.68, sy: H * 0.46, ex: W * 0.62, ey: H * 0.3, w: 9 },

        // Major Arm 3 (Left Mid)
        { sx: treeBaseX, sy: treeBaseY - 170, ex: W * 0.36, ey: H * 0.32, w: 14 },
        { sx: W * 0.36, sy: H * 0.32, ex: W * 0.28, ey: H * 0.22, w: 7 },
        { sx: W * 0.36, sy: H * 0.32, ex: W * 0.42, ey: H * 0.2, w: 7 },

        // Major Arm 4 (Right Mid)
        { sx: treeBaseX, sy: treeBaseY - 180, ex: W * 0.64, ey: H * 0.3, w: 14 },
        { sx: W * 0.64, sy: H * 0.3, ex: W * 0.72, ey: H * 0.2, w: 7 },
        { sx: W * 0.64, sy: H * 0.3, ex: W * 0.58, ey: H * 0.18, w: 7 },

        // Crown Top Branches
        { sx: treeBaseX, sy: treeBaseY - 240, ex: W * 0.46, ey: H * 0.16, w: 10 },
        { sx: treeBaseX, sy: treeBaseY - 240, ex: W * 0.54, ey: H * 0.15, w: 10 },
        { sx: W * 0.46, sy: H * 0.16, ex: W * 0.4, ey: H * 0.1, w: 5 },
        { sx: W * 0.54, sy: H * 0.15, ex: W * 0.6, ey: H * 0.09, w: 5 },
      ]

      branches.forEach(b => {
        twigEndpoints.push({ x: b.ex, y: b.ey, angle: Math.atan2(b.ey - b.sy, b.ex - b.sx) })
      })

      // Generate 200 attached leaves clustered around twig endpoints
      twigEndpoints.forEach(pt => {
        for (let i = 0; i < 14; i++) {
          const offsetX = (Math.random() - 0.5) * 55
          const offsetY = (Math.random() - 0.5) * 45
          attachedLeaves.push({
            x: pt.x + offsetX,
            y: pt.y + offsetY,
            rotation: Math.random() * 360,
            color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
            scale: Math.random() * 0.4 + 0.8,
            swayOffset: Math.random() * Math.PI * 2,
          })
        }
      })
    }

    buildTreeStructure()

    // Exactly 3 to 6 Falling Leaves Active at Any Moment (Strict User Directive)
    let fallingLeaves: FallingLeaf[] = []

    function spawnFallingLeaf() {
      if (fallingLeaves.length >= 5) return
      const msgIdx = leafIdRef.current % WISH_TREE_LEAVES.length
      const randomTwig = twigEndpoints[Math.floor(Math.random() * twigEndpoints.length)]
      fallingLeaves.push({
        id: leafIdRef.current++,
        x: randomTwig.x + (Math.random() - 0.5) * 40,
        y: randomTwig.y + (Math.random() - 0.5) * 20,
        rotation: Math.random() * 360,
        vx: (Math.random() - 0.5) * 0.9,
        vy: Math.random() * 0.5 + 0.3,
        vr: (Math.random() - 0.5) * 1.8,
        message: WISH_TREE_LEAVES[msgIdx],
        color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
        opacity: 0.95,
        scale: Math.random() * 0.3 + 1.1,
      })
    }

    // Initialize exactly 4 falling leaves
    for (let i = 0; i < 4; i++) {
      spawnFallingLeaf()
    }

    // Fireflies & Stars
    const fireflies = Array.from({ length: 20 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.8,
      speedX: (Math.random() - 0.5) * 0.6,
      speedY: (Math.random() - 0.5) * 0.6,
    }))

    const stars = Array.from({ length: 50 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (H * 0.55),
      r: Math.random() * 1.4 + 0.6,
      alpha: Math.random(),
    }))

    let time = 0
    let lastSpawn = 0

    function render() {
      const W = canvas.offsetWidth
      const H = canvas.offsetHeight
      ctx.clearRect(0, 0, W, H)

      time += 0.016

      // 1. Sky & Moonlight Backdrop
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H)
      skyGrad.addColorStop(0, '#04030d')
      skyGrad.addColorStop(0.65, '#0a071c')
      skyGrad.addColorStop(1, '#040209')
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, W, H)

      // Silver-Golden Moonlight Disc Behind Tree Upper Canopy
      const moonX = W * 0.65
      const moonY = H * 0.22
      const moonGrad = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 220)
      moonGrad.addColorStop(0, 'rgba(240, 220, 180, 0.28)')
      moonGrad.addColorStop(0.4, 'rgba(200, 180, 220, 0.12)')
      moonGrad.addColorStop(1, 'transparent')
      ctx.fillStyle = moonGrad
      ctx.beginPath()
      ctx.arc(moonX, moonY, 220, 0, Math.PI * 2)
      ctx.fill()

      // Silver Moon Disc
      ctx.fillStyle = 'rgba(255, 248, 230, 0.85)'
      ctx.shadowColor = 'rgba(240, 220, 180, 0.8)'
      ctx.shadowBlur = 30
      ctx.beginPath()
      ctx.arc(moonX, moonY, 36, 0, Math.PI * 2)
      ctx.fill()

      // Stars
      ctx.save()
      stars.forEach(s => {
        const twinkle = 0.3 + Math.sin(time * 2.2 + s.x) * 0.7
        ctx.fillStyle = `rgba(255, 240, 210, ${s.alpha * twinkle})`
        ctx.shadowBlur = 0
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.restore()

      // 2. Grassy Ground Hill & Scattered Fallen Leaves
      ctx.save()
      const groundGrad = ctx.createLinearGradient(0, H * 0.82, 0, H)
      groundGrad.addColorStop(0, '#090616')
      groundGrad.addColorStop(1, '#020106')
      ctx.fillStyle = groundGrad
      ctx.beginPath()
      ctx.moveTo(0, H * 0.85)
      ctx.quadraticCurveTo(W * 0.25, H * 0.82, W * 0.5, H * 0.84)
      ctx.quadraticCurveTo(W * 0.75, H * 0.87, W, H * 0.83)
      ctx.lineTo(W, H)
      ctx.lineTo(0, H)
      ctx.fill()

      // Scattered fallen leaves on ground
      for (let i = 0; i < 18; i++) {
        const fx = W * 0.15 + (i * 45) % (W * 0.7)
        const fy = H * 0.84 + Math.sin(i * 1.5) * 8
        drawLeafShape(ctx, fx, fy, 0.8, i * 25, LEAF_COLORS[i % LEAF_COLORS.length])
      }
      ctx.restore()

      // 3. Tree Trunk & 8-12 Major Branching Structure
      const treeSway = Math.sin(time * 0.8) * 3.5

      ctx.save()
      // Trunk Base Radial Shadow & Warm Glow
      const trunkGlow = ctx.createRadialGradient(treeBaseX, treeBaseY, 0, treeBaseX, treeBaseY, 160)
      trunkGlow.addColorStop(0, 'rgba(240, 192, 96, 0.14)')
      trunkGlow.addColorStop(1, 'transparent')
      ctx.fillStyle = trunkGlow
      ctx.beginPath()
      ctx.arc(treeBaseX, treeBaseY, 160, 0, Math.PI * 2)
      ctx.fill()

      // Thick Organic Trunk
      ctx.strokeStyle = 'rgba(50, 30, 16, 0.95)'
      ctx.lineWidth = 26
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(treeBaseX, treeBaseY)
      ctx.bezierCurveTo(treeBaseX - 12, H * 0.65, treeBaseX + 18 + treeSway, H * 0.45, treeBaseX + treeSway, H * 0.3)
      ctx.stroke()

      // Golden Rim Light along trunk edge
      ctx.strokeStyle = 'rgba(240, 192, 96, 0.45)'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.moveTo(treeBaseX + 12, treeBaseY)
      ctx.bezierCurveTo(treeBaseX + 2, H * 0.65, treeBaseX + 30 + treeSway, H * 0.45, treeBaseX + 12 + treeSway, H * 0.3)
      ctx.stroke()

      // Major Branches
      const majorBranches = [
        { sx: treeBaseX, sy: H * 0.65, ex: W * 0.32 + treeSway, ey: H * 0.48, w: 16 },
        { sx: W * 0.32 + treeSway, sy: H * 0.48, ex: W * 0.22 + treeSway, ey: H * 0.36, w: 9 },
        { sx: W * 0.32 + treeSway, sy: H * 0.48, ex: W * 0.38 + treeSway, ey: H * 0.32, w: 8 },

        { sx: treeBaseX, sy: H * 0.62, ex: W * 0.68 + treeSway, ey: H * 0.46, w: 16 },
        { sx: W * 0.68 + treeSway, sy: H * 0.46, ex: W * 0.78 + treeSway, ey: H * 0.34, w: 9 },
        { sx: W * 0.68 + treeSway, sy: H * 0.46, ex: W * 0.62 + treeSway, ey: H * 0.3, w: 8 },

        { sx: treeBaseX, sy: H * 0.52, ex: W * 0.36 + treeSway, ey: H * 0.32, w: 12 },
        { sx: W * 0.36 + treeSway, sy: H * 0.32, ex: W * 0.28 + treeSway, ey: H * 0.22, w: 6 },
        { sx: W * 0.36 + treeSway, sy: H * 0.32, ex: W * 0.42 + treeSway, ey: H * 0.2, w: 6 },

        { sx: treeBaseX, sy: H * 0.48, ex: W * 0.64 + treeSway, ey: H * 0.3, w: 12 },
        { sx: W * 0.64 + treeSway, sy: H * 0.3, ex: W * 0.72 + treeSway, ey: H * 0.2, w: 6 },
        { sx: W * 0.64 + treeSway, sy: H * 0.3, ex: W * 0.58 + treeSway, ey: H * 0.18, w: 6 },

        { sx: treeBaseX, sy: H * 0.38, ex: W * 0.46 + treeSway, ey: H * 0.16, w: 8 },
        { sx: treeBaseX, sy: H * 0.38, ex: W * 0.54 + treeSway, ey: H * 0.15, w: 8 },
      ]

      majorBranches.forEach(b => {
        ctx.strokeStyle = 'rgba(48, 28, 14, 0.95)'
        ctx.lineWidth = b.w
        ctx.beginPath()
        ctx.moveTo(b.sx, b.sy)
        ctx.lineTo(b.ex, b.ey)
        ctx.stroke()
      })
      ctx.restore()

      // 4. 180 Attached Canopy Vector Leaves (Swaying on Twigs)
      attachedLeaves.forEach(leaf => {
        const leafSwayX = Math.sin(time * 1.2 + leaf.swayOffset) * 2.5
        const leafSwayY = Math.cos(time * 1.2 + leaf.swayOffset) * 1.8
        drawLeafShape(
          ctx,
          leaf.x + leafSwayX + treeSway * 0.6,
          leaf.y + leafSwayY,
          leaf.scale,
          leaf.rotation + Math.sin(time + leaf.swayOffset) * 8,
          leaf.color
        )
      })

      // 5. Fireflies
      ctx.save()
      fireflies.forEach(f => {
        f.x += f.speedX + Math.sin(time + f.y) * 0.3
        f.y += f.speedY
        if (f.x < 0) f.x = W
        if (f.x > W) f.x = 0
        if (f.y < 0) f.y = H
        if (f.y > H) f.y = 0

        const pulse = 0.35 + Math.sin(time * 3 + f.x) * 0.65
        ctx.fillStyle = `rgba(240, 220, 120, ${pulse})`
        ctx.shadowColor = '#f0c060'
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.restore()

      // 6. Exactly 3 to 6 Falling Leaves Animation & Interaction
      fallingLeaves = fallingLeaves.map(leaf => {
        const nextY = leaf.y + leaf.vy
        const nextX = leaf.x + leaf.vx + Math.sin(time * 1.5 + leaf.id) * 1.2
        const nextR = leaf.rotation + leaf.vr
        const isLanded = nextY > H * 0.84

        if (isLanded) {
          // Respawn at canopy top when landing
          const randomTwig = twigEndpoints[Math.floor(Math.random() * twigEndpoints.length)]
          return {
            ...leaf,
            x: randomTwig.x + (Math.random() - 0.5) * 40,
            y: randomTwig.y,
            rotation: Math.random() * 360,
          }
        }

        return {
          ...leaf,
          x: nextX,
          y: nextY,
          rotation: nextR,
        }
      })

      // Render Falling Vector Leaves with Soft Glow
      fallingLeaves.forEach(leaf => {
        drawLeafShape(ctx, leaf.x, leaf.y, leaf.scale, leaf.rotation, leaf.color, true)
      })

      // Spawn falling leaf if count < 5
      if (Date.now() - lastSpawn > 1800 && fallingLeaves.length < 5) {
        spawnFallingLeaf()
        lastSpawn = Date.now()
      }

      animRef.current = requestAnimationFrame(render)
    }

    animRef.current = requestAnimationFrame(render)

    // Leaf Click Detection
    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const clickY = e.clientY - rect.top

      for (const leaf of fallingLeaves) {
        const dist = Math.sqrt((leaf.x - clickX) ** 2 + (leaf.y - clickY) ** 2)
        if (dist < 28) {
          sound.playUnlock()
          setActiveWish(leaf.message)
          break
        }
      }
    }

    canvas.addEventListener('click', handleClick)

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('click', handleClick)
    }
  }, [])

  return (
    <section
      ref={ref}
      className="relative w-full min-h-screen py-[clamp(100px,10vh,160px)] px-4 sm:px-8 bg-[#04020a] overflow-hidden flex flex-col items-center justify-center"
    >
      {/* Background floating particles */}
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

      {/* 1. Header Section */}
      <motion.div
        className="relative z-10 text-center max-w-4xl mx-auto mb-10 md:mb-14"
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-center justify-center gap-6 mb-3">
          <div className="h-[1px] w-16 md:w-32 bg-gradient-to-r from-transparent to-[var(--gold)]" />
          <span className="font-sans text-xs md:text-sm tracking-[0.4em] uppercase text-[var(--gold)] font-medium">
            ✦ SACRED WISHES ✦
          </span>
          <div className="h-[1px] w-16 md:w-32 bg-gradient-to-l from-transparent to-[var(--gold)]" />
        </div>

        <h2 className="font-serif text-[clamp(3rem,8vw,6.5rem)] font-light text-[var(--ivory)] mb-2 leading-tight">
          The Wish <span className="gradient-text italic font-normal">Tree</span> 🍃
        </h2>

        <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.3rem,2.8vw,2.2rem)]">
          Click any glowing falling leaf to catch a wish written for you ✨
        </p>
      </motion.div>

      {/* 2. Interactive Night Garden Canvas (1400px Max-Width, 650-750px Height) */}
      <motion.div
        className="relative z-10 max-w-[1400px] w-full mx-auto"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={inView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.9, delay: 0.3 }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-[600px] sm:h-[680px] md:h-[750px] rounded-[32px] glass border border-[rgba(240,192,96,0.35)] shadow-[0_25px_80px_rgba(0,0,0,0.9)] cursor-pointer"
        />
      </motion.div>

      {/* 3. Unfolded Handwritten Wish Card Modal */}
      <AnimatePresence>
        {activeWish && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveWish(null)}
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div
              className="relative glass-light max-w-lg w-full p-8 md:p-12 rounded-[32px] text-center border border-[rgba(240,192,96,0.45)] shadow-[0_0_70px_rgba(240,192,96,0.35)] backdrop-blur-2xl"
              initial={{ scale: 0.85, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="w-16 h-16 rounded-full bg-[rgba(240,192,96,0.15)] border border-[var(--gold)] flex items-center justify-center mx-auto mb-6 text-3xl shadow-[0_0_25px_rgba(240,192,96,0.3)]">
                🍃
              </div>

              <p className="font-hand text-2xl md:text-3xl text-[var(--gold-pale)] leading-relaxed mb-8">
                &ldquo;{activeWish}&rdquo;
              </p>

              <p className="font-serif text-sm text-[var(--ivory-dim)] italic mb-8">
                — A wish carried on the wind forever for Toshi 💙
              </p>

              <button
                className="btn-brush text-sm px-8 py-3"
                onClick={() => setActiveWish(null)}
              >
                Release Leaf 🍃
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
