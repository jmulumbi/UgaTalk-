import { DashboardView } from "@/components/dashboard/DashboardView";
import { getContentRepository } from "@/content/repository";

export const metadata = { title: "Home" };

export default async function DashboardPage() {
  const repo = getContentRepository();
  const [lessons, units] = await Promise.all([repo.getLessonSummaries(), repo.getUnits()]);
  return <DashboardView lessons={lessons} units={units} />;
}
