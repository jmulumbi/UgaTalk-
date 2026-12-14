import { ProfileView } from "@/components/profile/ProfileView";
import { getContentRepository } from "@/content/repository";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const repo = getContentRepository();
  const [units, lessons, achievements] = await Promise.all([repo.getUnits(), repo.getLessonSummaries(), repo.getAchievements()]);
  return <ProfileView units={units} lessons={lessons} achievements={achievements} />;
}
