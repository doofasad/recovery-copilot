import { useEffect, useRef, useState } from 'react'
import { useT } from '../i18n/index.js'

export default function CopyButton({ text, label, className = 'btn btn-sm' }) {
  const { t } = useT()
  const [state, setState] = useState('idle')
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    let ok = false
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
        ok = true
      }
    } catch (e) {
      ok = false
    }
    if (!ok) {
      // Fallback for browsers that block the async clipboard.
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.top = '-1000px'
      document.body.appendChild(ta)
      ta.select()
      try {
        ok = document.execCommand('copy')
      } catch (e) {
        ok = false
      }
      document.body.removeChild(ta)
    }
    setState(ok ? 'done' : 'fail')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2200)
  }

  return (
    <>
      <button type="button" className={className} onClick={copy}>
        {state === 'done' ? t('res.copied') : state === 'fail' ? t('res.copyFail') : label || t('res.copy')}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'done' ? t('res.copied') : ''}
      </span>
    </>
  )
}
