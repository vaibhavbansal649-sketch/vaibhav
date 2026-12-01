import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check, Menu, X, UserRound } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Ganatra Infotech — Build what’s next" },
      { name: "description", content: "AI-powered digital experiences — AI solutions, software, web & apps and cloud." },
      { property: "og:title", content: "Ganatra Infotech — Build what’s next" },
      { property: "og:url", content: "/" },
      { property: "og:description", content: "AI-powered digital experiences — AI solutions, software, web & apps and cloud." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
});

const SUPPORT_EMAIL = "Admin@ganatrainfotech.com";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";
const NAV = [["Capabilities", "capabilities"], ["Studio", "studio"], ["Process", "process"], ["Contact", "contact"]] as const;

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.15 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Index() {
  useReveal();
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] grain opacity-[0.06] mix-blend-overlay" />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Capabilities />
        <Studio />
        <Process />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

function Logo() {
  return (
    <a href="#top" className={`flex items-center gap-2.5 rounded-md ${focus}`} aria-label="Ganatra Infotech home">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--electric)" /><stop offset="1" stopColor="var(--violet)" /></linearGradient></defs>
        <circle cx="16" cy="16" r="13" fill="none" stroke="url(#lg)" strokeWidth="2" />
        <circle cx="16" cy="16" r="4.5" fill="url(#lg)" />
        <circle cx="27" cy="11" r="2" fill="var(--electric)" />
      </svg>
      <span className="font-display text-[15px] font-semibold tracking-tight">Ganatra <span className="text-muted-foreground">Infotech</span></span>
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-border bg-background/50 pl-5 pr-2 backdrop-blur-xl">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map(([l, id]) => (
            <a key={id} href={`#${id}`} className={`rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground ${focus}`}>{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <AccountButton />
          <a href="#contact" className={`hidden rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85 sm:inline-flex ${focus}`}>Let’s talk</a>
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)} className={`grid size-10 place-items-center rounded-full md:hidden ${focus}`}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="mx-auto mt-2 max-w-6xl rounded-3xl border border-border bg-background/90 p-3 backdrop-blur-xl md:hidden">
          {NAV.map(([l, id]) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className={`flex items-center justify-between rounded-2xl px-4 py-4 font-display text-2xl ${focus}`}>{l}<ArrowUpRight className="size-5 text-muted-foreground" /></a>
          ))}
        </nav>
      )}
    </header>
  );
}

function AccountButton() {
  const { user, loading } = useAuth();
  if (loading) return <span aria-hidden className="h-9 w-20 rounded-full bg-secondary/50" />;
  return user ? (
    <Link to="/account" className={`inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-sm transition-colors hover:bg-secondary ${focus}`}><UserRound className="size-4" />Account</Link>
  ) : (
    <Link to="/auth" className={`rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground ${focus}`}>Sign in</Link>
  );
}

function NeuralField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, t = 0;
    const mouse = { x: -9999, y: -9999 };
    type P = { a: number; r: number; s: number; z: number; ring: number };
    let pts: P[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = w < 640 ? 70 : 140;
      pts = Array.from({ length: n }, (_, i) => {
        const ring = i % 4;
        return { a: Math.random() * Math.PI * 2, r: (0.18 + ring * 0.11 + Math.random() * 0.05), s: (0.0006 + Math.random() * 0.0012) * (ring % 2 ? -1 : 1), z: Math.random(), ring };
      });
    };
    const blue = [96, 165, 250], violet = [167, 120, 255];
    const draw = () => {
      t += 1;
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.52, R = Math.min(w, h) * 1.05;
      const pos = pts.map((p) => {
        const a = p.a + t * p.s;
        const tilt = 0.42 + p.ring * 0.04;
        return { x: cx + Math.cos(a) * p.r * R, y: cy + Math.sin(a) * p.r * R * tilt + Math.sin(t * 0.01 + p.z * 6) * 6, p };
      });
      for (let i = 0; i < pos.length; i++) {
        const A = pos[i]!;
        for (let j = i + 1; j < pos.length; j++) {
          const B = pos[j]!;
          const dx = A.x - B.x, dy = A.y - B.y, d = Math.hypot(dx, dy);
          if (d < 110) {
            const m = Math.hypot(A.x - mouse.x, A.y - mouse.y) < 180 ? 2.2 : 1;
            const col = i % 2 ? blue : violet;
            ctx.strokeStyle = `rgba(${col},${(1 - d / 110) * 0.22 * m})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
          }
        }
      }
      for (const { x, y, p } of pos) {
        const col = p.ring % 2 ? violet : blue;
        const s = 1 + p.z * 1.8;
        ctx.fillStyle = `rgba(${col},${0.5 + p.z * 0.5})`;
        ctx.shadowColor = `rgba(${col},0.9)`; ctx.shadowBlur = 8 * p.z;
        ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
      // data pulses along a sine stream
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = cy + Math.sin(x * 0.006 + t * 0.012 + k * 2) * (40 + k * 22) + (k - 1) * 30;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, "rgba(96,165,250,0)"); g.addColorStop(0.5, `rgba(${k % 2 ? violet : blue},0.28)`); g.addColorStop(1, "rgba(167,120,255,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.stroke();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    resize(); draw();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); };
  }, []);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}

function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric/25 blur-[120px]" />
      <div aria-hidden className="absolute left-[60%] top-[40%] h-[45vmin] w-[45vmin] rounded-full bg-violet/25 blur-[120px]" />
      <NeuralField />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--background)_80%)]" />
      <div className="relative z-10 mx-auto max-w-6xl px-5 pt-24 text-center">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-3.5 py-1.5 text-xs tracking-wide text-muted-foreground backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-electric animate-pulse-dot" /> AI‑powered digital experiences
        </p>
        <h1 className="mt-8 font-display text-[clamp(3.5rem,13vw,10.5rem)] font-semibold leading-[0.88] tracking-[-0.045em]">
          Build what’s <span className="text-gradient">next.</span>
        </h1>
        <p className="mx-auto mt-8 max-w-md text-lg text-muted-foreground">Intelligent software, crafted end to end.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href="#contact" className={`group inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 font-medium text-primary-foreground shadow-[0_0_60px_-10px_var(--electric)] transition-shadow hover:shadow-[0_0_80px_-5px_var(--violet)] ${focus}`}>
            Start a project <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a href="#capabilities" className={`inline-flex items-center rounded-full border border-input bg-background/30 px-7 py-3.5 font-medium backdrop-blur-md transition-colors hover:bg-secondary ${focus}`}>Explore</a>
        </div>
      </div>
      <div aria-hidden className="absolute bottom-8 left-1/2 h-12 w-px -translate-x-1/2 bg-linear-to-b from-transparent to-electric" />
    </section>
  );
}

function Kicker({ children }: { children: ReactNode }) {
  return <p className="font-mono text-xs uppercase tracking-[0.25em] text-electric">{children}</p>;
}

const CAPS: { title: string; label: string; art: ReactNode }[] = [
  { title: "AI Solutions", label: "Models · Automation · Insight", art: (
    <g>{[...Array(9)].map((_, i) => <circle key={i} cx={40 + (i % 3) * 40} cy={40 + Math.floor(i / 3) * 40} r="5" fill="url(#cg)" />)}
      {[[40,40,80,80],[80,40,120,80],[40,80,80,120],[80,80,120,120],[40,40,80,120],[120,40,80,80]].map(([a,b,c,d],i)=><line key={i} x1={a} y1={b} x2={c} y2={d} stroke="url(#cg)" strokeOpacity=".5" />)}</g>
  ) },
  { title: "Software", label: "Custom · Scalable · Secure", art: (
    <g fill="none" stroke="url(#cg)" strokeWidth="1.5"><rect x="35" y="35" width="90" height="90" rx="14" /><rect x="55" y="55" width="50" height="50" rx="8" strokeOpacity=".6" /><rect x="72" y="72" width="16" height="16" rx="3" fill="url(#cg)" /></g>
  ) },
  { title: "Web & Apps", label: "Web · iOS · Android", art: (
    <g fill="none" stroke="url(#cg)" strokeWidth="1.5"><rect x="28" y="45" width="80" height="60" rx="8" /><rect x="96" y="60" width="36" height="62" rx="8" fill="var(--card)" /><line x1="28" y1="58" x2="108" y2="58" strokeOpacity=".5" /></g>
  ) },
  { title: "Cloud", label: "Infra · DevOps · Scale", art: (
    <g fill="none" stroke="url(#cg)" strokeWidth="1.5"><ellipse cx="80" cy="80" rx="55" ry="20" /><ellipse cx="80" cy="80" rx="55" ry="20" transform="rotate(60 80 80)" strokeOpacity=".6" /><ellipse cx="80" cy="80" rx="55" ry="20" transform="rotate(-60 80 80)" strokeOpacity=".6" /><circle cx="80" cy="80" r="7" fill="url(#cg)" /></g>
  ) },
];

function Capabilities() {
  return (
    <section id="capabilities" className="mx-auto max-w-6xl px-5 py-32">
      <div className="reveal flex flex-wrap items-end justify-between gap-6">
        <div><Kicker>01 — Capabilities</Kicker><h2 className="mt-4 font-display text-5xl font-semibold tracking-tight sm:text-7xl">What we build.</h2></div>
      </div>
      <svg width="0" height="0" aria-hidden><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--electric)" /><stop offset="1" stopColor="var(--violet)" /></linearGradient></defs></svg>
      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CAPS.map((c, i) => (
          <article key={c.title} style={{ transitionDelay: `${i * 90}ms` }} className="reveal group relative overflow-hidden rounded-3xl border border-border bg-card/40 p-6 transition-colors hover:border-electric/40">
            <div aria-hidden className="absolute -right-16 -top-16 size-48 rounded-full bg-violet/0 blur-3xl transition-colors duration-700 group-hover:bg-violet/30" />
            <svg viewBox="0 0 160 160" className="relative h-40 w-full transition-transform duration-700 group-hover:scale-110" aria-hidden>{c.art}</svg>
            <h3 className="relative mt-6 font-display text-2xl font-semibold">{c.title}</h3>
            <p className="relative mt-1 text-sm text-muted-foreground">{c.label}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Studio() {
  return (
    <section id="studio" className="relative overflow-hidden border-y border-border py-40">
      <div aria-hidden className="absolute inset-0 grid-bg opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="reveal relative mx-auto max-w-5xl px-5 text-center">
        <Kicker>02 — Studio</Kicker>
        <p className="mt-8 font-display text-4xl font-medium leading-[1.1] tracking-tight sm:text-6xl">
          A full‑cycle software studio blending <span className="text-gradient">design, engineering</span> and intelligence.
        </p>
      </div>
    </section>
  );
}

const STEPS = [["Discover", "Goals & data"], ["Design & Build", "Iterate fast"], ["Launch & Evolve", "Ship, learn, scale"]];

function Process() {
  return (
    <section id="process" className="mx-auto max-w-6xl px-5 py-32">
      <div className="reveal"><Kicker>03 — Process</Kicker><h2 className="mt-4 font-display text-5xl font-semibold tracking-tight sm:text-7xl">Three steps.</h2></div>
      <ol className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-3">
        {STEPS.map(([t, d], i) => (
          <li key={t} style={{ transitionDelay: `${i * 120}ms` }} className="reveal group bg-background p-8 transition-colors hover:bg-card/60 sm:p-10">
            <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
            <div aria-hidden className="mt-10 h-px w-full bg-border"><div className="h-px w-1/4 bg-brand transition-all duration-700 group-hover:w-full" /></div>
            <h3 className="mt-8 font-display text-3xl font-semibold">{t}</h3>
            <p className="mt-2 text-muted-foreground">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Contact() {
  const [err, setErr] = useState<{ email?: string; message?: string }>({});
  const [sent, setSent] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const message = String(f.get("message") ?? "").trim();
    const n: typeof err = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) n.email = "Enter a valid email.";
    if (message.length < 5 || message.length > 1000) n.message = "Tell us a little more.";
    setErr(n);
    if (!n.email && !n.message) setSent(true);
  }
  const input = `w-full rounded-2xl border border-input bg-background/50 px-5 py-4 text-foreground placeholder:text-muted-foreground backdrop-blur-md transition-colors focus:border-electric/60 ${focus}`;
  return (
    <section id="contact" className="px-4 pb-24">
      <div className="reveal relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] border border-border px-6 py-24 sm:px-16">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,color-mix(in_oklab,var(--electric)_35%,transparent),transparent_55%),radial-gradient(ellipse_at_90%_100%,color-mix(in_oklab,var(--violet)_40%,transparent),transparent_55%)]" />
        <svg aria-hidden viewBox="0 0 400 400" className="absolute -right-24 -top-24 size-[480px] animate-spin-slow opacity-40">
          {[60, 100, 140, 180].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="white" strokeOpacity=".15" strokeDasharray="1 8" />)}
        </svg>
        <div className="relative grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-6xl font-semibold leading-[0.9] tracking-[-0.04em] sm:text-8xl">Let’s build<br /><span className="text-gradient">together.</span></h2>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={`mt-8 inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-4 py-2 text-sm backdrop-blur-md transition-colors hover:bg-secondary ${focus}`}>{SUPPORT_EMAIL}<ArrowUpRight className="size-4 text-muted-foreground" /></a>
          </div>
          {sent ? (
            <div role="status" className="rounded-3xl border border-border bg-background/40 p-10 text-center backdrop-blur-xl">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-brand text-primary-foreground"><Check className="size-6" /></div>
              <p className="mt-5 font-display text-2xl">Message received.</p>
              <p className="mt-1 text-sm text-muted-foreground">This form isn’t connected yet — please email <a href={`mailto:${SUPPORT_EMAIL}`} className={`underline underline-offset-4 ${focus}`}>{SUPPORT_EMAIL}</a></p>
              <button type="button" onClick={() => setSent(false)} className={`mt-6 text-sm underline underline-offset-4 ${focus}`}>Send another</button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="space-y-3">
              <div>
                <label htmlFor="email" className="sr-only">Email</label>
                <input id="email" name="email" type="email" placeholder="Email" maxLength={255} aria-invalid={!!err.email} aria-describedby={err.email ? "email-err" : undefined} className={input} />
                {err.email && <p id="email-err" className="mt-1.5 px-2 text-sm text-destructive">{err.email}</p>}
              </div>
              <div>
                <label htmlFor="message" className="sr-only">Your idea</label>
                <textarea id="message" name="message" rows={3} placeholder="Your idea" maxLength={1000} aria-invalid={!!err.message} aria-describedby={err.message ? "message-err" : undefined} className={input} />
                {err.message && <p id="message-err" className="mt-1.5 px-2 text-sm text-destructive">{err.message}</p>}
              </div>
              <button type="submit" className={`group flex w-full items-center justify-center gap-2 rounded-2xl bg-foreground py-4 font-medium text-background transition-opacity hover:opacity-90 ${focus}`}>Send <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></button>
              <p className="px-2 text-xs text-muted-foreground">Preview form — messages aren’t delivered yet. For now, email <a href={`mailto:${SUPPORT_EMAIL}`} className={`text-foreground underline underline-offset-4 ${focus}`}>{SUPPORT_EMAIL}</a>.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-5 pb-10 text-xs text-muted-foreground">
      <div className="flex flex-col gap-6 border-t border-border pt-8 md:flex-row md:items-start md:justify-between">
        <Logo />
        <p className="max-w-md leading-relaxed">
          Support: <a href={`mailto:${SUPPORT_EMAIL}`} className={`text-foreground underline-offset-4 hover:underline ${focus}`}>{SUPPORT_EMAIL}</a><br />Reference details (not verified): ganatrainfotech@gmail.com · +971 4 552 3115 · Office 607, Al Waleed Building, Rolla Street, Bur Dubai, UAE
        </p>
      </div>
      <p className="mt-6">Independent concept — not the official company website.</p>
    </footer>
  );
}