import { useEffect, useState } from "react";

export type Profile = {
  id: string;
  full_name: string | null;
  exam: string | null;
  companion_name: string;
  email?: string;
};

const PROFILE_KEY = "calmprep.profile";

export const EXAMS = ["NEET", "JEE", "CUET", "CAT", "GATE", "UPSC", "Others"] as const;

export function getStoredProfile(): Profile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export function setStoredProfile(p: Profile | null) {
  if (typeof window === "undefined") return;
  if (p) localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  else localStorage.removeItem(PROFILE_KEY);
  window.dispatchEvent(new Event("calmprep:profile"));
}

export function useSession() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setProfile(getStoredProfile());
    setLoading(false);
    const onChange = () => setProfile(getStoredProfile());
    window.addEventListener("calmprep:profile", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("calmprep:profile", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);
  return {
    profile,
    user: profile ? { id: profile.id } : null,
    loading,
  };
}

export function useProfile(_user?: unknown): Profile | null {
  return useSession().profile;
}
