import { useCallback, useEffect, useMemo, useState } from 'react'
import Intake from './components/Intake.jsx'
import Result from './components/Result.jsx'
import Letter from './components/Letter.jsx'
import Saved from './components/Saved.jsx'
import Sources from './components/Sources.jsx'
import { DISCLAIMER } from './engine/rules.js'
import { sampleCases } from './engine/samples.js'

const STORE_KEY = 'recovery-copilot/cases/v1'

function loadCases() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (e) {
    /* storage blocked: the session still works, it just will not persist */
  }
  return []
}

function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '')
  const parts = h.split('/').filter(Boolean)
  if (!parts.length) return { view: 'start' }
  if (parts[0] === 'saved') return { view: 'saved' }
  if (parts[0] === 'sources') return { view: 'sources' }
  if (parts[0] === 'case' && parts[1]) {
    if (parts[2] === 'letter') return { view: 'letter', id: parts[1] }
    if (parts[2] === 'edit') return { view: 'edit', id: parts[1] }
    return { view: 'result', id: parts[1] }
  }
  return { view: 'start' }
}

export default function App() {
  const [cases, setCases] = useState(loadCases)
  const [route, setRoute] = useState(parseHash)

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(cases))
    } catch (e) {
      /* private mode */
    }
  }, [cases])

  const go = useCallback((hash) => {
    window.location.hash = hash
    window.scrollTo({ top: 0 })
  }, [])

  const current = useMemo(
    () => (route.id ? cases.find((c) => c.id === route.id) : null),
    [route, cases]
  )

  function saveCase(next) {
    setCases((list) => {
      const exists = list.some((c) => c.id === next.id)
      return exists ? list.map((c) => (c.id === next.id ? next : c)) : [next, ...list]
    })
  }

  function updateProgress(id, patch) {
    setCases((list) =>
      list.map((c) =>
        c.id === id
          ? {
              ...c,
              progress: {
                steps: { ...((c.progress && c.progress.steps) || {}), ...(patch.steps || {}) },
                checklist: { ...((c.progress && c.progress.checklist) || {}), ...(patch.checklist || {}) },
              },
            }
          : c
      )
    )
  }

  function deleteCase(id) {
    setCases((list) => list.filter((c) => c.id !== id))
    go('#/saved')
  }

  function createCase(facts) {
    const id = 'c' + Date.now().toString(36)
    const next = {
      id,
      sample: false,
      label: facts.label,
      createdAt: new Date().toISOString(),
      progress: { steps: {}, checklist: {} },
      facts,
    }
    saveCase(next)
    go(`#/case/${id}`)
  }

  function editCase(facts) {
    if (!current) return
    saveCase({ ...current, facts, label: facts.label || current.label })
    go(`#/case/${current.id}`)
  }

  function seedSamples() {
    const seeded = sampleCases().map((c) => ({ ...c, id: c.id + '-' + Date.now().toString(36) }))
    setCases((list) => [...seeded, ...list])
    go('#/saved')
  }

  const notFound = (
    <div className="screen">
      <h1 className="q-title">That case is not on this device</h1>
      <p className="q-help">It may have been deleted, or saved in a different browser.</p>
      <button type="button" className="btn btn-primary btn-block" onClick={() => go('#/')}>
        Start again
      </button>
    </div>
  )

  return (
    <div className="app">
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="topbar">
        <div className="topbar-inner">
          <a className="wordmark" href="#/">
            Recovery Copilot
          </a>
          {route.view !== 'saved' && cases.length > 0 && (
            <a className="toplink" href="#/saved">
              Saved ({cases.length})
            </a>
          )}
          {route.view === 'saved' && (
            <a className="toplink" href="#/">
              Home
            </a>
          )}
        </div>
      </header>

      <main className="shell" id="main">
        {route.view === 'start' && (
          <Intake onSave={createCase} onCancel={() => go('#/')} />
        )}
        {route.view === 'result' &&
          (current ? (
            <Result
              key={current.id}
              item={current}
              onProgress={(patch) => updateProgress(current.id, patch)}
              onOpenLetter={() => go(`#/case/${current.id}/letter`)}
              onEdit={() => go(`#/case/${current.id}/edit`)}
              onDelete={() => deleteCase(current.id)}
            />
          ) : (
            notFound
          ))}
        {route.view === 'letter' &&
          (current ? (
            <Letter
              item={current}
              onSaveFacts={(facts) => saveCase({ ...current, facts })}
              onBack={() => go(`#/case/${current.id}`)}
            />
          ) : (
            notFound
          ))}
        {route.view === 'edit' &&
          (current ? (
            <Intake
              initial={current.facts}
              onSave={editCase}
              onCancel={() => go(`#/case/${current.id}`)}
            />
          ) : (
            notFound
          ))}
        {route.view === 'saved' && (
          <Saved
            cases={cases}
            onOpen={(id) => go(`#/case/${id}`)}
            onNew={() => go('#/')}
            onSeed={seedSamples}
          />
        )}
        {route.view === 'sources' && <Sources onBack={() => go('#/')} />}
      </main>

      <footer className="footer">
        <p className="fine">{DISCLAIMER}</p>
        <p className="fine">
          Nothing you enter leaves this device. Rules read from Reserve Bank of India, NPCI, MHA and Consumer Affairs documents
          on 24 December 2026.{' '}
          <a href="#/sources">Where these rules come from</a>.
        </p>
      </footer>
    </div>
  )
}
