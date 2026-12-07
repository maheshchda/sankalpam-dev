'use client'

import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'

/**
 * A mic button that turns a spoken name into text, for people who find typing hard.
 * Uses the browser's own speech recognition (Chrome, Edge, Safari). Where the browser
 * has none (Firefox), the button is not shown: the phone keyboard's mic still works.
 * Note: Chrome sends the audio to Google's speech service to turn it into text.
 */

type Recognition = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  abort: () => void
  onresult: ((e: any) => void) | null
  onerror: ((e: any) => void) | null
  onend: (() => void) | null
}

function recognitionClass(): (new () => Recognition) | null {
  if (typeof window === 'undefined') return null
  const w = window as any
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}

/** "ramesh kumar." -> "Ramesh Kumar" */
export function cleanSpokenName(raw: string): string {
  const t = raw.replace(/[.,!?।]+$/, '').replace(/\s+/g, ' ').trim()
  if (!t || t !== t.toLowerCase()) return t
  return t
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

interface VoiceInputButtonProps {
  onText: (text: string) => void
  onError?: (message: string) => void
  /** Who is being spoken about, for screen readers ("Speak your father's name") */
  label?: string
  lang?: string
}

export default function VoiceInputButton({ onText, onError, label = 'Speak the name', lang = 'en-IN' }: VoiceInputButtonProps) {
  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const recRef = useRef<Recognition | null>(null)

  useEffect(() => {
    setSupported(!!recognitionClass())
    return () => recRef.current?.abort()
  }, [])

  if (!supported) return null

  const toggle = () => {
    if (listening) {
      recRef.current?.abort()
      setListening(false)
      return
    }
    const R = recognitionClass()
    if (!R) return
    onError?.('')
    const rec = new R()
    rec.lang = lang
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (e: any) => {
      const text = cleanSpokenName(e?.results?.[0]?.[0]?.transcript || '')
      if (text) onText(text)
    }
    rec.onerror = (e: any) => {
      if (e?.error === 'aborted') return
      onError?.(
        e?.error === 'not-allowed' || e?.error === 'service-not-allowed'
          ? 'The microphone is blocked for this site. Please type the name.'
          : 'Could not hear the name clearly. Please try again, or type it.',
      )
    }
    rec.onend = () => setListening(false)
    recRef.current = rec
    try {
      rec.start()
      setListening(true)
    } catch {
      setListening(false)
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={listening}
      aria-label={listening ? 'Stop listening' : label}
      title={listening ? 'Stop listening' : label}
      className={`inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center gap-2 rounded-[10px] border-2 px-3 font-semibold touch-manipulation transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 ${
        listening
          ? 'border-red-500 bg-red-50 text-red-700'
          : 'border-gold-500/70 bg-white text-sacred-700 hover:bg-cream-100'
      }`}
    >
      {listening ? <Square className="h-5 w-5" aria-hidden="true" /> : <Mic className="h-5 w-5" aria-hidden="true" />}
      <span className="hidden sm:inline">{listening ? 'Listening…' : 'Speak'}</span>
    </button>
  )
}
