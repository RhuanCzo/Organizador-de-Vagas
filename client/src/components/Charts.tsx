import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { STAGES, type Application } from '../types'

const GREEN = '#4a7c5d'
const RED = '#a85a56'
const NEUTRAL = '#9db3a5'

function weekStart(d: Date) {
  const x = new Date(d)
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  x.setHours(0, 0, 0, 0)
  return x
}

function weeklyData(apps: Application[], weeks = 8) {
  const start = weekStart(new Date())
  const buckets = Array.from({ length: weeks }, (_, i) => {
    const d = new Date(start)
    d.setDate(d.getDate() - 7 * (weeks - 1 - i))
    return { date: d, label: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), total: 0 }
  })
  for (const a of apps) {
    const w = weekStart(new Date(a.appliedAt.slice(0, 10) + 'T12:00:00'))
    const b = buckets.find((x) => x.date.getTime() === w.getTime())
    if (b) b.total++
  }
  return buckets
}

export default function Charts({ apps }: { apps: Application[] }) {
  const weekly = weeklyData(apps)
  const funnel = STAGES.map((s) => ({
    ...s,
    total: apps.filter((a) => a.stage === s.key).length,
  }))
  const colorOf = (k: string) => (k === 'REJEITADO' ? RED : k === 'PROPOSTA' || k === 'ENTREVISTA' ? GREEN : NEUTRAL)

  return (
    <div className="charts">
      <section className="panel">
        <h2>Candidaturas por semana</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weekly}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dde3dd" />
            <XAxis dataKey="label" tickLine={false} fontSize={12} />
            <YAxis allowDecimals={false} width={28} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip formatter={(v) => [v, 'Candidaturas']} cursor={{ fill: 'rgba(74,124,93,.08)' }} />
            <Bar dataKey="total" fill={GREEN} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="panel">
        <h2>Funil por etapa</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={funnel} layout="vertical" margin={{ left: 12 }}>
            <XAxis type="number" allowDecimals={false} hide />
            <YAxis type="category" dataKey="label" width={96} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip formatter={(v) => [v, 'Vagas']} cursor={{ fill: 'rgba(74,124,93,.08)' }} />
            <Bar dataKey="total" radius={[0, 6, 6, 0]}>
              {funnel.map((f) => <Cell key={f.key} fill={colorOf(f.key)} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>
    </div>
  )
}
