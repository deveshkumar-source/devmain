'use client'
import { useEffect, useRef } from 'react'
import { sound } from '@/lib/sound'

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const mouse = useRef({ x: -100, y: -100 })
  const ringPos = useRef({ x: -100, y: -100 })
  const rafRef = useRef<number>(0)

  useEffect(() => {
    // Don't run cursor animation if user prefers reduced motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Also skip on touch-only devices (cursor will be hidden via CSS anyway)
    const isTouchOnly = window.matchMedia('(hover: none)').matches

    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    if (prefersReduced || isTouchOnly) {
      // Hide elements immediately on touch/reduced-motion devices
      dot.style.display = 'none'
      ring.style.display = 'none'
      return
    }

    let isRunning = false

    function animate() {
      const dx = mouse.current.x - ringPos.current.x
      const dy = mouse.current.y - ringPos.current.y

      ringPos.current.x += dx * 0.25
      ringPos.current.y += dy * 0.25

      if (dot) {
        dot.style.transform = `translate3d(${mouse.current.x}px, ${mouse.current.y}px, 0)`
      }
      if (ring) {
        ring.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`
      }

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        rafRef.current = requestAnimationFrame(animate)
      } else {
        isRunning = false
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX
      mouse.current.y = e.clientY
      if (!isRunning) {
        isRunning = true
        rafRef.current = requestAnimationFrame(animate)
      }
    }
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    // Event delegation for all current and future interactive elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      const interactive = target?.closest('button, a, [data-cursor], input, .flip-card')
      if (interactive) {
        ring?.classList.add('hovering')
        sound.playHover()
      } else {
        ring?.classList.remove('hovering')
      }
    }
    document.addEventListener('mouseover', handleMouseOver, { passive: true })

    // Touch fallback: play pop sound on tap of interactive elements
    // so touch users still get audio feedback even without the cursor
    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null
      const interactive = target?.closest('button, a, [data-cursor], input, .flip-card')
      if (interactive) {
        sound.playPop()
      }
    }
    document.addEventListener('touchstart', handleTouchStart, { passive: true })

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseover', handleMouseOver)
      document.removeEventListener('touchstart', handleTouchStart)
    }
  }, [])

  return (
    <>
      <div
        ref={dotRef}
        className="cursor-dot fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{ willChange: 'transform' }}
      />
      <div
        ref={ringRef}
        className="cursor-ring fixed top-0 left-0 pointer-events-none z-[9998]"
        style={{ willChange: 'transform' }}
      />
    </>
  )
}
