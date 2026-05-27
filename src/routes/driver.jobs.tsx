import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Calendar, MapPin, Package, PoundSterling, Truck, Users } from "lucide-react";
import { Header } from "@/components/Header";
import { useStoreValue } from "@/hooks/use-store";
import { driverPayout, estimateDistanceMiles, getJobs, routeKey, type Job } from "@/lib/store";

export const Route = createFileRoute("/driver/jobs")({
  head: () => ({ meta: [{ title: "My trips — VanRoute" }] }),
  component: DriverJobs,
});

function fmtDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

interface Trip {
  key: string;
  date: string;
  pickup: string;
  delivery: string;
  miles: number;
  jobs: Job[];
  payout: number;
}

function groupAccepted(jobs: Job[]): Trip[] {
  const mine = jobs.filter((j) => j.driverId === "demo-driver");
  const map = new Map<string, Trip>();
  for (const j of mine) {
    const k = routeKey(j.pickupPostcode, j.deliveryPostcode, j.date);
    const existing = map.get(k);
    if (existing) {
      existing.jobs.push(j);
    } else {
      const miles = estimateDistanceMiles(j.pickupPostcode, j.deliveryPostcode);
      map.set(k, {
        key: k,
        date: j.date,
        pickup: j.pickupPostcode.trim().toUpperCase().replace(/\s+/g, "").slice(0, 2),
        delivery: j.deliveryPostcode.trim().toUpperCase().replace(/\s+/g, "").slice(0, 2),
        miles,
        jobs: [j],
        payout: 0,
      });
    }
  }
  for (const t of map.values()) {
    t.payout = driverPayout(t.miles, t.jobs.length, t.jobs.some((j) => j.returnAvailable));
  }

  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function DriverJobs() {
  const jobs = useStoreValue<Job[]>(() => getJobs(), []);
  const trips = groupAccepted(jobs);
  const totalPayout = trips.reduce((s, t) => s + t.payout, 0);

  return (
    <>
      <Header title="My trips" />

      <section className="px-4 pt-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Upcoming earnings
          </div>
          <div className="mt-1 flex items-end gap-1 text-3xl font-extrabold text-primary">
            <PoundSterling className="mb-1 h-5 w-5" />
            {totalPayout}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Across {trips.length} accepted trip{trips.length === 1 ? "" : "s"}
          </div>
        </div>
      </section>

      <section className="px-4 pt-4">
        {trips.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Truck className="h-8 w-8 text-primary" />
            </div>
            <p className="text-base font-bold">No trips yet</p>
            <p className="mx-auto mt-1.5 max-w-[15rem] text-xs text-muted-foreground">
              Accepted routes will appear here with pickups, drop-offs and expected payout.
            </p>
            <Link
              to="/driver"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition hover:brightness-110"
            >
              Browse routes near you <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <div className="mt-5 flex items-center justify-center gap-4 border-t border-border pt-4 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1"><PoundSterling className="h-3 w-3" /> Weekly payouts</span>
              <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> Shared loads</span>
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {trips.map((t) => (
              <li key={t.key}>
                <Link
                  to="/driver/route/$key"
                  params={{ key: encodeURIComponent(t.key) }}
                  className="block rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/40"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {fmtDate(t.date)}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-base font-bold">
                        <MapPin className="h-4 w-4 text-primary" />
                        {t.pickup} <span className="text-muted-foreground">→</span> {t.delivery}
                      </div>
                    </div>
                    <div className="flex items-center text-lg font-extrabold text-primary">
                      <PoundSterling className="h-4 w-4" />
                      {t.payout}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-3 border-t border-border pt-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {t.jobs.length} customer
                      {t.jobs.length > 1 ? "s" : ""}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {t.miles} mi
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1 font-semibold text-primary">
                      <Package className="h-3.5 w-3.5" /> View
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="h-6" />
    </>
  );
}
