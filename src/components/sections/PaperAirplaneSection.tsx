'use client'
import { useRef, useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useInView, usePrefersReducedMotion } from '@/hooks/useScrollProgress'
import { JOURNEY_CHECKPOINTS } from '@/lib/config'
import { sound } from '@/lib/sound'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export default function PaperAirplaneSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const inView = useInView(sectionRef as React.RefObject<HTMLElement>, 0.05)
  const reduced = usePrefersReducedMotion()

  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeCheckpoint, setActiveCheckpoint] = useState<number>(0)
  const [activeZoneCheckpoint, setActiveZoneCheckpoint] = useState<number | null>(0)
  const [arrived, setArrived] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [carScreenPos, setCarScreenPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 })

  const announcedRef = useRef<Set<number>>(new Set())
  const lastActiveRef = useRef(0)
  const lastArrivedRef = useRef(false)
  const lastProgressRef = useRef(-1)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  // ─────────────────────────────────────────────
  // 1. GSAP ScrollTrigger Pinned Scroll Lock Setup
  // Locks viewport in place; scroll only advances car from 0 to 1
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!mounted || !sectionRef.current || !pinRef.current) return

    // Create GSAP ScrollTrigger Pin
    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      pin: pinRef.current,
      start: 'top top',
      end: '+=4500', // Pin duration equals full 4500px travel distance
      scrub: 1.2,    // Smooth easing on scroll
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = Math.min(Math.max(self.progress, 0), 1)
        if (Math.abs(p - lastProgressRef.current) >= 0.0015 || p === 0 || p === 1) {
          lastProgressRef.current = p
          setScrollProgress(p)
          window.dispatchEvent(new CustomEvent('journey-progress', { detail: p }))
        }
      },
    })

    return () => {
      trigger.kill()
    }
  }, [mounted])

  // ─────────────────────────────────────────────
  // 2. Sync progress with active milestone checkpoints
  // ─────────────────────────────────────────────
  useEffect(() => {
    // Nearest checkpoint
    let nearest = 0
    let minDist = Infinity
    JOURNEY_CHECKPOINTS.forEach((cp, i) => {
      const dist = Math.abs(scrollProgress - cp.p)
      if (dist < minDist) { minDist = dist; nearest = i }
    })

    if (nearest !== lastActiveRef.current) {
      lastActiveRef.current = nearest
      setActiveCheckpoint(nearest)
    }

    // Active zone milestone card — surfaces when car is inside checkpoint zone
    let currentZone: number | null = null
    JOURNEY_CHECKPOINTS.forEach((cp, i) => {
      const zoneThreshold = i === 0 || i === JOURNEY_CHECKPOINTS.length - 1 ? 0.05 : 0.045
      if (Math.abs(scrollProgress - cp.p) <= zoneThreshold) {
        currentZone = i
        if (!announcedRef.current.has(i)) {
          announcedRef.current.add(i)
          sound.playChime()
        }
      }
    })
    setActiveZoneCheckpoint(currentZone)

    // Destination arrival trigger
    if (scrollProgress >= 0.98 && !lastArrivedRef.current) {
      lastArrivedRef.current = true
      setArrived(true)
      sound.playUnlock()
    }
  }, [scrollProgress])

  // ─────────────────────────────────────────────
  // 3. Three.js Winding Highway Scene
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!mounted || !containerRef.current) return
    const container = containerRef.current
    let W = container.offsetWidth
    let H = container.offsetHeight

    const isMobile = W < 768

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x080514, 0.016)

    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1000)
    camera.position.set(0, 20, 30)

    const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2))
    renderer.shadowMap.enabled = !isMobile
    renderer.shadowMap.type = THREE.PCFShadowMap
    container.appendChild(renderer.domElement)

    // Lighting
    const ambLight = new THREE.AmbientLight(0xe8a0b8, 0.75)
    scene.add(ambLight)

    const dirLight = new THREE.DirectionalLight(0xf0c060, 1.8)
    dirLight.position.set(30, 50, 20)
    if (!isMobile) dirLight.castShadow = true
    scene.add(dirLight)

    // ─── Winding Road Path (CatmullRomCurve3) ───
    const curvePoints = [
      new THREE.Vector3(-38, 0.4, 38),   // Delhi Start (0.0)
      new THREE.Vector3(-24, 1.0, 26),   // Noida Tea Stop (0.14)
      new THREE.Vector3(-8, 0.5, 30),    // 100km Together (0.28)
      new THREE.Vector3(12, 2.5, 18),    // Forest Hill Climb
      new THREE.Vector3(26, 3.8, 2),     // Scenic Overlook
      new THREE.Vector3(14, 0.8, -12),   // River Bridge Approach (0.42)
      new THREE.Vector3(-4, 0.4, -22),   // Favorite Song River Bridge
      new THREE.Vector3(-22, 1.8, -32),  // Sunset Drive S-curve (0.57)
      new THREE.Vector3(-10, 2.6, -42),  // Midnight Conversation Hill (0.72)
      new THREE.Vector3(12, 1.2, -50),   // Kanpur Belt Curve
      new THREE.Vector3(28, 0.5, -58),   // Lucknow Highway Approach (0.86)
      new THREE.Vector3(42, 0.4, -68),   // Lucknow Arrival Gate (1.00)
    ]
    const curve = new THREE.CatmullRomCurve3(curvePoints, false, 'centripetal', 0.4)

    // ─── Terrain Mesh (Hills & River Valley) ───
    const terrainGeo = new THREE.PlaneGeometry(160, 160, isMobile ? 48 : 80, isMobile ? 48 : 80)
    const posAttr = terrainGeo.attributes.position
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i)
      const y = posAttr.getY(i)
      const z = Math.sin(x * 0.08) * Math.cos(y * 0.08) * 3.5 + Math.sin(x * 0.15) * 1.5
      posAttr.setZ(i, z)
    }
    terrainGeo.computeVertexNormals()
    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x0d0822, roughness: 0.85, metalness: 0.15,
    })
    const terrain = new THREE.Mesh(terrainGeo, terrainMat)
    terrain.rotation.x = -Math.PI / 2
    terrain.position.set(0, -0.2, -15)
    scene.add(terrain)

    // River Water Plane under bridge stretch (around z = -12 to -22)
    const riverGeo = new THREE.PlaneGeometry(70, 25)
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x1a2b4c, roughness: 0.1, metalness: 0.8, opacity: 0.85, transparent: true,
    })
    const river = new THREE.Mesh(riverGeo, riverMat)
    river.rotation.x = -Math.PI / 2
    river.position.set(-2, 0.1, -17)
    scene.add(river)

    // ─── Winding Road Mesh & Glowing Markings ───
    const tubeGeo = new THREE.TubeGeometry(curve, 200, 0.7, 10, false)
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x1c1530, roughness: 0.4, emissive: 0x251845, emissiveIntensity: 0.4,
    })
    const roadMesh = new THREE.Mesh(tubeGeo, tubeMat)
    scene.add(roadMesh)

    // Glowing golden road edge line
    const roadLinePoints = curve.getPoints(200)
    const roadLineGeo = new THREE.BufferGeometry().setFromPoints(roadLinePoints)
    const roadLineMat = new THREE.LineBasicMaterial({ color: 0xf0c060, linewidth: 2.5 })
    scene.add(new THREE.Line(roadLineGeo, roadLineMat))

    // ─── Lucknow Destination Skyline & City Lights (Fades in at end) ───
    const lucknowGroup = new THREE.Group()
    const lucknowEndPos = curve.getPointAt(1.0)
    lucknowGroup.position.copy(lucknowEndPos)

    // City arch gate
    const archGeo = new THREE.TorusGeometry(3.5, 0.4, 12, 24, Math.PI)
    const archMat = new THREE.MeshStandardMaterial({ color: 0xf0c060, emissive: 0xf0c060, emissiveIntensity: 0.9 })
    const arch = new THREE.Mesh(archGeo, archMat)
    arch.position.set(0, 3.5, 0)
    arch.rotation.y = Math.PI / 4
    lucknowGroup.add(arch)

    // Glowing city building silhouettes
    for (let i = 0; i < (isMobile ? 6 : 14); i++) {
      const bH = 6 + Math.random() * 8
      const bW = 2 + Math.random() * 2
      const bGeo = new THREE.BoxGeometry(bW, bH, bW)
      const bMat = new THREE.MeshStandardMaterial({
        color: 0x2a1440, emissive: 0xe8a0b8, emissiveIntensity: 0.35, roughness: 0.3,
      })
      const building = new THREE.Mesh(bGeo, bMat)
      building.position.set((Math.random() - 0.5) * 20, bH / 2, (Math.random() - 0.5) * 15 - 5)
      lucknowGroup.add(building)
    }

    // City ambient warm spotlight
    const cityLight = new THREE.PointLight(0xf0c060, 0, 40)
    cityLight.position.set(0, 8, -5)
    lucknowGroup.add(cityLight)
    scene.add(lucknowGroup)

    // ─── Car Mesh ───
    const carGroup = new THREE.Group()
    const bodyGeo = new THREE.BoxGeometry(1.6, 0.75, 2.8)
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf0c060, roughness: 0.2, metalness: 0.85 })
    const carBody = new THREE.Mesh(bodyGeo, bodyMat)
    carBody.position.y = 0.55
    if (!isMobile) carBody.castShadow = true
    carGroup.add(carBody)

    const cabinGeo = new THREE.BoxGeometry(1.25, 0.6, 1.4)
    const cabin = new THREE.Mesh(cabinGeo, new THREE.MeshStandardMaterial({ color: 0xf7e4b0, roughness: 0.1, transparent: true, opacity: 0.9 }))
    cabin.position.set(0, 1.15, -0.25)
    carGroup.add(cabin)

    // Headlights
    if (!isMobile) {
      const headlightR = new THREE.SpotLight(0xfff5d0, 4, 30, Math.PI / 5, 0.4)
      headlightR.position.set(0.6, 0.6, 1.4)
      headlightR.target.position.set(0.6, 0, 6)
      carGroup.add(headlightR, headlightR.target)

      const headlightL = new THREE.SpotLight(0xfff5d0, 4, 30, Math.PI / 5, 0.4)
      headlightL.position.set(-0.6, 0.6, 1.4)
      headlightL.target.position.set(-0.6, 0, 6)
      carGroup.add(headlightL, headlightL.target)
    }
    scene.add(carGroup)

    // ─── Trees & Swaying Vegetation ───
    const treeMeshes: { trunk: THREE.Mesh; foliage: THREE.Mesh; baseAngle: number }[] = []
    const numTrees = isMobile ? 12 : 32

    for (let i = 0; i < numTrees; i++) {
      const tVal = (i / numTrees)
      const roadPt = curve.getPointAt(tVal)
      const tangent = curve.getTangentAt(tVal)
      const perp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
      const side = i % 2 === 0 ? 1 : -1
      const offsetDist = side * (4.5 + Math.random() * 4)
      const treePos = roadPt.clone().add(perp.multiplyScalar(offsetDist))

      const trunkH = 1.8 + Math.random() * 1.2
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.25, trunkH, 6),
        new THREE.MeshStandardMaterial({ color: 0x4a2a10 })
      )
      trunk.position.copy(treePos).add(new THREE.Vector3(0, trunkH / 2, 0))

      const foliage = new THREE.Mesh(
        new THREE.ConeGeometry(1.0 + Math.random() * 0.5, 3.2, 7),
        new THREE.MeshStandardMaterial({ color: 0x183428, roughness: 0.8 })
      )
      foliage.position.copy(treePos).add(new THREE.Vector3(0, trunkH + 1.5, 0))

      scene.add(trunk, foliage)
      treeMeshes.push({ trunk, foliage, baseAngle: Math.random() * Math.PI * 2 })
    }

    // ─── Fireflies / Night Floating Particles ───
    const fireflyCount = isMobile ? 40 : 120
    const fireflyGeo = new THREE.BufferGeometry()
    const fireflyPositions = new Float32Array(fireflyCount * 3)

    for (let i = 0; i < fireflyCount * 3; i += 3) {
      fireflyPositions[i] = (Math.random() - 0.5) * 120
      fireflyPositions[i + 1] = Math.random() * 12 + 1
      fireflyPositions[i + 2] = (Math.random() - 0.5) * 120
    }
    fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPositions, 3))
    const fireflyMat = new THREE.PointsMaterial({
      color: 0xf0c060, size: 0.35, transparent: true, opacity: 0.75,
    })
    const fireflySystem = new THREE.Points(fireflyGeo, fireflyMat)
    scene.add(fireflySystem)

    // Initial positioning — car starts placed at Delhi marker (p = 0) with camera aligned
    const initialCarPos = curve.getPointAt(0)
    const initialTangent = curve.getTangentAt(0).normalize()
    carGroup.position.copy(initialCarPos)
    carGroup.lookAt(initialCarPos.clone().add(initialTangent))

    const initialCamOffset = initialCarPos.clone().sub(initialTangent.clone().multiplyScalar(18)).add(new THREE.Vector3(0, 12, 0))
    camera.position.copy(initialCamOffset)
    camera.lookAt(initialCarPos.clone().add(new THREE.Vector3(0, 1.5, 0)))

    // ─────────────────────────────────────────────
    // Animation Loop with Smooth Camera Lerp & Curvature Banking
    // ─────────────────────────────────────────────
    let currentP = 0
    let lerpP = 0
    let animTime = 0
    let rafId: number

    const handleProgressUpdate = (e: Event) => {
      currentP = (e as CustomEvent).detail
    }
    window.addEventListener('journey-progress', handleProgressUpdate)

    const animate = () => {
      animTime += 0.016
      // Smooth lerp to scroll target progress
      lerpP += (currentP - lerpP) * 0.08
      const clampedP = Math.min(Math.max(lerpP, 0), 0.999)

      // Car Position & Tangent
      const carPos = curve.getPointAt(clampedP)
      const tangent = curve.getTangentAt(clampedP).normalize()

      carGroup.position.copy(carPos)
      const targetLook = carPos.clone().add(tangent)
      carGroup.lookAt(targetLook)

      // Calculate Banking/Curvature for Camera Roll
      const up = new THREE.Vector3(0, 1, 0)
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize()
      const curvatureBank = right.y * 0.15

      // Cinematic Camera Placement
      const camBackOffset = 18
      const camHeight = 12
      const camPosTarget = carPos.clone()
        .sub(tangent.clone().multiplyScalar(camBackOffset))
        .add(new THREE.Vector3(0, camHeight, 0))
        .add(right.clone().multiplyScalar(curvatureBank * 8))

      camera.position.lerp(camPosTarget, 0.07)
      camera.lookAt(carPos.clone().add(new THREE.Vector3(0, 1.5, 0)))

      // Camera slight bank roll on turns
      camera.rotation.z = curvatureBank * 0.5

      // Sway trees gently
      treeMeshes.forEach((t) => {
        t.foliage.rotation.z = Math.sin(animTime * 1.5 + t.baseAngle) * 0.04
      })

      // Lucknow City Lights Glow Fade-in as car approaches end
      if (clampedP > 0.82) {
        const cityAlpha = (clampedP - 0.82) / 0.18
        cityLight.intensity = cityAlpha * 5
        archMat.emissiveIntensity = 0.9 + cityAlpha * 0.8
      } else {
        cityLight.intensity = 0
      }

      // Project Car 3D position to 2D Screen coordinates for Floating Milestone Card
      const carWorldPos = carPos.clone().add(new THREE.Vector3(0, 2.5, 0))
      carWorldPos.project(camera)
      const screenX = ((carWorldPos.x + 1) * W) / 2
      const screenY = ((-carWorldPos.y + 1) * H) / 2
      setCarScreenPos({ x: screenX, y: screenY })

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    animate()

    const handleResize = () => {
      if (!containerRef.current) return
      W = containerRef.current.offsetWidth
      H = containerRef.current.offsetHeight
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      renderer.setSize(W, H)
    }
    window.addEventListener('resize', handleResize)
    window.addEventListener('orientationchange', handleResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('orientationchange', handleResize)
      window.removeEventListener('journey-progress', handleProgressUpdate)
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      renderer.dispose()
      terrainGeo.dispose()
      tubeGeo.dispose()
    }
  }, [mounted])

  const handleDotClick = useCallback((checkpointIndex: number) => {
    if (!sectionRef.current) return
    sound.playChime()
    const cp = JOURNEY_CHECKPOINTS[checkpointIndex]
    window.dispatchEvent(new CustomEvent('journey-progress', { detail: cp.p }))
  }, [])

  return (
    <section ref={sectionRef} className="relative w-full bg-[#080514]">
      {/* Viewport Pinned Container — GSAP ScrollTrigger locks this in place while scrolling */}
      <div ref={pinRef} className="relative w-full h-screen overflow-hidden flex flex-col justify-between">
        {/* Three.js Winding Highway Canvas */}
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />

        {/* Cinematic Vignette Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(4,3,10,0.85)_100%)] pointer-events-none" />

        {/* Section Header */}
        <motion.div
          className="relative z-20 pt-8 md:pt-10 text-center px-6 pointer-events-none"
          initial={{ opacity: 0, y: -20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduced ? 0 : 0.8 }}
        >
          <div className="flex items-center justify-center gap-4 mb-2">
            <div className="h-[1px] w-12 md:w-20 bg-gradient-to-r from-transparent to-[var(--gold)]" />
            <span className="section-label">our 500km road trip</span>
            <div className="h-[1px] w-12 md:w-20 bg-gradient-to-l from-transparent to-[var(--gold)]" />
          </div>
          <h2 className="font-serif text-[clamp(2.2rem,7vw,5.5rem)] text-[var(--ivory)] font-light">
            Delhi <span className="gradient-text">➔</span> Lucknow
          </h2>
          <p className="font-hand text-[var(--gold-pale)] text-[clamp(1.1rem,2.5vw,1.4rem)] mt-1">
            scroll to drive down our winding highway of memories 🚘
          </p>
        </motion.div>

        {/* ─── Floating Milestone Card (Positioned directly over the Car) ─── */}
        <AnimatePresence mode="wait">
          {activeZoneCheckpoint !== null && (
            <motion.div
              key={activeZoneCheckpoint}
              className="fixed z-40 pointer-events-none"
              style={{
                left: `${Math.max(15, Math.min(85, (carScreenPos.x / (typeof window !== 'undefined' ? window.innerWidth : 1200)) * 100))}%`,
                top: `${Math.max(18, Math.min(65, (carScreenPos.y / (typeof window !== 'undefined' ? window.innerHeight : 800)) * 100 - 18))}%`,
                transform: 'translate(-50%, -100%)',
              }}
              initial={{ opacity: 0, y: 25, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -25, scale: 0.9 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="glass px-6 py-4 rounded-3xl border border-[rgba(240,192,96,0.4)] shadow-[0_15px_45px_rgba(0,0,0,0.8),0_0_30px_rgba(240,192,96,0.25)] backdrop-blur-2xl text-center min-w-[240px] md:min-w-[280px]">
                {/* Glowing Badge Header */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(240,192,96,0.15)] border border-[rgba(240,192,96,0.3)] mb-2">
                  <span className="text-lg">{JOURNEY_CHECKPOINTS[activeZoneCheckpoint].emoji}</span>
                  <span className="font-sans text-[11px] text-[var(--gold)] tracking-widest uppercase font-semibold">
                    {JOURNEY_CHECKPOINTS[activeZoneCheckpoint].km}
                  </span>
                </div>

                <h3 className="font-serif text-lg md:text-xl text-[var(--ivory)] font-semibold mb-1">
                  {JOURNEY_CHECKPOINTS[activeZoneCheckpoint].title}
                </h3>

                <p className="font-sans text-xs md:text-sm text-[var(--ivory-dim)] leading-relaxed italic max-w-xs mx-auto">
                  &ldquo;{JOURNEY_CHECKPOINTS[activeZoneCheckpoint].description}&rdquo;
                </p>

                {/* Bottom Pointer Indicator */}
                <div className="w-3 h-3 bg-purple-950 border-r border-b border-[rgba(240,192,96,0.4)] rotate-45 mx-auto -mb-5 mt-3" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── Mini Route Progress Rail (Bottom / Right) ─── */}
        <div className="absolute bottom-8 right-6 md:right-10 z-30 flex items-center gap-4 glass px-5 py-3 rounded-full border border-[rgba(240,192,96,0.3)] shadow-[0_0_30px_rgba(0,0,0,0.6)]">
          <div className="flex flex-col items-end">
            <span className="font-sans text-[10px] text-[var(--gold)] tracking-widest uppercase font-semibold">
              Distance Driven
            </span>
            <span className="font-serif text-sm text-[var(--ivory)]">
              {Math.round(scrollProgress * 500)} km / 500 km
            </span>
          </div>

          {/* Dot rail selector */}
          <div className="flex items-center gap-2">
            {JOURNEY_CHECKPOINTS.map((cp, i) => {
              const isReached = scrollProgress >= cp.p - 0.02
              const isActive = activeCheckpoint === i

              return (
                <button
                  key={i}
                  onClick={() => handleDotClick(i)}
                  className="w-3 h-3 rounded-full transition-all duration-300 min-w-[24px] min-h-[24px] flex items-center justify-center"
                  aria-label={`Jump to ${cp.title}`}
                  data-cursor="true"
                >
                  <div
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: isActive ? '10px' : '6px',
                      height: isActive ? '10px' : '6px',
                      background: isReached ? 'var(--gold)' : 'rgba(240,192,96,0.25)',
                      boxShadow: isActive ? '0 0 10px rgba(240,192,96,0.9)' : 'none',
                    }}
                  />
                </button>
              )
            })}
          </div>
        </div>

        {/* ─── Destination Arrival Card ─── */}
        <AnimatePresence>
          {arrived && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center px-6 pointer-events-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />
              <motion.div
                className="relative glass-light max-w-lg w-full p-8 md:p-12 rounded-3xl text-center border border-[rgba(240,192,96,0.45)] shadow-[0_0_70px_rgba(240,192,96,0.4)]"
                initial={{ scale: 0.85, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              >
                <span className="text-5xl md:text-6xl block mb-4">🎉 🏡 ❤️</span>
                <span className="font-sans text-xs text-[var(--gold)] tracking-[0.3em] uppercase font-semibold block mb-2">
                  Destination Reached
                </span>
                <h3 className="font-serif text-3xl md:text-4xl text-[var(--ivory)] mb-3 font-light">
                  Welcome to Lucknow ❤️
                </h3>
                <p className="font-hand text-xl md:text-2xl text-[var(--gold-pale)] mb-8 leading-relaxed">
                  500 kilometres through hills, sunsets, and stars...
                  <br />
                  and every single meter brought me closer to you.
                </p>

                <button
                  className="btn-brush px-10 py-4 text-lg"
                  onClick={() => {
                    setArrived(false)
                  }}
                >
                  Continue Our Journey ✨
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
