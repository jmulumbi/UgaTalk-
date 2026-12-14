import type { TutorContent } from "./schema";

/** PLACEHOLDER mock tutor replies. They contain no Luganda and make no language claims. */
export const tutorContent: TutorContent = {
  greeting: "Hi! I'm your UgaTalk tutor. This is a preview with sample replies. A real AI tutor will plug in later.",
  suggestedQuestions: [
    { id: "q-greeting", text: "How do I say hello?" },
    { id: "q-practice", text: "Can you help me practise?" },
    { id: "q-grammar", text: "Explain a grammar rule" },
    { id: "q-pronounce", text: "How do I pronounce a word?" },
  ],
  replies: [
    { id: "r-greeting", keywords: ["hello", "greet", "hi"], text: "[Sample reply] Greeting guidance will appear here once verified Luganda content is connected." },
    { id: "r-practice", keywords: ["practise", "practice", "quiz"], text: "[Sample reply] The tutor will soon run short practice rounds based on the lessons you have finished." },
    { id: "r-grammar", keywords: ["grammar", "rule", "tense"], text: "[Sample reply] Grammar explanations will appear here once verified grammar content is available." },
    { id: "r-pronounce", keywords: ["pronounce", "pronunciation", "say"], text: "[Sample reply] Pronunciation help will use recorded audio once it exists." },
  ],
  fallbackReply: "[Sample reply] I can't answer that yet. Try one of the suggested questions.",
};
