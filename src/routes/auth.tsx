import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EXAMS, useSession } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export const Route = createFileRoute("/auth")({
  ssr: false,
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { user } = useSession();

  useEffect(() => {
    if (user) navigate({ to: "/chat" });
  }, [user, navigate]);

  // Sign in
  const [siEmail, setSiEmail] = useState("");
  const [siPass, setSiPass] = useState("");

  // Sign up
  const [name, setName] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suPass, setSuPass] = useState("");
  const [suPass2, setSuPass2] = useState("");
  const [exam, setExam] = useState<string>("");

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: siEmail,
      password: siPass,
    });
    setLoading(false);
    
    if (error) {
      return toast.error(error.message);
    }
    toast.success("Welcome back 🌿");
    navigate({ to: "/chat" });
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (suPass !== suPass2) return toast.error("Passwords don't match");
    if (!exam) return toast.error("Please choose your exam");
    setLoading(true);
    
    const { data, error } = await supabase.auth.signUp({
      email: suEmail,
      password: suPass,
      options: {
        data: {
          full_name: name,
          exam: exam,
          companion_name: "Saanvi",
        }
      }
    });
    
    if (error) {
      setLoading(false);
      return toast.error(error.message);
    }

    if (data.user) {
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: name,
        exam: exam,
        companion_name: "Saanvi",
      });
      if (profileError) {
         console.error(profileError);
      }
    }
    
    setLoading(false);
    
    if (!data.session) {
      toast.error("Account created! Please either confirm your email, or disable 'Confirm Email' in your Supabase Auth settings.");
      return;
    }
    
    toast.success("Welcome to CalmPrep ✨");
    navigate({ to: "/chat" });
  }

  return (
    <div className="min-h-screen bg-hero">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <div className="mx-auto grid min-h-screen max-w-6xl gap-10 px-6 py-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="hidden flex-col justify-center lg:flex">
          <Link to="/" className="mb-8 inline-flex items-center gap-2.5">
            <LogoMark size="h-11 w-11" />
            <span className="text-xl font-semibold tracking-tight">CalmPrep</span>
          </Link>
          <h1 className="text-5xl font-bold leading-tight tracking-tight">
            Your AI companion <br /> through exam season.
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            Meet <span className="font-semibold text-foreground">Saanvi</span> — a warm, always-on
            companion built for NEET, JEE, CUET, CAT, GATE & UPSC warriors. Journal, breathe,
            reflect, and stay steady.
          </p>
          <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
            {[
              { t: "Stress Shield", d: "Subject-specific coping" },
              { t: "Burnout Radar", d: "Spot trouble early" },
              { t: "Topper Wisdom", d: "Tiny daily nudges" },
            ].map((f) => (
              <div key={f.t} className="rounded-2xl bg-card/70 p-4 shadow-soft backdrop-blur">
                <Sparkles className="mb-2 h-4 w-4 text-accent" />
                <div className="text-sm font-semibold">{f.t}</div>
                <div className="text-xs text-muted-foreground">{f.d}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 text-center lg:hidden">
            <div className="mx-auto mb-3 flex justify-center">
              <LogoMark size="h-12 w-12" />
            </div>
            <h1 className="text-2xl font-bold">CalmPrep</h1>
            <p className="text-sm text-muted-foreground">Your AI companion through exam season</p>
          </div>

          <div className="rounded-3xl bg-card p-6 shadow-soft sm:p-8">
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 rounded-full bg-primary-soft/60 p-1">
                <TabsTrigger value="signin" className="rounded-full">Sign In</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-full">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="mt-6">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="si-email">Email</Label>
                    <Input id="si-email" type="email" required value={siEmail} onChange={(e) => setSiEmail(e.target.value)} placeholder="you@example.com" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="si-pass">Password</Label>
                    <Input id="si-pass" type="password" required value={siPass} onChange={(e) => setSiPass(e.target.value)} placeholder="••••••••" />
                  </div>
                  <Button type="submit" className="w-full rounded-full" disabled={loading}>
                    {loading ? "Signing in…" : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-6">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="su-name">Full Name</Label>
                    <Input id="su-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ananya Sharma" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="su-email">Email</Label>
                    <Input id="su-email" type="email" required value={suEmail} onChange={(e) => setSuEmail(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="su-pass">Password</Label>
                      <Input id="su-pass" type="password" required value={suPass} onChange={(e) => setSuPass(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="su-pass2">Confirm</Label>
                      <Input id="su-pass2" type="password" required value={suPass2} onChange={(e) => setSuPass2(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Preparing for</Label>
                    <Select value={exam} onValueChange={setExam}>
                      <SelectTrigger><SelectValue placeholder="Pick your exam" /></SelectTrigger>
                      <SelectContent>
                        {EXAMS.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full rounded-full" disabled={loading}>
                    {loading ? "Creating…" : "Create account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <p className="mt-5 text-center text-xs text-muted-foreground">
              Your info is securely stored in Supabase.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
