import type { UIMessage } from "ai";
import { supabase } from "@/integrations/supabase/client";

export type ChatThread = {
  id: string;
  title: string;
  updated_at: string;
};

export async function listThreads(uid: string): Promise<ChatThread[]> {
  const { data, error } = await supabase
    .from("chat_threads")
    .select("id, title, updated_at")
    .eq("user_id", uid)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to list threads", error);
    return [];
  }
  return data || [];
}

export async function createThread(uid: string): Promise<ChatThread> {
  const id = crypto.randomUUID();
  const t = {
    id,
    user_id: uid,
    title: "New chat",
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("chat_threads").insert(t);
  if (error) {
    console.error("Failed to create thread", error);
  }

  return { id: t.id, title: t.title, updated_at: t.updated_at };
}

export async function updateThread(uid: string, id: string, patch: Partial<ChatThread>) {
  const { error } = await supabase
    .from("chat_threads")
    .update({ ...patch })
    .eq("id", id)
    .eq("user_id", uid);

  if (error) {
    console.error("Failed to update thread", error);
  }
}

export async function deleteThread(uid: string, id: string) {
  // Assuming the DB has CASCADE delete for chat_messages when a chat_thread is deleted.
  // If not, we manually delete messages first.
  await supabase.from("chat_messages").delete().eq("thread_id", id).eq("user_id", uid);
  
  const { error } = await supabase
    .from("chat_threads")
    .delete()
    .eq("id", id)
    .eq("user_id", uid);

  if (error) {
    console.error("Failed to delete thread", error);
  }
}

export async function loadMessages(uid: string, tid: string): Promise<UIMessage[]> {
  const { data, error } = await supabase
    .from("chat_messages")
    .select("*")
    .eq("thread_id", tid)
    .eq("user_id", uid)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load messages", error);
    return [];
  }

  return (data || []).map((row) => ({
    id: row.id,
    role: row.role as any,
    // Safely cast the JSON parts back to what the AI SDK expects
    parts: row.parts as any,
    createdAt: new Date(row.created_at),
  }));
}

export async function saveMessages(uid: string, tid: string, msgs: UIMessage[]) {
  // Upsert messages
  const rows = msgs.map((m) => {
    const anyMsg = m as any;
    return {
      id: m.id,
      user_id: uid,
      thread_id: tid,
      role: m.role,
      parts: (m.parts || [{ type: "text", text: anyMsg.content || "" }]) as any,
      created_at: anyMsg.createdAt ? new Date(anyMsg.createdAt).toISOString() : new Date().toISOString(),
    };
  });

  if (rows.length === 0) return;

  const { error } = await supabase
    .from("chat_messages")
    .upsert(rows, { onConflict: "id" });

  if (error) {
    console.error("Failed to save messages", error);
  }
}
