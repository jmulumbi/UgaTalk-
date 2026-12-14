import type { Unit } from "./schema";

/** Unit themes are generic English labels; replace freely. */
export const units: Unit[] = [
  { id: "unit-greetings", order: 1, title: "Greetings", description: "Say hello and introduce yourself.", accent: "forest", verified: false },
  { id: "unit-people", order: 2, title: "People and family", description: "Talk about the people around you.", accent: "ochre", verified: false },
  { id: "unit-market", order: 3, title: "Food and market", description: "Name foods and handle a market stall.", accent: "terracotta", verified: false },
  { id: "unit-time", order: 4, title: "Numbers and time", description: "Count and talk about the week.", accent: "forest", verified: false },
];
