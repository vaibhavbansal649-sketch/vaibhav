import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "Your account — Ganatra Infotech" },
      { name: "description", content: "Your Ganatra Infotech account." },
      { property: "og:title", content: "Your account — Ganatra Infotech" },
      { property: "og:description", content: "Your Ganatra Infotech account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Account,
});

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

function Account() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) {
      setBusy(false);
      toast.error("Couldn’t sign out. Please try again.");
      return;
    }
    navigate({ to: "/auth", replace: true });
  }

  const joined = user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { dateStyle: "medium" }) : "—";

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4 py-16 text-foreground">
      <div aria-hidden className="absolute left-1/2 top-1/3 size-[50vmin] -translate-x-1/2 rounded-full bg-electric/20 blur-[120px]" />
      <div className="relative w-full max-w-md">
        <Link to="/" className={`mb-6 inline-flex items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground ${focus}`}><ArrowLeft className="size-4" />Back to site</Link>
        <div className="rounded-3xl border border-border bg-card/50 p-8 backdrop-blur-xl">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-electric">Account</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">You’re signed in.</h1>
          <dl className="mt-8 space-y-4 text-sm">
            <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3"><dt className="text-muted-foreground">Email</dt><dd className="truncate">{user.email}</dd></div>
            <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3"><dt className="text-muted-foreground">Member since</dt><dd>{joined}</dd></div>
          </dl>
          <button type="button" onClick={signOut} disabled={busy} className={`mt-8 flex w-full items-center justify-center gap-2 rounded-2xl border border-input py-3.5 font-medium transition-colors hover:bg-secondary disabled:opacity-60 ${focus}`}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}Sign out
          </button>
        </div>
      </div>
    </main>
  );
}