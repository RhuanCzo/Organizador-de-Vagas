import { useState, type FormEvent } from 'react'
import { STAGES, type Application, type ApplicationInput, type Stage } from '../types'

interface Props {
  initial?: Application
  onSave: (data: ApplicationInput) => Promise<void>
  onClose: () => void
}

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const orNull = (s: string) => (s.trim() ? s.trim() : null)

export default function JobForm({ initial, onSave, onClose }: Props) {
  const [f, setF] = useState({
    company: initial?.company ?? '',
    role: initial?.role ?? '',
    appliedAt: initial?.appliedAt.slice(0, 10) ?? today(),
    stage: (initial?.stage ?? 'CANDIDATADO') as Stage,
    source: initial?.source ?? '',
    workMode: initial?.workMode ?? '',
    link: initial?.link ?? '',
    salary: initial?.salary ? String(initial.salary) : '',
    recruiterName: initial?.recruiterName ?? '',
    recruiterContact: initial?.recruiterContact ?? '',
    notes: initial?.notes ?? '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!f.company.trim() || !f.role.trim()) return setError('Preencha empresa e cargo.')
    const salary = f.salary ? Number(f.salary) : null
    if (salary !== null && (!Number.isFinite(salary) || salary <= 0)) return setError('Informe o salário como número inteiro, ex.: 3500.')
    setSaving(true)
    try {
      await onSave({
        company: f.company.trim(), role: f.role.trim(), appliedAt: f.appliedAt, stage: f.stage,
        source: orNull(f.source), workMode: orNull(f.workMode), link: orNull(f.link),
        salary: salary ? Math.round(salary) : null,
        recruiterName: orNull(f.recruiterName), recruiterContact: orNull(f.recruiterContact), notes: orNull(f.notes),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.')
      setSaving(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{initial ? 'Editar vaga' : 'Nova vaga'}</h2>
        <div className="grid2">
          <label>Empresa *<input value={f.company} onChange={set('company')} maxLength={80} autoFocus /></label>
          <label>Cargo *<input value={f.role} onChange={set('role')} maxLength={80} placeholder="Desenvolvedor Júnior" /></label>
          <label>Data da candidatura *<input type="date" value={f.appliedAt} onChange={set('appliedAt')} required /></label>
          <label>Etapa
            <select value={f.stage} onChange={set('stage')}>
              {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </label>
          <label>Salário (R$/mês)<input inputMode="numeric" value={f.salary} onChange={set('salary')} placeholder="3500" /></label>
          <label>Modelo
            <select value={f.workMode} onChange={set('workMode')}>
              <option value="">—</option><option>Remoto</option><option>Híbrido</option><option>Presencial</option>
            </select>
          </label>
          <label>Plataforma<input value={f.source} onChange={set('source')} maxLength={40} placeholder="LinkedIn, Gupy, indicação…" /></label>
          <label>Link da vaga<input type="url" value={f.link} onChange={set('link')} placeholder="https://" /></label>
          <label>Recrutador(a)<input value={f.recruiterName} onChange={set('recruiterName')} maxLength={80} /></label>
          <label>Contato (e-mail ou LinkedIn)<input value={f.recruiterContact} onChange={set('recruiterContact')} maxLength={120} /></label>
        </div>
        <label>Observações<textarea value={f.notes} onChange={set('notes')} maxLength={800} /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" disabled={saving}>{saving ? 'Salvando…' : 'Salvar vaga'}</button>
        </div>
      </form>
    </div>
  )
}
