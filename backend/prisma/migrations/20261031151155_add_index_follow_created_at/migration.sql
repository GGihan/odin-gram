-- CreateIndex
CREATE INDEX "Follow_targetId_createdAt_idx" ON "Follow"("targetId", "createdAt");

-- CreateIndex
CREATE INDEX "Follow_sourceId_createdAt_idx" ON "Follow"("sourceId", "createdAt");
