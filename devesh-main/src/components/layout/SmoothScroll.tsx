'use client'
import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    // Respect prefers-reduced-motion or touch devices: skip Lenis, use native hardware-accelerated scroll
    const isTouchOrReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
       window.matchMedia('(pointer: coarse)').matches ||
       window.innerWidth < 768)

    if (isTouchOrReduced) return

    // 1. Initialize Lenis with lightweight settings
    const lenis = new Lenis({
      duration: 0.8,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      infinite: false,
    })
    lenisRef.current = lenis
    ;(window as unknown as { lenis: Lenis }).lenis = lenis

    // 2. Synchronize Lenis scroll ticks with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update)

    // 3. Drive Lenis via GSAP Ticker for synchronized 60fps requestAnimationFrame loop
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(updateTicker)
    gsap.ticker.lagSmoothing(0)

    // 4. Handle smooth anchor link scrolling (e.g. href="#timeline")
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const anchor = target.closest('a')
      if (anchor && anchor.hash && anchor.hash.startsWith('#')) {
        const elem = document.querySelector(anchor.hash)
        if (elem) {
          e.preventDefault()
          lenis.scrollTo(elem as HTMLElement, { offset: 0, duration: 1.2 })
        }
      }
    }
    document.addEventListener('click', handleAnchorClick)

    // 5. Listen for custom lenis-scroll-to events from child components
    const handleScrollTo = (e: Event) => {
      const { target, offset = 0, immediate = false } = (e as CustomEvent).detail as {
        target: number | HTMLElement | string
        offset?: number
        immediate?: boolean
      }
      lenis.scrollTo(target, { offset, immediate, duration: immediate ? 0 : 1.2 })
    }
    window.addEventListener('lenis-scroll-to', handleScrollTo)

    return () => {
      gsap.ticker.remove(updateTicker)
      document.removeEventListener('click', handleAnchorClick)
      window.removeEventListener('lenis-scroll-to', handleScrollTo)
      lenis.destroy()
      delete (window as unknown as { lenis?: Lenis }).lenis
    }
  }, [])

  return <>{children}</>
}
