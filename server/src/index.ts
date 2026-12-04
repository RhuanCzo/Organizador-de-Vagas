import "dotenv/config"
import express, { type NextFunction, type Request, type Response } from "express"
import cors from "cors"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient, Stage } from "./generated/prisma/client"
import { z, ZodError } from "zod"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })
const app = express()
const origins = process.env.CORS_ORIGIN?.split(",").map((o) => o.trim())
app.use(cors(origins ? { origin: origins } : undefined))
app.use(express.json())

const text = (max: number) => z.string().trim().max(max).nullish()

const applicationSchema = z.object({
  company: z.string().trim().min(1).max(80),
  role: z.string().trim().min(1).max(80),
  appliedAt: z.coerce.date(),
  stage: z.nativeEnum(Stage).optional(),
  source: text(40),
  workMode: text(20),
  link: z.string().url().nullish(),
  salary: z.number().int().positive().nullish(),
  recruiterName: text(80),
  recruiterContact: text(120),
  notes: text(800),
})

const idParam = (req: Request) => z.coerce.number().int().parse(req.params.id)
const handle =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next)

app.get("/health", (_req, res) => res.json({ ok: true }))

app.get("/api/applications", handle(async (_req, res) => {
  res.json(await prisma.application.findMany({ orderBy: { appliedAt: "desc" } }))
}))

app.post("/api/applications", handle(async (req, res) => {
  const data = applicationSchema.parse(req.body)
  res.status(201).json(await prisma.application.create({ data }))
}))

app.put("/api/applications/:id", handle(async (req, res) => {
  const id = idParam(req)
  const data = applicationSchema.parse(req.body)
  const current = await prisma.application.findUniqueOrThrow({ where: { id } })
  const stageChanged = data.stage && data.stage !== current.stage
  res.json(
    await prisma.application.update({
      where: { id },
      data: { ...data, ...(stageChanged ? { lastContactAt: new Date() } : {}) },
    }),
  )
}))

app.patch("/api/applications/:id/stage", handle(async (req, res) => {
  const { stage } = z.object({ stage: z.nativeEnum(Stage) }).parse(req.body)
  res.json(
    await prisma.application.update({
      where: { id: idParam(req) },
      data: { stage, lastContactAt: new Date() },
    }),
  )
}))

app.patch("/api/applications/:id/contact", handle(async (req, res) => {
  res.json(
    await prisma.application.update({
      where: { id: idParam(req) },
      data: { lastContactAt: new Date() },
    }),
  )
}))

app.delete("/api/applications/:id", handle(async (req, res) => {
  await prisma.application.delete({ where: { id: idParam(req) } })
  res.status(204).end()
}))

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: err.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") })
  }
  if (typeof err === "object" && err && "code" in err && err.code === "P2025") {
    return res.status(404).json({ error: "Vaga não encontrada" })
  }
  console.error(err)
  res.status(500).json({ error: "Erro interno" })
})

const port = Number(process.env.PORT ?? 3333)
app.listen(port, () => console.log(`API rodando em http://localhost:${port}`))