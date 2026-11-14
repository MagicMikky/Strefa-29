ALTER TABLE "ConfirmedSlot"
  ADD COLUMN "status" TEXT NOT NULL DEFAULT 'confirmed',
  ADD COLUMN "idempotencyKey" TEXT,
  ADD COLUMN "contentHash" TEXT,
  ADD COLUMN "contactEmail" TEXT,
  ADD COLUMN "privacyNoticeVersion" TEXT,
  ADD COLUMN "confirmationEmailStatus" TEXT NOT NULL DEFAULT 'not_required',
  ADD COLUMN "confirmationEmailSentAt" TIMESTAMP(3),
  ADD COLUMN "confirmationEmailLeaseUntil" TIMESTAMP(3),
  ADD COLUMN "confirmationEmailAttempts" INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX "ConfirmedSlot_idempotencyKey_key" ON "ConfirmedSlot"("idempotencyKey");
CREATE INDEX "ConfirmedSlot_source_status_date_idx" ON "ConfirmedSlot"("source", "status", "date");

ALTER TABLE "ConfirmedSlot"
  ADD CONSTRAINT "ConfirmedSlot_status_check" CHECK ("status" IN ('pending', 'confirmed', 'rejected', 'cancelled')),
  ADD CONSTRAINT "ConfirmedSlot_email_status_check" CHECK ("confirmationEmailStatus" IN ('not_required', 'pending', 'sending', 'sent', 'failed'));
