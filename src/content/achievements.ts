import type { Achievement } from "./schema";

/** Achievement conditions are data, evaluated by lib/achievements.ts. */
export const achievements: Achievement[] = [
  { id: "first-lesson", title: "First steps", description: "Complete your first lesson.", icon: "Sparkles", condition: { kind: "lessons-completed", count: 1 } },
  { id: "five-lessons", title: "On a roll", description: "Complete 5 lessons.", icon: "BookOpen", condition: { kind: "lessons-completed", count: 5 } },
  { id: "path-complete", title: "Path complete", description: "Complete all 10 lessons.", icon: "Trophy", condition: { kind: "lessons-completed", count: 10 } },
  { id: "xp-100", title: "Century", description: "Earn 100 XP.", icon: "Star", condition: { kind: "total-xp", amount: 100 } },
  { id: "xp-300", title: "Rising star", description: "Earn 300 XP.", icon: "Award", condition: { kind: "total-xp", amount: 300 } },
  { id: "streak-3", title: "Warming up", description: "Reach a 3-day streak.", icon: "Flame", condition: { kind: "streak", days: 3 } },
  { id: "streak-7", title: "Week strong", description: "Reach a 7-day streak.", icon: "Flame", condition: { kind: "streak", days: 7 } },
  { id: "words-20", title: "Word collector", description: "Learn 20 words.", icon: "BookOpen", condition: { kind: "words-learned", count: 20 } },
];
