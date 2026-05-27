import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Truck, Package, ArrowRight, Users, PoundSterling, Leaf, ShieldCheck, Route as RouteIcon } from "lucide-react";
import { setRole } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VanRoute — Share a van, split the cost" },
      {
        name: "description",
        content:
          "VanRoute matches UK customers moving single bulky items along the same route on the same day. Share a van and pay less.",
      },
      { property: "og:title", content: "VanRoute — Share a van, split the cost" },
      {
        property: "og:description",
        content: "Long-distance van sharing for single items and small loads across the UK.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  useEffect(() => {
    setRole(null);
  }, []);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-background">
      {/* Hero */}
      <div className="bg-gradient-brand relative overflow-hidden px-6 pb-10 pt-12 text-primary-foreground">
        <div className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Truck className="h-5 w-5" />
          </div>
          <span className="text-base">VanRoute</span>
        </div>
        <h1 className="mt-7 text-[2.8rem] font-extrabold leading-[1.05] tracking-tight">
          Share a van.
          <br />
          <span className="opacity-80">Split the cost.</span>
        </h1>
        <p className="mt-4 max-w-[16rem] text-[15px] leading-relaxed opacity-90">
          Move a sofa, fridge or boxes across the UK. We match you with others
          going the same way — same day.
        </p>
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-white/15 blur-3xl" />
        <div className="pointer-events-none absolute -top-10 right-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
      </div>

      {/* Benefit cards */}
      <div className="-mt-5 grid grid-cols-3 gap-3 px-6">
        {[
          { icon: Users, label: "Matched", desc: "With others" },
          { icon: PoundSterling, label: "Cheaper", desc: "Up to 58% off" },
          { icon: Leaf, label: "Greener", desc: "Fewer trips" },
        ].map(({ icon: Icon, label, desc }, i) => (
          <div
            key={label}
            className="animate-fade-up flex flex-col items-center gap-2 rounded-2xl border border-border bg-card px-2 py-4 text-center shadow-sm"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Icon className="h-5 w-5 text-primary" strokeWidth={2.2} />
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">{label}</div>
              <div className="text-[11px] text-muted-foreground">{desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Role selection */}
      <div className="flex flex-1 flex-col gap-3 px-6 pb-10 pt-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          I want to
        </p>

        <Link
          to="/customer/new"
          onClick={() => setRole("customer")}
          className="group animate-fade-up flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-brand"
          style={{ animationDelay: "200ms" }}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Package className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="text-base font-bold">Send something</div>
            <div className="mt-0.5 text-sm text-muted-foreground">
              Sofa, fridge, boxes — book in 60s
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
        </Link>

        <Link
          to="/driver"
          onClick={() => setRole("driver")}
          className="group animate-fade-up flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[color:var(--brand-blue)] hover:shadow-soft"
          style={{ animationDelay: "280ms" }}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-blue)]/12 text-[color:var(--brand-blue)]">
            <Truck className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="text-base font-bold">Drive a route</div>
            <div className="mt-0.5 text-sm text-muted-foreground">
              Pick up shared loads going your way
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-[color:var(--brand-blue)]" />
        </Link>

        {/* Mini how it works */}
        <div className="mt-4 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <RouteIcon className="h-3.5 w-3.5" />
            How VanRoute works
          </div>
          <ol className="mt-3 flex flex-col gap-2.5">
            {[
              { n: "1", t: "Post your job", d: "Pickup, delivery, date & items" },
              { n: "2", t: "Get matched", d: "We find others on the same route" },
              { n: "3", t: "Share & save", d: "Split the cost, same day delivery" },
            ].map((s) => (
              <li key={s.n} className="flex items-center gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {s.n}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{s.t}</div>
                  <div className="text-xs text-muted-foreground">{s.d}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-auto flex flex-col items-center gap-4 pt-6">
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            Insured drivers · UK-wide · Fixed pricing
          </div>
          <p className="text-center text-[11px] text-muted-foreground">
            <Link to="/customer" className="text-primary underline-offset-2 hover:underline">
              Skip to customer demo
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
