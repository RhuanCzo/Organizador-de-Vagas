import { useEffect, useMemo, useState } from 'react'
import { api } from './api'
import Charts from './components/Charts'
import JobForm from './components/JobForm'
import Kanban from './components/Kanban'
import { ACTIVE, needsFollowUp, type Application, type ApplicationInput, type Stage } from './types'

export default function App() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState<{ open: boolean; editing?: Application }>({ open: false })

  const load = () => api.list().then(setApps).catch((e: Error) => setError(e.message)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const run = async (fn: () => Promise<unknown>) => {
    try { setError(''); await fn(); await load() } catch (e) { setError(e instanceof Error ? e.message : 'Erro') }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return apps
    return apps.filter((a) => [a.company, a.role, a.source, a.notes].some((v) => v?.toLowerCase().includes(q)))
  }, [apps, query])

  const stats = useMemo(() => {
    const answered = apps.filter((a) => a.stage !== 'CANDIDATADO' && a.stage !== 'SEM_RESPOSTA').length
    return [
      { label: 'Candidaturas', value: apps.length, tone: '' },
      { label: 'Em andamento', value: apps.filter((a) => ACTIVE.includes(a.stage)).length, tone: 'g' },
      { label: 'Taxa de resposta', value: apps.length ? `${Math.round((answered / apps.length) * 100)}%` : '–', tone: 'g' },
      { label: 'Rejeitadas', value: apps.filter((a) => a.stage === 'REJEITADO').length, tone: 'r' },
    ]
  }, [apps])

  const followUps = apps.filter(needsFollowUp).length

  const save = async (data: ApplicationInput) => {
    if (form.editing) await api.update(form.editing.id, data)
    else await api.create(data)
    setForm({ open: false })
    await load()
  }

  return (
    <div className="wrap">
      <header>
        <div>
          <h1>Minhas candidaturas</h1>
          <p className="sub">
            {followUps > 0 ? `${followUps} vaga(s) pedem follow-up.` : 'Tudo o que você enviou, em um só lugar.'}
          </p>
        </div>
        <button className="btn primary" onClick={() => setForm({ open: true })}>Nova vaga</button>
      </header>

      <section className="stats">
        {stats.map((s) => (
          <div key={s.label} className={`stat ${s.tone}`}><b>{s.value}</b><span>{s.label}</span></div>
        ))}
      </section>

      {error && <p className="err banner" role="alert">{error}</p>}
      {loading ? <p className="sub">Carregando…</p> : (
        <>
          <Charts apps={apps} />
          <input className="search" type="search" placeholder="Buscar por empresa, cargo ou observação" value={query} onChange={(e) => setQuery(e.target.value)} />
          <Kanban
            apps={filtered}
            onMove={(id, stage: Stage) => run(() => api.setStage(id, stage))}
            onEdit={(a) => setForm({ open: true, editing: a })}
            onDelete={(id) => run(() => api.remove(id))}
            onContact={(id) => run(() => api.markContact(id))}
          />
        </>
      )}

      {form.open && <JobForm initial={form.editing} onSave={save} onClose={() => setForm({ open: false })} />}
    </div>
  )
}
