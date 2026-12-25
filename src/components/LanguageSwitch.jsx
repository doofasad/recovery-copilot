import { LANGS, useT } from '../i18n/index.js'

// The language switch. Always visible, never more than three taps away, and it
// says each language in its own script so someone who cannot read English can
// still find theirs.

export default function LanguageSwitch({ compact }) {
  const { lang, setLang, t } = useT()
  return (
    <div className={`langs${compact ? ' langs-compact' : ''}`} role="group" aria-label={t('lang.label')}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          className={`lang${lang === l.id ? ' on' : ''}`}
          aria-pressed={lang === l.id}
          lang={l.id}
          onClick={() => setLang(l.id)}
        >
          {l.name}
        </button>
      ))}
    </div>
  )
}
