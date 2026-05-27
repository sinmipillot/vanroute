import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, Calendar, MapPin, Package, PoundSterling, Repeat, TrendingUp, Users, Zap } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Header } from "@/components/Header";
import { useStoreValue } from "@/hooks/use-store";
import { driverPayout, getRouteGroups, type RouteGroup } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/driver/")({
  head: () => ({ meta: [{ title: "Driver dashboard — VanRoute" }] }),
  component: DriverHome,
});

function fmtDate(d: string) {
  const date = new Date(d + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (date.getTime() === today.getTime()) return "Today";
  if (date.getTime() === tomorrow.getTime()) return "Tomorrow";
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function payoutFor(g: RouteGroup) {
  return driverPayout(g.miles, g.jobs.length);
}


type Filter = "all" | "today" | "shared" | "high";

function DriverHome() {
  const groups = useStoreValue<RouteGroup[]>(() => getRouteGroups(), []);
  const [filter, setFilter] = useState<Filter>("all");
  const [returnJourney, setReturnJourney] = useState(false);

  const stats = useMemo(() => {
    const totalPayout = groups.reduce((sum, g) => sum + payoutFor(g), 0);
    const totalStops = groups.reduce((sum, g) => sum + g.jobs.length, 0);
    return { trips: groups.length, payout: totalPayout, stops: totalStops };
  }, [groups]);

  const filtered = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return groups.filter((g) => {
      if (filter === "today") return g.date === todayStr;
      if (filter === "shared") return g.jobs.length >= 2;
      if (filter === "high") return payoutFor(g) >= 200;
      return true;
    });
  }, [groups, filter]);

  return (
    <>
      <Header title="Routes near you" />

      {/* Earnings summary */}
      <section className="px-4 pt-4 animate-fade-up">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/80 p-5 text-primary-foreground shadow-brand">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider opacity-90">
              <TrendingUp className="h-3.5 w-3.5" /> Available earnings
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--brand-accent)] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--brand-accent)]" />
              </span>
              Live
            </span>
          </div>
          <div className="mt-3 flex items-end gap-1 animate-float-soft">
            <PoundSterling className="mb-1.5 h-6 w-6 opacity-90" />
            <span className="text-5xl font-extrabold leading-none tracking-tight">
              {stats.payout}
            </span>
          </div>
          <div className="mt-1 text-[11px] opacity-80">
            Across {stats.trips} route{stats.trips === 1 ? "" : "s"} matching your area
          </div>
          <div className="mt-4 flex gap-4 border-t border-white/20 pt-3 text-sm">
            <span className="inline-flex items-center gap-1.5 opacity-95">
              <Zap className="h-3.5 w-3.5" /> {stats.trips} trip{stats.trips === 1 ? "" : "s"}
            </span>
            <span className="inline-flex items-center gap-1.5 opacity-95">
              <Package className="h-3.5 w-3.5" /> {stats.stops} stop{stats.stops === 1 ? "" : "s"}
            </span>
          </div>
          <div className="pointer-events-none absolute -bottom-12 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -top-10 right-12 h-24 w-24 rounded-full bg-[color:var(--brand-accent)]/20 blur-2xl" />
        </div>
      </section>

      {/* Return Journey toggle */}
      <section className="px-4 pt-3 animate-fade-up">
        <label className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 cursor-pointer transition hover:border-primary/40">
          <div className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl transition",
            returnJourney
              ? "bg-[color:var(--brand-accent)]/15 text-[color:var(--brand-accent)]"
              : "bg-muted text-muted-foreground"
          )}>
            <Repeat className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-bold">Return journey loads</div>
            <div className="text-[11px] text-muted-foreground">
              {returnJourney
                ? "Showing backload trips on your way home — +15% bonus"
                : "Earn extra on your way back. Turn on to see backloads."}
            </div>
          </div>
          <Switch checked={returnJourney} onCheckedChange={setReturnJourney} />
        </label>
      </section>




      {/* Filters */}
      <section className="sticky top-0 z-10 -mx-0 mt-4 bg-background/95 px-4 py-2.5 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {([
            { id: "all", label: "All trips" },
            { id: "today", label: "Today" },
            { id: "shared", label: "Shared loads" },
            { id: "high", label: "£200+" },
          ] as { id: Filter; label: string }[]).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition active:scale-95",
                filter === f.id
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>


      {/* Trips list */}
      <ul className="flex flex-col gap-3 px-4 pb-4 pt-2">
        {filtered.map((g) => {
          const payout = payoutFor(g);
          const shared = g.jobs.length >= 2;
          return (
            <li key={g.key}>
              <Link
                to="/driver/route/$key"
                params={{ key: encodeURIComponent(g.key) }}
                className="group block rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {fmtDate(g.date)}
                      </span>
                      {shared && (
                        <span className="rounded-full bg-[color:var(--brand-accent)]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[color:var(--brand-accent)]">
                          Shared
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-lg font-bold tracking-tight">
                      <MapPin className="h-4 w-4 shrink-0 text-primary" />
                      <span>{g.pickupArea}</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      <span>{g.deliveryArea}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end text-2xl font-extrabold leading-none text-primary">
                      <PoundSterling className="h-5 w-5" />
                      {payout}
                    </div>
                    <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      Payout
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {g.jobs.length} stop{g.jobs.length > 1 ? "s" : ""}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> ~{g.miles} mi
                  </span>
                  <span className="ml-auto font-semibold text-primary transition group-hover:translate-x-0.5">
                    View →
                  </span>
                </div>
              </Link>
            </li>
          );
        })}

        {filtered.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <MapPin className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="text-sm font-semibold text-foreground">No trips match this filter</div>
            <p className="mt-1 text-xs text-muted-foreground">
              Try a different filter or check back soon — new routes appear throughout the day.
            </p>
            <button
              onClick={() => setFilter("all")}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
            >
              Show all trips
            </button>
          </li>
        )}

      </ul>
    </>
  );
}
