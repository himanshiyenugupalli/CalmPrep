import type { UIMessage } from "ai";

export type ChatThread = {
  id: string;
  title: string;
  updated_at: string;
};

const threadsKey = (uid: string) => `calmprep.threads.${uid}`;
const messagesKey = (uid: string, tid: string) => `calmprep.messages.${uid}.${tid}`;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function listThreads(uid: string): ChatThread[] {
  return read<ChatThread[]>(threadsKey(uid), []).sort(
    (a, b) => +new Date(b.updated_at) - +new Date(a.updated_at),
  );
}

export function createThread(uid: string): ChatThread {
  const t: ChatThread = {
    id: crypto.randomUUID(),
    title: "New chat",
    updated_at: new Date().toISOString(),
  };
  write(threadsKey(uid), [t, ...listThreads(uid)]);
  return t;
}

export function updateThread(uid: string, id: string, patch: Partial<ChatThread>) {
  const list = listThreads(uid).map((t) => (t.id === id ? { ...t, ...patch } : t));
  write(threadsKey(uid), list);
}

export function deleteThread(uid: string, id: string) {
  write(threadsKey(uid), listThreads(uid).filter((t) => t.id !== id));
  if (typeof window !== "undefined") localStorage.removeItem(messagesKey(uid, id));
}

export function loadMessages(uid: string, tid: string): UIMessage[] {
  return read<UIMessage[]>(messagesKey(uid, tid), []);
}

export function saveMessages(uid: string, tid: string, msgs: UIMessage[]) {
  write(messagesKey(uid, tid), msgs);
}
