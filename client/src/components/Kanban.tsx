import { useState } from 'react'
import { STAGES, daysSince, fmtDate, fmtMoney, needsFollowUp, type Application, type Stage } from '../types'

interface Props {
  apps: Application[]
  onMove: (id: number, stage: Stage) => void
  onEdit: (a: Application) => void
  onDelete: (id: number) => void
  onContact: (id: number) => void
}

export default function Kanban({ apps, onMove, onEdit, onDelete, onContact }: Props) {
  const [over, setOver] = useState<Stage | null>(null)
  const [armed, setArmed] = useState<number | null>(null)

  const askDelete = (id: number) => {
    if (armed === id) { setArmed(null); onDelete(id); return }
    setArmed(id)
    setTimeout(() => setArmed((cur) => (cur === id ? null : cur)), 4000)
  }

  return (
    <div className="board">
      {STAGES.map((col) => {
        const items = apps.filter((a) => a.stage === col.key)
        return (
          <section
            key={col.key}
            className={`column ${over === col.key ? 'over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOver(col.key) }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => {
              e.preventDefault()
              setOver(null)
              const id = Number(e.dataTransfer.getData('text/plain'))
              const app = apps.find((a) => a.id === id)
              if (app && app.stage !== col.key) onMove(id, col.key)
            }}
          >
            <h3 className={`col-title ${col.key}`}>{col.label} <span>{items.length}</span></h3>
            {items.map((a) => (
              <article key={a.id} className="card" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', String(a.id))}>
                <strong>{a.company}</strong>
                <span className="role">{a.role}</span>
                <span className="meta">
                  {fmtDate(a.appliedAt)}{a.source ? ` · ${a.source}` : ''}{a.workMode ? ` · ${a.workMode}` : ''}
                </span>
                {a.salary && <span className="salary">{fmtMoney(a.salary)}</span>}
                {(a.recruiterName || a.recruiterContact) && (
                  <span className="meta">Contato: {[a.recruiterName, a.recruiterContact].filter(Boolean).join(' · ')}</span>
                )}
                {a.notes && <span className="notes">{a.notes}</span>}
                {needsFollowUp(a) && (
                  <button className="followup" onClick={() => onContact(a.id)} title="Zerar contador de follow-up">
                    Sem retorno há {daysSince(a.lastContactAt)} dias. Registrei contato
                  </button>
                )}
                <div className="card-actions">
                  <select value={a.stage} aria-label="Mudar etapa" onChange={(e) => onMove(a.id, e.target.value as Stage)}>
                    {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                  {a.link && <a className="btn small" href={a.link} target="_blank" rel="noopener noreferrer">Link</a>}
                  <button className="btn small" onClick={() => onEdit(a)}>Editar</button>
                  <button className={`btn small danger ${armed === a.id ? 'armed' : ''}`} onClick={() => askDelete(a.id)}>
                    {armed === a.id ? 'Confirmar' : 'Excluir'}
                  </button>
                </div>
              </article>
            ))}
            {!items.length && <p className="empty-col">Arraste vagas para cá</p>}
          </section>
        )
      })}
    </div>
  )
}
