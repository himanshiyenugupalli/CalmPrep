import { createFileRoute } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useState } from "react";
import { useSession, useProfile } from "@/lib/auth";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Leaf } from "lucide-react";
import { toast } from "sonner";
import { loadMessages, saveMessages, updateThread } from "@/lib/chat-store";

export const Route = createFileRoute("/_authenticated/chat/$threadId")({
  ssr: false,
  component: ChatThread,
});

function ChatThread() {
  const { threadId } = Route.useParams();
  const { user } = useSession();
  const profile = useProfile();
  const companion = profile?.companion_name || "Saanvi";
  const exam = profile?.exam ?? undefined;

  const [initial, setInitial] = useState<UIMessage[] | null>(null);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    loadMessages(user.id, threadId).then((msgs) => {
      if (mounted) setInitial(msgs);
    });
    return () => { mounted = false; };
  }, [threadId, user?.id]);

  const transport = useMemo(
    () => new DefaultChatTransport({
      api: "/api/chat",
      body: { companionName: companion, exam },
    }),
    [companion, exam],
  );

  const { messages, sendMessage, status } = useChat({
    id: threadId,
    messages: initial ?? [],
    transport,
    onError: (e) => toast.error(e.message || "Something went wrong"),
  });

  // Persist messages + thread metadata
  useEffect(() => {
    if (!user || initial === null) return;
    saveMessages(user.id, threadId, messages);
    const firstUser = messages.find((m) => m.role === "user");
    const firstText = firstUser?.parts.find((p) => p.type === "text");
    const text = firstText && "text" in firstText ? (firstText as { text: string }).text : undefined;
    const patch: { updated_at: string; title?: string } = { updated_at: new Date().toISOString() };
    if (text && messages.filter((m) => m.role === "user").length <= 1) {
      patch.title = text.slice(0, 50);
    }
    updateThread(user.id, threadId, patch);
  }, [messages, threadId, user?.id, initial]);

  const isLoading = status === "submitted" || status === "streaming";

  async function handleSubmit(msg: { text?: string }) {
    const text = msg.text?.trim();
    if (!text) return;
    await sendMessage({ text });
  }

  if (initial === null) {
    return <div className="grid h-[60vh] place-items-center text-sm text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="flex h-[calc(100vh-11rem)] flex-col rounded-3xl bg-card shadow-soft">
      <Conversation className="flex-1">
        <ConversationContent>
          {messages.length === 0 && (
            <ConversationEmptyState
              icon={
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary">
                  <Leaf className="h-6 w-6" />
                </div>
              }
              title={`Hi, I'm ${companion}`}
              description={
                exam
                  ? `Tell me what's on your mind about your ${exam} prep — or anything else weighing on you.`
                  : "Tell me what's weighing on your mind today."
              }
            />
          )}
          {messages.map((m) => (
            <Message from={m.role} key={m.id}>
              <MessageContent
                className={m.role === "user" ? "bg-primary text-primary-foreground" : "bg-transparent"}
              >
                {m.parts.map((part, i) => {
                  if (part.type !== "text") return null;
                  return m.role === "assistant"
                    ? <MessageResponse key={i}>{part.text}</MessageResponse>
                    : <span key={i} className="whitespace-pre-wrap">{part.text}</span>;
                })}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && (
            <Message from="assistant">
              <MessageContent className="bg-transparent">
                <Shimmer>Thinking…</Shimmer>
              </MessageContent>
            </Message>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="border-t border-border p-3">
        <PromptInput onSubmit={handleSubmit}>
          <PromptInputTextarea placeholder={`Share what's on your mind with ${companion}…`} autoFocus />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit status={status} disabled={isLoading} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
