-- CreateEnum
CREATE TYPE "Stage" AS ENUM ('CANDIDATADO', 'TRIAGEM', 'TESTE', 'ENTREVISTA', 'PROPOSTA', 'REJEITADO', 'SEM_RESPOSTA');

-- CreateTable
CREATE TABLE "Application" (
    "id" SERIAL NOT NULL,
    "company" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "appliedAt" TIMESTAMP(3) NOT NULL,
    "stage" "Stage" NOT NULL DEFAULT 'CANDIDATADO',
    "source" TEXT,
    "workMode" TEXT,
    "link" TEXT,
    "salary" INTEGER,
    "recruiterName" TEXT,
    "recruiterContact" TEXT,
    "notes" TEXT,
    "lastContactAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Application_stage_idx" ON "Application"("stage");

-- CreateIndex
CREATE INDEX "Application_appliedAt_idx" ON "Application"("appliedAt");
