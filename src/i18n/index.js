// Three languages, English first. A key missing from a dictionary falls back
// to English, then to the English text the engine passed in, so a gap can
// never leave a blank screen in front of someone who is already frightened.

import { createContext, useContext } from 'react'
import en from './en.js'
import ta from './ta.js'
import hi from './hi.js'

export const LANGS = [
  { id: 'en', name: 'English' },
  { id: 'ta', name: 'தமிழ்' },
  { id: 'hi', name: 'हिन्दी' },
]

export const DICTS = { en, ta, hi }
const KEY = 'recovery-copilot/lang/v1'

export function loadLang() {
  try {
    const v = localStorage.getItem(KEY)
    if (v && DICTS[v]) return v
  } catch (e) {
    /* storage blocked */
  }
  return 'en'
}

export function saveLang(id) {
  try {
    localStorage.setItem(KEY, id)
  } catch (e) {
    /* storage blocked */
  }
}

export function interpolate(s, params) {
  if (!params) return s
  return s.replace(/\{(\w+)\}/g, (m, k) =>
    params[k] === undefined || params[k] === null ? m : String(params[k])
  )
}

export function translate(lang, key, params, fallback) {
  const d = DICTS[lang] || en
  let s = d[key]
  if (s === undefined) s = en[key]
  if (s === undefined) s = fallback
  if (s === undefined) return key
  return interpolate(s, params)
}

export const LangContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (k, p, f) => translate('en', k, p, f),
})

export function useT() {
  return useContext(LangContext)
}
