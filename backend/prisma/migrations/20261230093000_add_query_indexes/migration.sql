-- CreateIndex
CREATE INDEX "jobs_categoryKey_type_idx" ON "jobs"("categoryKey", "type");

-- CreateIndex
CREATE INDEX "jobs_isClosed_idx" ON "jobs"("isClosed");

-- CreateIndex
CREATE INDEX "jobs_companyId_idx" ON "jobs"("companyId");

-- CreateIndex
CREATE INDEX "applications_userId_idx" ON "applications"("userId");

-- CreateIndex
CREATE INDEX "applications_jobId_stage_idx" ON "applications"("jobId", "stage");
