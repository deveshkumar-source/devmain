'use client'
import dynamic from 'next/dynamic'
import { useState } from 'react'

// Loading screen (eager)
import LoadingScreen from '@/components/ui/LoadingScreen'
import SmoothScroll from '@/components/layout/SmoothScroll'

// All sections (lazy loaded for performance)
const CustomCursor = dynamic(() => import('@/components/layout/CustomCursor'), { ssr: false })
const VinylPlayer = dynamic(() => import('@/components/ui/VinylPlayer'), { ssr: false })

const LandingSection = dynamic(() => import('@/components/sections/LandingSection'), { ssr: false })
const LoveTimerSection = dynamic(() => import('@/components/sections/LoveTimerSection'), { ssr: false })
const PaperAirplaneSection = dynamic(() => import('@/components/sections/PaperAirplaneSection'), { ssr: false })
const LoveLetterSection = dynamic(() => import('@/components/sections/LoveLetterSection'), { ssr: false })
const IfWeWereAPaintingSection = dynamic(() => import('@/components/sections/IfWeWereAPaintingSection'), { ssr: false })
const PhotoGallerySection = dynamic(() => import('@/components/sections/PhotoGallerySection'), { ssr: false })
const MomoSection = dynamic(() => import('@/components/sections/MomoSection'), { ssr: false })
const WhyILoveYouSection = dynamic(() => import('@/components/sections/WhyILoveYouSection'), { ssr: false })
const LoveQuizSection = dynamic(() => import('@/components/sections/LoveQuizSection'), { ssr: false })
const TimelineSection = dynamic(() => import('@/components/sections/TimelineSection'), { ssr: false })
const LoveMeterSection = dynamic(() => import('@/components/sections/LoveMeterSection'), { ssr: false })
const FutureDreamsSection = dynamic(() => import('@/components/sections/FutureDreamsSection'), { ssr: false })
const OpenWhenSection = dynamic(() => import('@/components/sections/OpenWhenSection'), { ssr: false })
const ComplimentMachineSection = dynamic(() => import('@/components/sections/ComplimentMachineSection'), { ssr: false })
const EndingSection = dynamic(() => import('@/components/sections/EndingSection'), { ssr: false })

export default function Home() {
  const [loaded, setLoaded] = useState(false)
  const [started, setStarted] = useState(false)

  return (
    <>
      {/* Loading screen */}
      {!loaded && (
        <LoadingScreen onComplete={() => setLoaded(true)} />
      )}

      {/* Main experience */}
      {loaded && (
        <>
          <CustomCursor />
          <VinylPlayer />
          <SmoothScroll>
            <main>
              {/* 01 — Landing */}
              <LandingSection onBegin={() => setStarted(true)} />

              {/* 02 — Love Timer */}
              <LoveTimerSection />

              {/* 03 — Paper Airplane Journey */}
              <PaperAirplaneSection />

              {/* 04 — Love Letter */}
              <LoveLetterSection />

              {/* 05 — If We Were A Painting */}
              <IfWeWereAPaintingSection />

              {/* 06 — Photo Gallery */}
              <PhotoGallerySection />

              {/* 07 — Momo Section */}
              <MomoSection />

              {/* 08 — Why I Love You */}
              <WhyILoveYouSection />

              {/* 11 — Love Quiz */}
              <LoveQuizSection />

              {/* 12 — Timeline */}
              <TimelineSection />

              {/* 13 — Future Dreams */}
              <FutureDreamsSection />

              {/* 14 — Love Meter */}
              <LoveMeterSection />

              {/* 14 — Open When */}
              <OpenWhenSection />

              {/* 15 — Compliment Machine */}
              <ComplimentMachineSection />

              {/* 16 — Grand Ending */}
              <EndingSection />
            </main>
          </SmoothScroll>
        </>
      )}
    </>
  )
}
