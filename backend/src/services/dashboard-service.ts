import { getDashboardCounts } from "../repositories/dashboard-repository.ts";

export function getDashboard(userId: string) {
  return getDashboardCounts(userId);
}
