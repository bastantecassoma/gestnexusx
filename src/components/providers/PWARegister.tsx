'use client'

import { useEffect } from 'react'

export function PWARegister() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return
    // Register SW for offline/desktop PWA support (works in Electron too)
    const register = async () => {
      try {
        await navigator.serviceWorker.register('/sw.js', { scope: '/' })
      } catch {
        // ignore registration failures (e.g. non-https dev without localhost)
      }
    }
    register()
  }, [])

  return null
}
