import { achievements } from "./achievements";
import { lessons } from "./lessons.placeholder";
import type { Achievement, Lesson, LessonSummary, TutorContent, Unit, VocabItem } from "./schema";
import { tutorContent } from "./tutor.placeholder";
import { units } from "./units.placeholder";
import { vocab } from "./vocab.placeholder";

/**
 * The only door UI code uses to reach content. Methods are async so a
 * SupabaseContentRepository can replace the local one without touching components.
 */
export interface ContentRepository {
  getUnits(): Promise<Unit[]>;
  /** All lessons in learning order (unit order, then lesson order). */
  getLessons(): Promise<Lesson[]>;
  /** Same order as getLessons, without exercise bodies. */
  getLessonSummaries(): Promise<LessonSummary[]>;
  getLesson(id: string): Promise<Lesson | null>;
  getVocab(): Promise<VocabItem[]>;
  getAchievements(): Promise<Achievement[]>;
  getTutorContent(): Promise<TutorContent>;
}

function toSummary(l: Lesson): LessonSummary {
  return {
    id: l.id,
    unitId: l.unitId,
    order: l.order,
    title: l.title,
    description: l.description,
    estimatedMinutes: l.estimatedMinutes,
    vocabIds: l.vocabIds,
    exerciseCount: l.exercises.length,
    verified: l.verified,
  };
}

export class LocalContentRepository implements ContentRepository {
  constructor(
    private readonly data: {
      units: Unit[];
      lessons: Lesson[];
      vocab: VocabItem[];
      achievements: Achievement[];
      tutor: TutorContent;
    },
  ) {}

  async getUnits() {
    return [...this.data.units].sort((a, b) => a.order - b.order);
  }

  async getLessons() {
    const unitOrder = new Map(this.data.units.map((u) => [u.id, u.order]));
    return [...this.data.lessons].sort(
      (a, b) => (unitOrder.get(a.unitId) ?? 0) - (unitOrder.get(b.unitId) ?? 0) || a.order - b.order,
    );
  }

  async getLessonSummaries() {
    return (await this.getLessons()).map(toSummary);
  }

  async getLesson(id: string) {
    return this.data.lessons.find((l) => l.id === id) ?? null;
  }

  async getVocab() {
    return this.data.vocab;
  }

  async getAchievements() {
    return this.data.achievements;
  }

  async getTutorContent() {
    return this.data.tutor;
  }
}

let instance: ContentRepository | undefined;

/** Swap the implementation here when the verified dataset / Supabase is ready. */
export function getContentRepository(): ContentRepository {
  instance ??= new LocalContentRepository({ units, lessons, vocab, achievements, tutor: tutorContent });
  return instance;
}
