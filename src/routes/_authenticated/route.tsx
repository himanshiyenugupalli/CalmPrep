import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { getStoredProfile } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!getStoredProfile()) {
      navigate({ to: "/auth", replace: true });
      return;
    }
    setReady(true);
  }, [navigate]);
  if (!ready) return null;
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
