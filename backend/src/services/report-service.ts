import {
  getOverdueTaskReport,
  getProjectSummaryReport,
  getTaskSummary
} from "../repositories/report-repository.ts";

export function getTaskSummaryReport(userId: string) {
  return getTaskSummary(userId);
}

export function getOverdueTasksReport(userId: string) {
  return getOverdueTaskReport(userId);
}

export function getProjectSummary(userId: string) {
  return getProjectSummaryReport(userId);
}
