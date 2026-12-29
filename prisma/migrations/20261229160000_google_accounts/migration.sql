-- Inicio de sesion con Google. Solo anade: no modifica datos existentes.
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'MEMBER_ACCESS_UNLINKED';

CREATE TABLE "GoogleAccount" (
    "memberId" UUID NOT NULL,
    "googleSub" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "linkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GoogleAccount_pkey" PRIMARY KEY ("memberId")
);

CREATE UNIQUE INDEX "GoogleAccount_googleSub_key" ON "GoogleAccount"("googleSub");

ALTER TABLE "GoogleAccount" ADD CONSTRAINT "GoogleAccount_memberId_fkey"
    FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;
