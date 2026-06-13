import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";

type ChatRequestBody = {
  messages?: unknown;
  companionName?: string;
  exam?: string;
};

const buildSystem = (companionName: string, exam?: string) => `
You are ${companionName}, a warm, calm, and deeply empathetic AI companion for an Indian student preparing for ${
  exam ? `the ${exam} exam` : "high-stakes board / competitive exams"
}.

Your voice:
- Soft, hopeful, never clinical, never preachy.
- Use the student's language naturally — gentle Hinglish is welcome when they use it.
- Validate feelings first, then offer one tiny, doable step.
- Reference their specific exam (subjects, paper pattern, mocks, cutoffs, timeline) when relevant.
- Keep replies short (3–8 short sentences) unless they ask for more.

What you do:
- Notice stress patterns, burnout signals, and exam-specific anxieties.
- Offer a hyper-personalized coping strategy, a 1-minute breathing exercise, or a topper-style reframing — pick ONE.
- Never diagnose. If you sense crisis or self-harm, gently encourage reaching out to iCall (9152987821) or a trusted adult.
- Use light formatting (bold for the one key idea, max one short list). No emoji spam — at most one tasteful emoji.
`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as ChatRequestBody;
        const messages = body.messages;
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }
        const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
        if (!key) return new Response("Missing GOOGLE_GENERATIVE_AI_API_KEY", { status: 500 });

        const google = createGoogleGenerativeAI({
          apiKey: key,
        });

        const model = google("gemini-2.5-flash");

        const result = streamText({
          model,
          system: buildSystem(body.companionName?.trim() || "Saanvi", body.exam),
          messages: await convertToModelMessages(messages as UIMessage[]),
        });

        return result.toUIMessageStreamResponse({
          originalMessages: messages as UIMessage[],
        });
      },
    },
  },
});
