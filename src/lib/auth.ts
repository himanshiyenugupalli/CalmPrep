import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  full_name: string | null;
  exam: string | null;
  companion_name: string;
  email?: string;
};

export const EXAMS = ["NEET", "JEE", "CUET", "CAT", "GATE", "UPSC", "Others"] as const;

export function useSession() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function getSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && mounted) {
          setUser({ id: session.user.id, email: session.user.email });
          await fetchProfile(session.user.id);
        } else if (mounted) {
          setUser(null);
          setProfile(null);
        }
      } catch (error) {
        console.error("Error getting session:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    async function fetchProfile(userId: string) {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();
      if (!error && data && mounted) {
        setProfile(data as Profile);
      }
    }

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user && mounted) {
        setUser({ id: session.user.id, email: session.user.email });
        await fetchProfile(session.user.id);
      } else if (mounted) {
        setUser(null);
        setProfile(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return {
    profile,
    user,
    loading,
  };
}

export function useProfile(): Profile | null {
  return useSession().profile;
}
