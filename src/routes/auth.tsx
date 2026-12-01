import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { ArrowLeft, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Ganatra Infotech" },
      { name: "description", content: "Sign in or create your Ganatra Infotech account." },
      { property: "og:title", content: "Sign in — Ganatra Infotech" },
      { property: "og:description", content: "Sign in or create your Ganatra Infotech account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";
const schema = z.object({
  email: z.string().trim().email("Enter a valid email.").max(255, "Email is too long."),
  password: z.string().min(8, "Use at least 8 characters.").max(72, "Use 72 characters or fewer."),
});
type Mode = "signin" | "signup";
type Errors = { email?: string; password?: string; form?: string };

function friendly(msg: string) {
  const m = msg.toLowerCase();
  if (m.includes("invalid login")) return "Email or password is incorrect.";
  if (m.includes("not confirmed")) return "Please confirm your email first — check your inbox.";
  if (m.includes("already registered")) return "An account with this email already exists. Try signing in.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("pwned") || m.includes("weak")) return "That password is too easy to guess. Choose another.";
  return "Something went wrong. Please try again.";
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<"form" | "google" | null>(null);
  const [checkEmail, setCheckEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/account", replace: true }); });
    const { data } = supabase.auth.onAuthStateChange((e, s) => { if (e === "SIGNED_IN" && s) navigate({ to: "/account", replace: true }); });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const parsed = schema.safeParse({ email: f.get("email"), password: f.get("password") });
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors;
      const next: Errors = {};
      if (fe.email?.[0]) next.email = fe.email[0];
      if (fe.password?.[0]) next.password = fe.password[0];
      setErrors(next);
      return;
    }
    setErrors({});
    setBusy("form");
    const { email, password } = parsed.data;
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(null);
      if (error) return setErrors({ form: friendly(error.message) });
      navigate({ to: "/account", replace: true });
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
      setBusy(null);
      if (error) return setErrors({ form: friendly(error.message) });
      if (data.session) navigate({ to: "/account", replace: true });
      else setCheckEmail(email);
    }
  }

  async function google() {
    setBusy("google");
    setErrors({});
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) { setBusy(null); setErrors({ form: "Google sign-in didn’t complete. Please try again." }); return; }
    if (result.redirected) return;
    navigate({ to: "/account", replace: true });
  }

  const input = `w-full rounded-2xl border border-input bg-background/50 px-5 py-3.5 text-foreground placeholder:text-muted-foreground transition-colors focus:border-electric/60 ${focus}`;

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4 py-16 text-foreground">
      <div aria-hidden className="absolute left-1/3 top-1/4 size-[50vmin] rounded-full bg-electric/20 blur-[120px]" />
      <div aria-hidden className="absolute bottom-0 right-1/4 size-[40vmin] rounded-full bg-violet/20 blur-[120px]" />
      <div className="relative w-full max-w-md">
        <Link to="/" className={`mb-6 inline-flex items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground ${focus}`}><ArrowLeft className="size-4" />Back to site</Link>
        <div className="rounded-3xl border border-border bg-card/50 p-8 backdrop-blur-xl">
          {checkEmail ? (
            <div role="status">
              <h1 className="font-display text-3xl font-semibold tracking-tight">Check your email.</h1>
              <p className="mt-3 text-sm text-muted-foreground">We sent a confirmation link to <span className="text-foreground">{checkEmail}</span>. Open it to finish creating your account.</p>
              <button type="button" onClick={() => { setCheckEmail(null); setMode("signin"); }} className={`mt-6 text-sm underline underline-offset-4 ${focus}`}>Back to sign in</button>
            </div>
          ) : (
            <>
              <h1 className="font-display text-3xl font-semibold tracking-tight">{mode === "signin" ? "Welcome back." : "Create account."}</h1>
              <div role="tablist" aria-label="Sign in or sign up" className="mt-6 grid grid-cols-2 rounded-full border border-border p-1 text-sm">
                {(["signin", "signup"] as const).map((m) => (
                  <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setErrors({}); }} className={`rounded-full py-2 transition-colors ${mode === m ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"} ${focus}`}>{m === "signin" ? "Sign in" : "Sign up"}</button>
                ))}
              </div>
              <button type="button" onClick={google} disabled={busy !== null} className={`mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[#8E918F] bg-[#131314] py-3 text-sm font-medium text-[#E3E3E3] disabled:opacity-60 ${focus}`}>
                {busy === "google" ? <Loader2 className="size-[18px] animate-spin" /> : (
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
                )}
                Continue with Google
              </button>
              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
              <form noValidate onSubmit={submit} className="space-y-3">
                <div>
                  <label htmlFor="auth-email" className="mb-1.5 block text-sm">Email</label>
                  <input id="auth-email" name="email" type="email" autoComplete="email" maxLength={255} aria-invalid={!!errors.email} aria-describedby={errors.email ? "auth-email-err" : undefined} className={input} />
                  {errors.email && <p id="auth-email-err" className="mt-1.5 px-2 text-sm text-destructive">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="auth-password" className="mb-1.5 block text-sm">Password</label>
                  <input id="auth-password" name="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} maxLength={72} aria-invalid={!!errors.password} aria-describedby={errors.password ? "auth-password-err" : undefined} className={input} />
                  {errors.password && <p id="auth-password-err" className="mt-1.5 px-2 text-sm text-destructive">{errors.password}</p>}
                </div>
                {errors.form && <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{errors.form}</p>}
                <button type="submit" disabled={busy !== null} className={`flex w-full items-center justify-center gap-2 rounded-2xl bg-foreground py-3.5 font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60 ${focus}`}>
                  {busy === "form" && <Loader2 className="size-4 animate-spin" />}{mode === "signin" ? "Sign in" : "Create account"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}