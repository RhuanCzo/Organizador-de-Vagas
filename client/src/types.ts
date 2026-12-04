export type Stage =
  | "CANDIDATADO" | "TRIAGEM" | "TESTE" | "ENTREVISTA"
  | "PROPOSTA" | "REJEITADO" | "SEM_RESPOSTA"

export const STAGES: { key: Stage; label: string }[] = [
  { key: "CANDIDATADO", label: "Candidatado" },
  { key: "TRIAGEM", label: "Triagem / RH" },
  { key: "TESTE", label: "Teste técnico" },
  { key: "ENTREVISTA", label: "Entrevista" },
  { key: "PROPOSTA", label: "Proposta" },
  { key: "REJEITADO", label: "Rejeitado" },
  { key: "SEM_RESPOSTA", label: "Sem resposta" },
]

export const ACTIVE: Stage[] = ["CANDIDATADO", "TRIAGEM", "TESTE", "ENTREVISTA"]
export const FOLLOW_UP_DAYS = 7

export interface Application {
  id: number
  company: string
  role: string
  appliedAt: string
  stage: Stage
  source: string | null
  workMode: string | null
  link: string | null
  salary: number | null
  recruiterName: string | null
  recruiterContact: string | null
  notes: string | null
  lastContactAt: string
}

export type ApplicationInput = Omit<Application, "id" | "lastContactAt">

export const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 864e5)
export const needsFollowUp = (a: Application) => ACTIVE.includes(a.stage) && daysSince(a.lastContactAt) >= FOLLOW_UP_DAYS
export const fmtDate = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/")
export const fmtMoney = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
