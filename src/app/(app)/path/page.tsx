import { PathView } from "@/components/path/PathView";
import { getContentRepository } from "@/content/repository";

export const metadata = { title: "Learn" };

export default async function PathPage() {
  const repo = getContentRepository();
  const [units, lessons] = await Promise.all([repo.getUnits(), repo.getLessonSummaries()]);
  return <PathView units={units} lessons={lessons} />;
}
