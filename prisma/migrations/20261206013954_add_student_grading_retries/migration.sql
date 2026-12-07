-- 添加逐题批改错误类型。
ALTER TABLE "StudentAnswer" ADD COLUMN "gradingErrorCode" TEXT;

-- 仅追加列，保留原有批次、答案及外键关系。
ALTER TABLE "StudentSubmission" ADD COLUMN "gradingRetryCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "StudentSubmission" ADD COLUMN "nextGradingRetryAt" DATETIME;
CREATE INDEX "StudentSubmission_status_nextGradingRetryAt_idx" ON "StudentSubmission"("status", "nextGradingRetryAt");
