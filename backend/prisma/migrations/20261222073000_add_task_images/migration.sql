-- CreateTable
CREATE TABLE "task_images" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "storage_key" TEXT NOT NULL,

    CONSTRAINT "task_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "task_images_storage_key_key" ON "task_images"("storage_key");

-- CreateIndex
CREATE INDEX "idx_task_images_task" ON "task_images"("task_id");

-- AddForeignKey
ALTER TABLE "task_images" ADD CONSTRAINT "task_images_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
