import type { Choice, Exercise, Lesson, VocabItem } from "./schema";
import { WORDS_PER_LESSON, vocab } from "./vocab.placeholder";

/**
 * PLACEHOLDER ONLY. Lesson shells and exercises are generated from placeholder
 * vocabulary so the app can be exercised end to end. Replace with authored,
 * verified lessons that match the Lesson schema.
 */
interface LessonDef {
  unitId: string;
  order: number;
  title: string;
  description: string;
}

const defs: LessonDef[] = [
  { unitId: "unit-greetings", order: 1, title: "Saying hello", description: "Open a conversation." },
  { unitId: "unit-greetings", order: 2, title: "Introducing yourself", description: "Share your name." },
  { unitId: "unit-greetings", order: 3, title: "Polite phrases", description: "Be courteous and clear." },
  { unitId: "unit-people", order: 1, title: "Family members", description: "Name relatives." },
  { unitId: "unit-people", order: 2, title: "Describing people", description: "Say who someone is." },
  { unitId: "unit-market", order: 1, title: "Common foods", description: "Name everyday foods." },
  { unitId: "unit-market", order: 2, title: "Ordering food", description: "Ask for what you want." },
  { unitId: "unit-market", order: 3, title: "Shopping basics", description: "Ask prices and quantities." },
  { unitId: "unit-time", order: 1, title: "Counting to ten", description: "Learn the numbers." },
  { unitId: "unit-time", order: 2, title: "Days of the week", description: "Talk about the week." },
];

const choices = (id: string, items: VocabItem[], field: "luganda" | "english", rotate: number): Choice[] =>
  items.map((v, k) => ({ id: `${id}-c${k}`, text: v[field] })).map((_, k, all) => all[(k + rotate) % all.length] as Choice);

function buildLesson(def: LessonDef, index: number): Lesson {
  const n = index + 1;
  const id = `lesson-${String(n).padStart(2, "0")}`;
  const words = vocab.slice(index * WORDS_PER_LESSON, (index + 1) * WORDS_PER_LESSON);
  const [w0, w1, w2] = words as [VocabItem, VocabItem, VocabItem, VocabItem];
  const rotate = index % words.length;
  const idOf = (item: VocabItem, pool: Choice[]) => pool.find((c) => c.id.endsWith(`c${words.indexOf(item)}`))!.id;
  const base = { vocabIds: words.map((w) => w.id), verified: false } as const;

  const mc1 = choices(`${id}-e1`, words, "english", rotate);
  const mc2 = choices(`${id}-e5`, words, "luganda", rotate + 1);
  const listen = choices(`${id}-e3`, words, "luganda", rotate + 2);

  const exercises: Exercise[] = [
    { ...base, id: `${id}-e1`, type: "multiple-choice", prompt: `What does ${w0.luganda} mean?`, choices: mc1, correctChoiceId: idOf(w0, mc1) },
    {
      ...base,
      id: `${id}-e2`,
      type: "matching",
      prompt: "Match each term with its meaning.",
      pairs: [w0, w1, w2].map((w, k) => ({ id: `${id}-e2-p${k}`, left: w.luganda, right: w.english })),
    },
    {
      ...base,
      id: `${id}-e3`,
      type: "listening",
      prompt: "Listen, then choose what you hear.",
      audio: { src: null, status: "missing" },
      transcript: w1.luganda,
      choices: listen,
      correctChoiceId: idOf(w1, listen),
    },
    {
      ...base,
      id: `${id}-e4`,
      type: "sentence-build",
      prompt: "Arrange the tiles to build the sample sentence.",
      hint: `[English sentence ${String(n).padStart(2, "0")}]`,
      wordBank: [
        { id: "t3", text: `[Sample word ${n}c]` },
        { id: "x", text: `[Extra word ${n}]` },
        { id: "t1", text: `[Sample word ${n}a]` },
        { id: "t2", text: `[Sample word ${n}b]` },
      ],
      correctOrder: ["t1", "t2", "t3"],
    },
    { ...base, id: `${id}-e5`, type: "multiple-choice", prompt: `Which term means ${w2.english}?`, choices: mc2, correctChoiceId: idOf(w2, mc2) },
  ];

  return { id, unitId: def.unitId, order: def.order, title: def.title, description: def.description, estimatedMinutes: 5, vocabIds: base.vocabIds, exercises, verified: false };
}

export const lessons: Lesson[] = defs.map(buildLesson);
