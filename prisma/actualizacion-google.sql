-- Pegar en el editor SQL de Neon sobre una base de datos ya instalada. Solo una vez.
BEGIN;

-- ===========================================================================
-- 20261229160000_google_accounts
-- ===========================================================================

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

INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "started_at", "applied_steps_count")
VALUES (gen_random_uuid()::text, '8022bf88ee08e792fe4aa7cb190b60d164e71b7ca01b346376587da447c45b54', now(), '20261229160000_google_accounts', now(), 4)
ON CONFLICT DO NOTHING;

COMMIT;
