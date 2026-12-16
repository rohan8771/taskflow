import { prisma } from "../config/prisma.ts";

const taskStatuses = ["TODO", "IN_PROGRESS", "DONE"] as const;
const taskPriorities = ["LOW", "MEDIUM", "HIGH"] as const;

export async function getTaskSummary(userId: string) {
  const [statusCounts, priorityCounts] = await Promise.all([
    prisma.task.groupBy({
      by: ["status"],
      where: { project: { userId } },
      _count: { _all: true }
    }),
    prisma.task.groupBy({
      by: ["priority"],
      where: { project: { userId } },
      _count: { _all: true }
    })
  ]);

  return {
    tasksByStatus: taskStatuses.map((status) => ({
      status,
      count: statusCounts.find((entry) => entry.status === status)?._count._all ?? 0
    })),
    tasksByPriority: taskPriorities.map((priority) => ({
      priority,
      count: priorityCounts.find((entry) => entry.priority === priority)?._count._all ?? 0
    }))
  };
}

export async function getOverdueTaskReport(userId: string) {
  const items = await prisma.task.findMany({
    where: {
      project: { userId },
      dueDate: { lt: new Date() },
      status: { not: "DONE" }
    },
    select: {
      id: true,
      title: true,
      projectId: true,
      status: true,
      priority: true,
      dueDate: true,
      project: { select: { name: true } }
    },
    orderBy: { dueDate: "asc" }
  });

  return {
    count: items.length,
    items: items.map(({ project, ...task }) => ({
      ...task,
      projectName: project.name
    }))
  };
}

export async function getProjectSummaryReport(userId: string) {
  const [projects, taskStatusCounts, overdueCounts] = await Promise.all([
    prisma.project.findMany({
      where: { userId },
      select: { id: true, name: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.task.groupBy({
      by: ["projectId", "status"],
      where: { project: { userId } },
      _count: { _all: true }
    }),
    prisma.task.groupBy({
      by: ["projectId"],
      where: {
        project: { userId },
        dueDate: { lt: new Date() },
        status: { not: "DONE" }
      },
      _count: { _all: true }
    })
  ]);

  return projects.map((project) => {
    const projectTaskCounts = taskStatusCounts.filter((entry) => entry.projectId === project.id);
    const countForStatus = (status: string) =>
      projectTaskCounts.find((entry) => entry.status === status)?._count._all ?? 0;

    return {
      projectId: project.id,
      projectName: project.name,
      totalTasks: projectTaskCounts.reduce((total, entry) => total + entry._count._all, 0),
      pendingTasks: countForStatus("TODO"),
      tasksInProgress: countForStatus("IN_PROGRESS"),
      completedTasks: countForStatus("DONE"),
      overdueTasks: overdueCounts.find((entry) => entry.projectId === project.id)?._count._all ?? 0
    };
  });
}
