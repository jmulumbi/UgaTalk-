import type { TutorContent, TutorMessage } from "@/content/schema";

/**
 * Boundary between the tutor UI and whatever answers it.
 * The mock below is replaced by a server-side AI call later; the UI never changes.
 */
export interface TutorService {
  sendMessage(history: TutorMessage[], text: string): Promise<TutorMessage>;
}

export class MockTutorService implements TutorService {
  constructor(
    private readonly content: TutorContent,
    private readonly delayMs = 600,
  ) {}

  async sendMessage(_history: TutorMessage[], text: string): Promise<TutorMessage> {
    await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    const lower = text.toLowerCase();
    const match = this.content.replies.find((r) => r.keywords.some((k) => lower.includes(k)));
    return {
      id: `tutor-${Date.now()}`,
      role: "tutor",
      text: match?.text ?? this.content.fallbackReply,
      createdAt: new Date().toISOString(),
    };
  }
}
