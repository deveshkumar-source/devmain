'use client'
import { useState, useEffect } from 'react'
import { LOVE_DATE } from '@/lib/config'

interface TimeElapsed {
  years: number
  months: number
  days: number
  hours: number
  minutes: number
  seconds: number
  totalDays: number
}

export function useLoveTimer(): TimeElapsed {
  const [time, setTime] = useState<TimeElapsed>({
    years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, totalDays: 0,
  })

  useEffect(() => {
    function calculate() {
      const now = new Date()
      const start = new Date(LOVE_DATE)

      // Guard: if the love date is in the future, show zeros
      if (now < start) {
        setTime({ years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, totalDays: 0 })
        return
      }

      // --- Calendar-accurate years/months/days ---
      let years = now.getFullYear() - start.getFullYear()
      let months = now.getMonth() - start.getMonth()
      let days = now.getDate() - start.getDate()

      if (days < 0) {
        months--
        const daysInPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate()
        days += daysInPrevMonth
      }
      if (months < 0) {
        years--
        months += 12
      }

      // --- Elapsed hours/minutes/seconds from total diff ---
      // This is the correct "elapsed duration" calculation, not wall-clock time.
      // Compute from the total milliseconds remaining after subtracting full days.
      const totalMs = now.getTime() - start.getTime()
      const totalDays = Math.floor(totalMs / (1000 * 60 * 60 * 24))
      const remainderMs = totalMs - totalDays * (1000 * 60 * 60 * 24)

      const hours = Math.floor(remainderMs / (1000 * 60 * 60))
      const minutes = Math.floor((remainderMs % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((remainderMs % (1000 * 60)) / 1000)

      setTime({
        years: Math.max(0, years),
        months: Math.max(0, months),
        days: Math.max(0, days),
        hours: Math.max(0, hours),
        minutes: Math.max(0, minutes),
        seconds: Math.max(0, seconds),
        totalDays: Math.max(0, totalDays),
      })
    }

    calculate()
    const interval = setInterval(calculate, 1000)
    return () => clearInterval(interval)
  }, [])

  return time
}
