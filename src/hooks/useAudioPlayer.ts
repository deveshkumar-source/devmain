'use client'
import { useState, useRef, useCallback, useEffect } from 'react'
import { SONGS } from '@/lib/config'

interface AudioState {
  isPlaying: boolean
  currentIndex: number
  volume: number
  progress: number
  duration: number
  isShuffle: boolean
}

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  // Always-current refs for use inside event listeners (avoids stale closures)
  const currentIndexRef = useRef(0)
  const isShuffleRef = useRef(false)
  const isPlayingRef = useRef(false)

  const [state, setState] = useState<AudioState>({
    isPlaying: false,
    currentIndex: 0,
    volume: 0.7,
    progress: 0,
    duration: 0,
    isShuffle: false,
  })

  // Keep refs in sync with state so event listeners always see fresh values
  useEffect(() => { currentIndexRef.current = state.currentIndex }, [state.currentIndex])
  useEffect(() => { isShuffleRef.current = state.isShuffle }, [state.isShuffle])
  useEffect(() => { isPlayingRef.current = state.isPlaying }, [state.isPlaying])

  const loadSong = useCallback((index: number) => {
    const audio = audioRef.current
    if (!audio || !SONGS[index]) return
    audio.src = SONGS[index].file
    audio.load()
  }, [])

  // playNextImmediate uses refs so it's safe to call from event listeners
  const playNextImmediate = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    const next = isShuffleRef.current
      ? Math.floor(Math.random() * SONGS.length)
      : (currentIndexRef.current + 1) % SONGS.length
    currentIndexRef.current = next
    audio.src = SONGS[next].file
    audio.load()
    audio.play().catch(() => {})
    setState(s => ({ ...s, currentIndex: next, isPlaying: true }))
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const audio = new Audio()
    audio.volume = 0.7
    audio.crossOrigin = 'anonymous'
    // Silently swallow media errors (missing/corrupt mp3 files) — no UI break
    audio.addEventListener('error', () => {})
    audioRef.current = audio

    audio.addEventListener('timeupdate', () => {
      setState(s => ({
        ...s,
        progress: audio.duration ? audio.currentTime / audio.duration : 0,
        duration: audio.duration || 0,
      }))
    })

    // Use playNextImmediate here — reads from refs, never stale
    audio.addEventListener('ended', () => {
      playNextImmediate()
    })

    return () => {
      audio.pause()
      audio.src = ''
      audio.removeEventListener('error', () => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const play = useCallback((index?: number) => {
    const audio = audioRef.current
    if (!audio) return
    const idx = index !== undefined ? index : currentIndexRef.current

    // If switching to a different track, load it first
    if (index !== undefined && index !== currentIndexRef.current) {
      currentIndexRef.current = idx
      audio.src = SONGS[idx].file
      audio.load()
      audio.play().catch(() => {})
    } else {
      // Same track or resuming — ensure src is set
      if (!audio.src || audio.src === window.location.href) {
        audio.src = SONGS[idx].file
        audio.load()
      }
      audio.play().catch(() => {})
    }
    setState(s => ({ ...s, currentIndex: idx, isPlaying: true }))
  }, [])

  const pause = useCallback(() => {
    audioRef.current?.pause()
    setState(s => ({ ...s, isPlaying: false }))
  }, [])

  const toggle = useCallback(() => {
    if (isPlayingRef.current) pause()
    else play()
  }, [play, pause])

  const playNext = useCallback(() => {
    const next = isShuffleRef.current
      ? Math.floor(Math.random() * SONGS.length)
      : (currentIndexRef.current + 1) % SONGS.length
    currentIndexRef.current = next
    loadSong(next)
    setState(s => ({ ...s, currentIndex: next }))
    audioRef.current?.play().catch(() => {})
    setState(s => ({ ...s, isPlaying: true }))
  }, [loadSong])

  const playPrev = useCallback(() => {
    const prev = (currentIndexRef.current - 1 + SONGS.length) % SONGS.length
    currentIndexRef.current = prev
    loadSong(prev)
    setState(s => ({ ...s, currentIndex: prev }))
    audioRef.current?.play().catch(() => {})
    setState(s => ({ ...s, isPlaying: true }))
  }, [loadSong])

  const setVolume = useCallback((v: number) => {
    if (audioRef.current) audioRef.current.volume = v
    setState(s => ({ ...s, volume: v }))
  }, [])

  const seek = useCallback((p: number) => {
    const audio = audioRef.current
    if (!audio || !audio.duration) return
    audio.currentTime = p * audio.duration
  }, [])

  const toggleShuffle = useCallback(() => {
    setState(s => {
      isShuffleRef.current = !s.isShuffle
      return { ...s, isShuffle: !s.isShuffle }
    })
  }, [])

  return {
    ...state,
    songs: SONGS,
    play,
    pause,
    toggle,
    playNext,
    playPrev,
    setVolume,
    seek,
    toggleShuffle,
    audioRef,
  }
}
