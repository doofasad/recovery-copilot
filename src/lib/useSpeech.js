// The browser's own speech recognition. No key, no service, no audio leaves
// the page beyond whatever the browser itself sends to its speech engine.
// Where the browser has no speech recognition, supported is false and the
// button is simply not rendered.

import { useCallback, useEffect, useRef, useState } from 'react'

function ctor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export function useSpeech(onFinal) {
  const [supported] = useState(() => !!ctor())
  const [listening, setListening] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const recRef = useRef(null)
  const finalRef = useRef('')
  const interimRef = useRef('')
  const cbRef = useRef(onFinal)
  cbRef.current = onFinal

  const stop = useCallback(() => {
    try {
      if (recRef.current) recRef.current.stop()
    } catch (e) {
      /* already stopped */
    }
  }, [])

  const start = useCallback(() => {
    const Ctor = ctor()
    if (!Ctor) return
    try {
      if (recRef.current) recRef.current.abort()
    } catch (e) {
      /* ignore */
    }
    const rec = new Ctor()
    rec.lang = 'en-IN'
    rec.continuous = false
    rec.interimResults = true
    rec.maxAlternatives = 1
    finalRef.current = ''
    interimRef.current = ''
    setText('')
    setError('')

    rec.onresult = (e) => {
      let all = ''
      for (let i = 0; i < e.results.length; i += 1) {
        all += e.results[i][0].transcript + ' '
        if (e.results[i].isFinal) finalRef.current += e.results[i][0].transcript + ' '
      }
      interimRef.current = all.trim()
      setText(all.trim())
    }
    rec.onerror = (e) => {
      setListening(false)
      if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed')) {
        setError('The microphone is blocked. You can still pick an answer.')
      } else if (e && e.error === 'no-speech') {
        setError('We did not hear anything. Try again, or pick an answer.')
      } else {
        setError('Voice did not work here. Pick an answer instead.')
      }
    }
    rec.onend = () => {
      setListening(false)
      const heard = (finalRef.current || interimRef.current || '').trim()
      if (heard) cbRef.current && cbRef.current(heard)
    }

    recRef.current = rec
    try {
      rec.start()
      setListening(true)
    } catch (e) {
      setError('Voice did not start. Pick an answer instead.')
    }
  }, [])

  useEffect(
    () => () => {
      try {
        if (recRef.current) recRef.current.abort()
      } catch (e) {
        /* ignore */
      }
    },
    []
  )

  return { supported, listening, text, error, start, stop }
}
