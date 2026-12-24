import { useCallback, useEffect, useMemo, useState } from 'react'
import CaseList from './components/CaseList.jsx'
import CaseView from './components/CaseView.jsx'
import Intake from './components/Intake.jsx'
import Sources from './components/Sources.jsx'
import { DISCLAIMER } from './engine/rules.js'
import { sampleCases } from './engine/samples.js'

const STORE_KEY = 'recovery-copilot/cases/v1'

function loadCases() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length) return parsed
    }
  } catch (e) {
    /* storage blocked: fall through to samples */
  }
  return sampleCases()
}

function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '')
  const parts = h.split('/').filter(Boolean)
  if (!parts.length) return { view: 'cases' }
  if (parts[0] === 'new') return { view: 'new' }
  if (parts[0] === 'sources') return { view: 'sources' }
  if (parts[0] === 'case' && parts[1]) return { view: 'case', id: parts[1], tab: parts[2] || 'route' }
  return { view: 'cases' }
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
      /* private mode: the session still works, it just will not persist */
    }
  }, [cases])

  const go = useCallback((hash) => {
    window.location.hash = hash
    window.scrollTo({ top: 0 })
  }, [])

  const current = useMemo(
    () => (route.view === 'case' ? cases.find((c) => c.id === route.id) : null),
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
                steps: { ...(c.progress?.steps || {}), ...(patch.steps || {}) },
                checklist: { ...(c.progress?.checklist || {}), ...(patch.checklist || {}) },
              },
            }
          : c
      )
    )
  }

  function deleteCase(id) {
    setCases((list) => list.filter((c) => c.id !== id))
    go('#/cases')
  }

  function createCase(facts) {
    const id = 'c' + Date.now().toString(36)
    const label = facts.label || facts.story?.slice(0, 60) || 'New case'
    const next = {
      id,
      sample: false,
      label: label.length > 60 ? label.slice(0, 57) + '...' : label,
      createdAt: new Date().toISOString(),
      progress: { steps: {}, checklist: {} },
      facts,
    }
    saveCase(next)
    go(`#/case/${id}/route`)
  }

  return (
    <div className="app">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="wordmark" href="#/cases">
            <span className="mark" aria-hidden="true">
              RC
            </span>
            <span>
              Recovery Copilot
              <small>Fraud recovery routes for India</small>
            </span>
          </a>
          <nav className="nav" aria-label="Main">
            <button
              type="button"
              onClick={() => go('#/cases')}
              aria-current={route.view === 'cases' || route.view === 'case' ? 'page' : undefined}
            >
              Cases
            </button>
            <button type="button" onClick={() => go('#/new')} aria-current={route.view === 'new' ? 'page' : undefined}>
              New case
            </button>
            <button
              type="button"
              onClick={() => go('#/sources')}
              aria-current={route.view === 'sources' ? 'page' : undefined}
            >
              Sources
            </button>
          </nav>
        </div>
      </header>

      <main className="shell" id="main">
        {route.view === 'cases' && (
          <CaseList cases={cases} onOpen={(id) => go(`#/case/${id}/route`)} onNew={() => go('#/new')} />
        )}
        {route.view === 'new' && <Intake onSave={createCase} onCancel={() => go('#/cases')} />}
        {route.view === 'case' &&
          (current ? (
            <CaseView
              key={current.id}
              item={current}
              tab={route.tab}
              onTab={(tab) => go(`#/case/${current.id}/${tab}`)}
              onBack={() => go('#/cases')}
              onDelete={() => deleteCase(current.id)}
              onProgress={(patch) => updateProgress(current.id, patch)}
              onEdit={() => go(`#/case/${current.id}/facts`)}
              onSaveFacts={(facts) => saveCase({ ...current, facts, label: facts.label || current.label })}
            />
          ) : (
            <div className="card">
              <h2>Case not found</h2>
              <p className="muted">It may have been deleted from this browser.</p>
              <button className="btn" type="button" onClick={() => go('#/cases')}>
                Back to cases
              </button>
            </div>
          ))}
        {route.view === 'sources' && <Sources onBack={() => go('#/cases')} />}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <strong>Not legal advice.</strong> {DISCLAIMER}
          </div>
          <div>
            Rules read from Reserve Bank of India, NPCI, MCA and NCRP documents on 24 December 2026. Every rule used is listed
            on the <a href="#/sources">Sources</a> page with its circular number and a link.
          </div>
        </div>
      </footer>
    </div>
  )
}
