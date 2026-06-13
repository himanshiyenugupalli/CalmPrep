import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/chat/")({
  component: () => (
    <div className="grid h-full place-items-center rounded-3xl bg-card p-10 text-center shadow-soft">
      <p className="text-sm text-muted-foreground">Opening your chat…</p>
    </div>
  ),
});
