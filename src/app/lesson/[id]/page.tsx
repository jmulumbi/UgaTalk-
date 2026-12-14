import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { getContentRepository } from "@/content/repository";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const repo = getContentRepository();
  const [lesson, summaries, achievements] = await Promise.all([repo.getLesson(id), repo.getLessonSummaries(), repo.getAchievements()]);
  if (!lesson) notFound();

  const order = summaries.map((s) => s.id);
  const nextLessonId = order[order.indexOf(lesson.id) + 1] ?? null;

  return (
    <div className="mx-auto w-full max-w-2xl px-4">
      <LessonPlayer lesson={lesson} lessonOrder={order} nextLessonId={nextLessonId} achievements={achievements} />
    </div>
  );
}
