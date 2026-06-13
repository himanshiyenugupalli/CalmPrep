import { createFileRoute, Outlet, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Plus, MessageSquare, Trash2 } from "lucide-react";
import { listThreads, createThread, deleteThread as removeThread, type ChatThread } from "@/lib/chat-store";

export const Route = createFileRoute("/_authenticated/chat")({
  ssr: false,
  component: ChatLayout,
});

function ChatLayout() {
  const { user } = useSession();
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { threadId?: string };
  const activeId = params.threadId;
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [loaded, setLoaded] = useState(false);

  async function refresh() {
    if (!user) return;
    const t = await listThreads(user.id);
    setThreads(t);
    setLoaded(true);
  }

  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [user?.id]);

  useEffect(() => {
    if (!user || !loaded || activeId) return;
    if (threads[0]) {
      navigate({ to: "/chat/$threadId", params: { threadId: threads[0].id }, replace: true });
    } else {
      newThread();
    }
    // eslint-disable-next-line
  }, [user, loaded, activeId, threads]);

  async function newThread() {
    if (!user) return;
    const t = await createThread(user.id);
    setThreads((prev) => [t, ...prev]);
    navigate({ to: "/chat/$threadId", params: { threadId: t.id } });
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    await removeThread(user.id, id);
    setThreads((prev) => prev.filter((x) => x.id !== id));
    if (activeId === id) navigate({ to: "/chat" });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[260px_1fr] sm:gap-6">
      <aside className="hidden rounded-3xl bg-card p-3 shadow-soft sm:block">
        <Button onClick={newThread} className="w-full justify-start rounded-full" variant="secondary">
          <Plus className="mr-2 h-4 w-4" /> New chat
        </Button>
        <div className="mt-3 max-h-[70vh] overflow-y-auto pr-1">
          {threads.map((t) => {
            const active = t.id === activeId;
            return (
              <div key={t.id} className="relative">
                <Link
                  to="/chat/$threadId"
                  params={{ threadId: t.id }}
                  className={`flex items-center gap-2 truncate rounded-xl px-3 py-2 pr-9 text-sm transition ${
                    active ? "bg-primary-soft font-medium" : "hover:bg-muted"
                  }`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{t.title || "New chat"}</span>
                </Link>
                <button
                  onClick={(e) => handleDelete(t.id, e)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete thread"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
          {threads.length === 0 && loaded && (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">No chats yet</p>
          )}
        </div>
      </aside>

      <div className="sm:hidden">
        <Button onClick={newThread} variant="secondary" className="w-full rounded-full">
          <Plus className="mr-2 h-4 w-4" /> New chat with Saanvi
        </Button>
      </div>

      <section className="min-h-[calc(100vh-12rem)]">
        <Outlet />
      </section>
    </div>
  );
}
