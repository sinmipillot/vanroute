import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, ArrowRight, ShieldCheck, PoundSterling, Leaf, Truck, Package, Route as RouteIcon, Clock, Handshake, BadgeCheck, Lock, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { useStoreValue } from "@/hooks/use-store";
import { getJobs, type Job } from "@/lib/store";

export const Route = createFileRoute("/customer/")({
  head: () => ({ meta: [{ title: "Home — VanRoute" }] }),
  component: CustomerHome,
});

function CustomerHome() {
  const jobs = useStoreValue<Job[]>(() => getJobs(), []);
  const active = jobs.filter((j) => j.status !== "completed").length;

  return (
    <>
      <Header title="VanRoute" />

      {/* Hero */}
      <section className="px-4 pt-4">
        <div className="bg-gradient-brand relative overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-brand">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider opacity-90">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--brand-accent)] shadow-[0_0_8px_var(--brand-accent)]" />
            Good to see you
          </div>
          <h2 className="mt-2 text-[1.7rem] font-extrabold leading-[1.05] tracking-tight">
            Share a van.<br />Split the cost.<br />
            <span className="text-[color:var(--brand-accent)]">Save up to 58%.</span>
          </h2>
          <p className="mt-2 max-w-[18rem] text-sm leading-relaxed opacity-90">
            Move greener across the UK — matched with others heading the same way.
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[color:var(--brand-accent)]/90">
            <Leaf className="h-3 w-3" /> Helping reduce empty van miles and CO₂ across the UK
          </p>
          <Link
            to="/customer/new"
            className="group mt-5 inline-flex items-center gap-2 rounded-full bg-[color:var(--brand-accent)] px-5 py-3 text-sm font-bold text-[color:var(--brand-accent-foreground)] shadow-soft transition active:scale-[0.98] hover:brightness-105"
          >
            <Plus className="h-4 w-4 transition group-hover:rotate-90" /> Post a new job
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold opacity-95">
            <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Vetted Drivers</span>
            <span className="opacity-60">•</span>
            <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" /> £10k Insured</span>
            <span className="opacity-60">•</span>
            <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-current" /> 4.9/5 Rating</span>
            <span className="opacity-60">•</span>
            <span className="inline-flex items-center gap-1"><Leaf className="h-3 w-3" /> 1000+ Happy Moves</span>
          </div>
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-white/12 blur-3xl" />
          <div className="pointer-events-none absolute -top-8 right-10 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
        </div>
      </section>


      {/* Trust badges */}
      <section className="px-4 pt-5">
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: PoundSterling, label: "Fixed price", color: "bg-primary/10 text-primary" },
            { icon: ShieldCheck, label: "Insured", color: "bg-[color:var(--brand-accent)]/12 text-[color:var(--brand-accent)]" },
            { icon: Leaf, label: "Eco-friendly", color: "bg-emerald-100 text-emerald-700" },
          ].map(({ icon: Icon, label, color }, i) => (
            <div
              key={label}
              className="animate-fade-up flex flex-col items-center gap-2 rounded-2xl border border-border bg-card px-2 py-3.5 text-center"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${color}`}>
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <span className="text-xs font-bold">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Activity card */}
      <section className="px-4 pt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Your activity
          </h3>
          <Link to="/customer/jobs" className="text-xs font-bold text-primary">
            View all
          </Link>
        </div>
        <Link
          to="/customer/jobs"
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Truck className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-bold">
              {active === 0 ? "No active jobs" : `${active} active job${active > 1 ? "s" : ""}`}
            </div>
            <div className="text-xs text-muted-foreground">
              {active === 0 ? "Post a job to get started" : "Tap to manage your moves"}
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      </section>

      {/* Quick stats / promo */}
      <section className="px-4 pt-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--brand-accent)]/12">
              <PoundSterling className="h-5 w-5 text-[color:var(--brand-accent)]" />
            </div>
            <div className="text-lg font-extrabold text-foreground">60%</div>
            <div className="text-xs text-muted-foreground">Average savings</div>
          </div>
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div className="text-lg font-extrabold text-foreground">24h</div>
            <div className="text-xs text-muted-foreground">Same-day delivery</div>
          </div>
        </div>
      </section>

      {/* Trust signals row */}
      <section className="px-4 pt-5">
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Why VanRoute
          </h3>
          <ul className="flex flex-col gap-3">
            {[
              { icon: BadgeCheck, t: "Verified drivers", d: "ID, licence & insurance checked" },
              { icon: Lock, t: "Secure payments", d: "Encrypted & held until delivery" },
              { icon: Star, t: "Rated 4.9 / 5", d: "From 12,400+ deliveries this month" },
            ].map(({ icon: Icon, t, d }) => (
              <li key={t} className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="h-4.5 w-4.5" strokeWidth={2.2} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold">{t}</div>
                  <div className="text-xs text-muted-foreground">{d}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 pt-6">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          How it works
        </h3>
        <ol className="flex flex-col gap-2.5">
          {[
            { icon: Package, t: "Post your job", d: "Pickup, delivery, date, items" },
            { icon: Handshake, t: "Match with others", d: "We find sharers on your route" },
            { icon: RouteIcon, t: "Book & relax", d: "A vetted driver handles the rest" },
          ].map(({ icon: Icon, t, d }, i) => (
            <li
              key={t}
              className="animate-fade-up flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5"
              style={{ animationDelay: `${(i + 1) * 100}ms` }}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold">{t}</div>
                <div className="text-xs text-muted-foreground">{d}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Spacer for bottom nav */}
      <div className="h-6" />
    </>
  );
}
