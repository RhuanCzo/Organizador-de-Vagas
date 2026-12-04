import type { Application, ApplicationInput, Stage } from "./types"

const BASE = import.meta.env.VITE_API_URL ?? ""

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(BASE + "/api" + url, { headers: { "Content-Type": "application/json" }, ...init })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? "Algo deu errado. Tente novamente.")
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

const send = (method: string, body?: unknown): RequestInit => ({ method, body: body ? JSON.stringify(body) : undefined })

export const api = {
  list: () => request<Application[]>("/applications"),
  create: (d: ApplicationInput) => request<Application>("/applications", send("POST", d)),
  update: (id: number, d: ApplicationInput) => request<Application>(`/applications/${id}`, send("PUT", d)),
  setStage: (id: number, stage: Stage) => request<Application>(`/applications/${id}/stage`, send("PATCH", { stage })),
  markContact: (id: number) => request<Application>(`/applications/${id}/contact`, send("PATCH")),
  remove: (id: number) => request<void>(`/applications/${id}`, send("DELETE")),
}