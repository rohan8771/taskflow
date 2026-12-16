import { prisma } from "../config/prisma.ts";

export async function getDashboardCounts(userId: string) {
  const [totalProjects, totalTasks, taskStatusCounts, overdueTasks] = await Promise.all([
    prisma.project.count({ where: { userId } }),
    prisma.task.count({ where: { project: { userId } } }),
    prisma.task.groupBy({
      by: ["status"],
      where: { project: { userId } },
      _count: { _all: true }
    }),
    prisma.task.count({
      where: {
        project: { userId },
        dueDate: { lt: new Date() },
        status: { not: "DONE" }
      }
    })
  ]);

  const countForStatus = (status: string) =>
    taskStatusCounts.find((entry) => entry.status === status)?._count._all ?? 0;

  return {
    totalProjects,
    totalTasks,
    pendingTasks: countForStatus("TODO"),
    tasksInProgress: countForStatus("IN_PROGRESS"),
    completedTasks: countForStatus("DONE"),
    overdueTasks
  };
}
