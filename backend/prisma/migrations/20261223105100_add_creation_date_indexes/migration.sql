-- CreateIndex
CREATE INDEX "idx_projects_user_created_at" ON "projects"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "idx_tasks_project_created_at" ON "tasks"("project_id", "created_at");

-- CreateIndex
CREATE INDEX "idx_tasks_created_at" ON "tasks"("created_at");
