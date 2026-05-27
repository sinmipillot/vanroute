import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftRight, Calendar, CheckCircle2, MapPin, Package, Play, PoundSterling, ShieldCheck, Users } from "lucide-react";
import { Header } from "@/components/Header";
import { TrackingMap } from "@/components/TrackingMap";
import { useStoreValue } from "@/hooks/use-store";
import { basePrice, driverPayout, getRouteGroups, PLATFORM_FEE, sharedPrice, updateJob, type RouteGroup } from "@/lib/store";


export const Route = createFileRoute("/driver/route/$key")({
  head: () => ({ meta: [{ title: "Trip details — VanRoute" }] }),
  component: RouteDetail,
});

function fmtDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function RouteDetail() {
  const { key } = Route.useParams();
  const decoded = decodeURIComponent(key);
  const groups = useStoreValue<RouteGroup[]>(() => getRouteGroups(), []);
  const group = groups.find((g) => g.key === decoded);

  if (!group) {
    return (
      <>
        <Header title="Trip" back="/driver" />
        <div className="p-8 text-center text-sm text-muted-foreground">
          Trip no longer available.{" "}
          <Link to="/driver" className="text-primary underline">Back to routes</Link>
        </div>
      </>
    );
  }

  const sharers = group.jobs.length;
  const returnAvailable = group.jobs.some((j) => j.returnAvailable);
  const perCustomer = sharers <= 1 ? basePrice(group.miles) : sharedPrice(group.miles, sharers);
  const grossRevenue = perCustomer * sharers;
  const platformFee = Math.round(grossRevenue * PLATFORM_FEE);
  const returnBonus = returnAvailable
    ? driverPayout(group.miles, sharers, true) - driverPayout(group.miles, sharers, false)
    : 0;
  const payout = driverPayout(group.miles, sharers, returnAvailable);
  const fuelEst = Math.round(group.miles * 0.18);
  const net = payout - fuelEst;


  const isAccepted = group.jobs.every((j) => j.driverId);
  const tripStartedAt = group.jobs[0]?.tripStartedAt;
  const tripDurationMs = group.jobs[0]?.tripDurationMs;

  const accept = () => {
    for (const j of group.jobs) updateJob(j.id, { status: "booked", driverId: "demo-driver" });
  };

  const startTrip = () => {
    // ~6 seconds per mile, capped 90s–4min for demo realism
    const duration = Math.min(240000, Math.max(90000, group.miles * 600));
    const now = Date.now();
    for (const j of group.jobs) updateJob(j.id, { tripStartedAt: now, tripDurationMs: duration });
  };

  const completeTrip = () => {
    for (const j of group.jobs) updateJob(j.id, { status: "completed" });
  };

  const tripDone =
    tripStartedAt && tripDurationMs && Date.now() - tripStartedAt >= tripDurationMs;



  return (
    <>
      <Header title={`${group.pickupArea} → ${group.deliveryArea}`} back="/driver" />

      {/* Earnings hero */}
      <section className="px-4 pt-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/85 p-5 text-primary-foreground shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider opacity-90">
            Total payout
          </div>
          <div className="mt-1 flex items-end">
            <PoundSterling className="mb-1.5 h-7 w-7" />
            <span className="text-6xl font-extrabold leading-none tracking-tight">{payout}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm opacity-95">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" /> {fmtDate(group.date)}
            </span>
            <span>~{group.miles} miles</span>
            <span>{group.jobs.length} stops</span>
          </div>
          <div className="pointer-events-none absolute -bottom-12 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        </div>
      </section>

      {/* Earnings breakdown */}
      <section className="px-4 pt-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Earnings breakdown
          </h3>
          <dl className="mt-3 flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                Customer revenue ({sharers} × £{perCustomer})
              </dt>
              <dd className="font-semibold">£{grossRevenue}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Platform fee (15%)</dt>
              <dd className="font-semibold">−£{platformFee}</dd>
            </div>
            {returnBonus > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Return-trip bonus</dt>
                <dd className="font-semibold text-[color:var(--brand-accent)]">
                  +£{returnBonus}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Est. fuel ({group.miles} mi)</dt>
              <dd className="font-semibold">−£{fuelEst}</dd>
            </div>
            <div className="mt-2 flex justify-between border-t border-border pt-2">
              <dt className="font-bold">Net estimate</dt>
              <dd className="text-lg font-extrabold text-primary">£{net}</dd>
            </div>
          </dl>

        </div>
      </section>

      {/* Stops */}
      <section className="px-4 pt-5">
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Stops on this run
        </h2>
        <ul className="flex flex-col gap-2">
          {group.jobs.map((j, i) => (
            <li
              key={j.id}
              className="flex gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {i + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{j.customerName}</div>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">
                    {j.pickupPostcode} → {j.deliveryPostcode}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Package className="h-3 w-3 shrink-0" />
                  <span className="truncate">{j.items}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Return-trip availability */}
      <section className="px-4 pt-4">
        {(() => {
          const potentialBonus = driverPayout(group.miles, sharers, true) - driverPayout(group.miles, sharers, false);
          return (
            <button
              type="button"
              onClick={() => {
                const next = !returnAvailable;
                for (const j of group.jobs) updateJob(j.id, { returnAvailable: next });
              }}
              className={
                "flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition " +
                (returnAvailable
                  ? "border-[color:var(--brand-accent)] bg-[color:var(--brand-accent)]/10 shadow-sm"
                  : "border-[color:var(--brand-accent)]/40 bg-[color:var(--brand-accent)]/5 hover:border-[color:var(--brand-accent)] hover:bg-[color:var(--brand-accent)]/10")
              }
            >
              <div
                className={
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl " +
                  (returnAvailable
                    ? "bg-[color:var(--brand-accent)] text-[color:var(--brand-accent-foreground)]"
                    : "bg-[color:var(--brand-accent)]/15 text-[color:var(--brand-accent)]")
                }
              >
                <ArrowLeftRight className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">
                    {returnAvailable ? "Return trip added" : "Add a return trip"}
                  </span>
                  <span className="rounded-full bg-[color:var(--brand-accent)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[color:var(--brand-accent-foreground)]">
                    +£{potentialBonus}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  {group.deliveryArea} → {group.pickupArea} · +15% bonus paid on completion
                </div>
              </div>
              <div
                className={
                  "relative h-6 w-11 shrink-0 rounded-full transition " +
                  (returnAvailable ? "bg-[color:var(--brand-accent)]" : "bg-muted")
                }
              >
                <span
                  className={
                    "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all " +
                    (returnAvailable ? "left-5" : "left-0.5")
                  }
                />
              </div>
            </button>
          );
        })()}
      </section>


      {/* Trust */}
      {tripStartedAt && tripDurationMs && (
        <section className="px-4 pt-4">
          <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Live tracking
          </h2>
          <TrackingMap
            startedAt={tripStartedAt}
            durationMs={tripDurationMs}
            pickupLabel={group.pickupArea}
            deliveryLabel={group.deliveryArea}
            perspective="driver"
          />
        </section>
      )}

      <section className="px-4 pt-4">
        <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
          Fixed payout · Customers pre-paid deposit · Cancel free up to 2h before
        </div>
      </section>

      {/* Sticky CTA */}
      <div className="sticky bottom-0 mt-6 border-t border-border bg-card/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {!isAccepted ? (
          <>
            <button
              onClick={accept}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[color:var(--brand-accent)] px-4 py-4 text-base font-bold text-[color:var(--brand-accent-foreground)] shadow-md transition hover:brightness-105 active:scale-[0.99]"
            >
              <Users className="h-5 w-5" />
              Accept trip · £{payout}
            </button>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              You'll be confirmed with all {group.jobs.length} customer{group.jobs.length > 1 ? "s" : ""} instantly.
            </p>
          </>
        ) : !tripStartedAt ? (
          <>
            <button
              onClick={startTrip}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-base font-bold text-primary-foreground shadow-md transition hover:bg-primary/90 active:scale-[0.99]"
            >
              <Play className="h-5 w-5 fill-current" />
              Start trip
            </button>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Customers will see your live progress.
            </p>
          </>
        ) : tripDone ? (
          <button
            onClick={completeTrip}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-base font-bold text-primary-foreground shadow-md"
          >
            <CheckCircle2 className="h-5 w-5" />
            Mark trip complete
          </button>
        ) : (
          <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary/10 px-4 py-4 text-base font-bold text-primary">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </span>
            Trip in progress
          </div>
        )}
      </div>
    </>
  );
}

