import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Leaf,
  Loader2,
  Lock,
  Package,
  PoundSterling,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Users,
} from "lucide-react";
import { Header } from "@/components/Header";
import {
  addJob,
  basePrice,
  clearDraft,
  estimateDistanceMiles,
  getDraft,
  getJobs,
  getPricingInfo,
  routeKey,
} from "@/lib/store";

export const Route = createFileRoute("/customer/preview")({
  head: () => ({ meta: [{ title: "Route preview — VanRoute" }] }),
  component: Preview,
});

function fmtDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

const TIME_LABEL: Record<string, string> = {
  morning: "Morning (8am–12pm)",
  afternoon: "Afternoon (12pm–6pm)",
  anytime: "Anytime",
};

function Preview() {
  const navigate = useNavigate();
  const draft = typeof window !== "undefined" ? getDraft() : null;

  const miles = draft ? estimateDistanceMiles(draft.pickupPostcode, draft.deliveryPostcode) : 0;

  const matchJobs = useMemo(() => {
    if (!draft) return [] as ReturnType<typeof getJobs>;
    const key = routeKey(draft.pickupPostcode, draft.deliveryPostcode, draft.date);
    const sameRoute = getJobs().filter(
      (j) => routeKey(j.pickupPostcode, j.deliveryPostcode, j.date) === key,
    );
    if (sameRoute.length > 0) return sameRoute;
    // Demo fallback: surface 2-3 plausible sharers on the same corridor (any date)
    const corridor = getJobs().filter(
      (j) =>
        j.pickupPostcode.slice(0, 2).toUpperCase() ===
          draft.pickupPostcode.slice(0, 2).toUpperCase() &&
        j.deliveryPostcode.slice(0, 2).toUpperCase() ===
          draft.deliveryPostcode.slice(0, 2).toUpperCase(),
    );
    return corridor.slice(0, 3);
  }, [draft]);
  const matches = matchJobs.length;

  // Simulated match-finding (visual flair on the preview screen)
  const [scanning, setScanning] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setScanning(false), 1400);
    return () => clearTimeout(t);
  }, []);


  if (!draft) {
    return <Navigate to="/customer/new" />;
  }

  const solo = basePrice(miles);
  const effectiveSharers = Math.max(2, matches + 1);
  const pricing = getPricingInfo(
    draft.pickupPostcode,
    draft.deliveryPostcode,
    effectiveSharers,
    draft.date,
  );
  const sharedNow = pricing.perCustomer;
  const sharedFour = getPricingInfo(
    draft.pickupPostcode,
    draft.deliveryPostcode,
    4,
    draft.date,
  ).perCustomer;
  // Absolute floor across sharer counts + super-flex date window
  const absoluteBest = getPricingInfo(
    draft.pickupPostcode,
    draft.deliveryPostcode,
    5,
  ).bestPrice;
  const savings = solo - sharedNow;
  const maxSavings = solo - absoluteBest;
  const pct = Math.round((savings / solo) * 100);
  const isBestPrice = pricing.flexTier === "super";
  const potentialFlexSaving = sharedNow - absoluteBest;
  const deposit = 35;
  const remainder = sharedNow - deposit;

  const confirmAndPay = () => {
    if (submitting) return;
    setSubmitting(true);
    // Small delay so the loading state is perceivable and feels intentional
    setTimeout(() => {
      const job = addJob({
        customerName: draft!.customerName || "You",
        pickupPostcode: draft!.pickupPostcode,
        deliveryPostcode: draft!.deliveryPostcode,
        items: draft!.items,
        size: draft!.size,
        photos: draft!.photos,
        date: draft!.date,
        time: draft!.time,
        notes: draft!.notes,
      });
      clearDraft();
      navigate({ to: "/customer/matching/$id", params: { id: job.id } });
    }, 600);
  };


  return (
    <>
      <Header title="Your route & price" back="/customer/new" />

      {/* Scroll area with bottom padding for sticky CTA */}
      <div className="pb-32">
        {/* Match status pill */}
        <section className="px-4 pt-3 animate-fade-up">
          <div
            className={
              "relative overflow-hidden rounded-2xl border p-3.5 transition-colors " +
              (scanning ? "border-border bg-card" : "border-primary/30 bg-primary/5")
            }
          >
            <div className="flex items-center gap-3">
              <div
                className={
                  "flex h-10 w-10 items-center justify-center rounded-xl transition " +
                  (scanning
                    ? "bg-muted text-muted-foreground"
                    : "bg-primary text-primary-foreground animate-scale-in")
                }
              >
                {scanning ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Check className="h-5 w-5" strokeWidth={2.5} />
                )}
              </div>
              <div className="flex-1">
                {scanning ? (
                  <>
                    <div className="text-sm font-semibold text-foreground">
                      Scanning vans on this route…
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Checking customers going your way
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-semibold text-foreground">
                      {matches > 0
                        ? `${matches} match${matches > 1 ? "es" : ""} found on this route`
                        : "Shared van likely available"}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {matches > 0
                        ? `Sharing with ${matchJobs
                            .slice(0, 3)
                            .map((j) => j.customerName?.split(" ")[0] || "Customer")
                            .join(", ")}`
                        : "Lock in the shared price below"}
                    </div>
                  </>
                )}
              </div>
              {!scanning && (
                <span className="rounded-full bg-[color:var(--brand-accent)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[color:var(--brand-accent-foreground)] animate-scale-in">
                  Match
                </span>
              )}
            </div>
          </div>
        </section>

        {/* HERO: Big savings — the centrepiece */}
        <section className="px-4 pt-4">
          <div
            className={
              "bg-gradient-brand relative overflow-hidden rounded-3xl px-5 pt-5 pb-6 text-primary-foreground shadow-brand " +
              (scanning ? "" : "shimmer-overlay")
            }
          >
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider opacity-90">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> Shared van savings
              </span>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] backdrop-blur">
                -{pct}%
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold opacity-90">Save</span>
              <span className="flex items-baseline text-[64px] font-extrabold leading-none tracking-tight animate-count-pop">
                <PoundSterling className="h-9 w-9" strokeWidth={2.5} />
                {savings}
              </span>
            </div>
            <div className="mt-2 text-xs opacity-90">
              vs solo price · up to{" "}
              <span className="font-bold text-white">£{maxSavings}</span> when fully shared
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/12 p-3 backdrop-blur">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                <Leaf className="h-4 w-4" />
              </div>
              <div className="flex-1 text-[11px] leading-tight opacity-95">
                Sharing this trip avoids{" "}
                <span className="font-bold text-white">~{Math.round(miles * 0.18)} kg CO₂</span>{" "}
                vs driving solo
              </div>
            </div>

            <div className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
            <div className="pointer-events-none absolute -top-10 -right-4 h-24 w-24 rounded-full bg-[color:var(--brand-accent)]/40 blur-2xl" />
          </div>
        </section>

        {/* Solo vs Shared — Shared dominates */}
        <section className="px-4 pt-3 animate-fade-up">
          <div className="grid grid-cols-5 gap-2.5">
            <div className="col-span-2 relative rounded-2xl border border-border bg-card p-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Solo
              </div>
              <div className="mt-1 flex items-end text-2xl font-bold text-muted-foreground/70 line-through decoration-2 decoration-muted-foreground/40">
                <PoundSterling className="mb-0.5 h-4 w-4" />
                {solo}
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">Your own van</div>
            </div>

            <div className="col-span-3 relative overflow-hidden rounded-2xl border-[3px] border-[color:var(--brand-accent)] bg-gradient-to-br from-[color:var(--brand-accent)]/15 via-[color:var(--brand-accent)]/8 to-emerald-500/10 p-4 shadow-brand ring-2 ring-[color:var(--brand-accent)]/30">
              <div className="pointer-events-none absolute -top-6 -right-6 h-20 w-20 rounded-full bg-[color:var(--brand-accent)]/30 blur-2xl" />
              <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[color:var(--brand-accent)]">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Shared van
                </span>
                <span className="rounded-full bg-[color:var(--brand-accent)] px-2 py-0.5 text-[9px] text-[color:var(--brand-accent-foreground)] shadow-soft">
                  ★ Best
                </span>
              </div>
              <div className="mt-1 flex items-end text-[40px] font-extrabold leading-none text-foreground tracking-tight">
                <PoundSterling className="mb-1.5 h-6 w-6" strokeWidth={2.5} />
                {sharedNow}
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[color:var(--brand-accent)] px-2 py-0.5 text-[11px] font-extrabold text-[color:var(--brand-accent-foreground)]">
                <TrendingDown className="h-3 w-3" strokeWidth={3} />
                Save £{savings} ({pct}%)
              </div>
            </div>
          </div>
        </section>

        {/* Date flexibility pricing — Best Price tier highlight */}
        <section className="px-4 pt-3 animate-fade-up">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold">Date flexibility</span>
              </div>
              {isBestPrice ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[color:var(--brand-accent)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[color:var(--brand-accent-foreground)] animate-scale-in">
                  <Sparkles className="h-3 w-3" /> Best Price
                </span>
              ) : (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {pricing.daysAhead}d ahead
                </span>
              )}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
              <FlexTile
                title="ASAP"
                sub="≤2 days"
                price={pricing.asapPrice}
                active={pricing.flexTier === "asap"}
              />
              <FlexTile
                title="Flexible"
                sub="3–6 days"
                price={pricing.flexPrice}
                active={pricing.flexTier === "flex"}
              />
              <FlexTile
                title="Best Price"
                sub="7+ days"
                price={pricing.bestPrice}
                active={pricing.flexTier === "super"}
                best
              />
            </div>
            {!isBestPrice && potentialFlexSaving > 0 && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[color:var(--brand-accent)]/10 px-3 py-2 text-[11px]">
                <TrendingDown className="h-3.5 w-3.5 text-[color:var(--brand-accent)]" />
                <span className="text-foreground">
                  Move your date 7+ days out to save{" "}
                  <span className="font-bold text-[color:var(--brand-accent)]">
                    £{potentialFlexSaving} more
                  </span>
                </span>
              </div>
            )}
            {isBestPrice && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[color:var(--brand-accent)]/10 px-3 py-2 text-[11px]">
                <Check className="h-3.5 w-3.5 text-[color:var(--brand-accent)]" strokeWidth={3} />
                <span className="font-semibold text-foreground">
                  You picked our cheapest window — locked in.
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Pricing breakdown — fixed route or distance-based */}
        <section className="px-4 pt-3 animate-fade-up">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-start gap-3">
              <div
                className={
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl " +
                  (pricing.type === "fixed"
                    ? "bg-primary/10 text-primary"
                    : "bg-[color:var(--brand-accent)]/15 text-[color:var(--brand-accent)]")
                }
              >
                {pricing.type === "fixed" ? (
                  <ShieldCheck className="h-5 w-5" />
                ) : (
                  <TrendingDown className="h-5 w-5" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">
                    {pricing.type === "fixed" ? "Fixed route price" : "Distance-based price"}
                  </span>
                  <span
                    className={
                      "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider " +
                      (pricing.type === "fixed"
                        ? "bg-primary text-primary-foreground"
                        : "bg-[color:var(--brand-accent)] text-[color:var(--brand-accent-foreground)]")
                    }
                  >
                    {pricing.type === "fixed" ? "Popular" : "Calculated"}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {pricing.type === "fixed"
                    ? `${pricing.label} — locked shared rate`
                    : `${pricing.miles} mi × £${pricing.perMile?.toFixed(2)}/mi shared + £35 handling`}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
                  <div className="rounded-lg bg-muted/60 px-2.5 py-1.5">
                    <div className="font-semibold text-foreground">
                      {effectiveSharers} sharer{effectiveSharers > 1 ? "s" : ""}
                    </div>
                    <div className="text-muted-foreground">Your slot today</div>
                  </div>
                  <div className="rounded-lg bg-muted/60 px-2.5 py-1.5">
                    <div className="font-semibold text-foreground">£{sharedFour}</div>
                    <div className="text-muted-foreground">When fully shared (4)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 pt-3 animate-fade-up">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Your route</span>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-primary">
                ~{miles} mi
              </span>
            </div>

            <div className="mt-3 flex items-start gap-3">
              <div className="flex flex-col items-center pt-1">
                <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                <div className="my-1 h-10 w-px bg-border" />
                <div className="h-2.5 w-2.5 rounded-full border-2 border-[color:var(--brand-accent)]" />
              </div>
              <div className="flex-1">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Pickup
                </div>
                <div className="text-lg font-bold leading-tight">{draft.pickupPostcode}</div>
                <div className="mt-3 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Delivery
                </div>
                <div className="text-lg font-bold leading-tight">{draft.deliveryPostcode}</div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-3 text-xs text-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                {fmtDate(draft.date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {TIME_LABEL[draft.time] ?? draft.time}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-primary" />
                {draft.size}
              </span>
            </div>

            <div className="mt-3 rounded-xl bg-muted/60 p-3 text-xs">
              <span className="font-semibold">Items: </span>
              <span className="text-muted-foreground">{draft.items}</span>
            </div>

            {draft.photos.length > 0 && (
              <div className="mt-3 flex gap-1.5">
                {draft.photos.map((p, i) => (
                  <img key={i} src={p} alt="" className="h-14 w-14 rounded-lg object-cover" />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Impact card */}
        <section className="px-4 pt-3 animate-fade-up">
          <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100/40 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700">
                <Leaf className="h-5 w-5" />
              </div>
              <div className="flex-1 text-sm leading-snug text-emerald-900">
                Your shared trip saves{" "}
                <span className="font-bold">~{Math.max(15, Math.round(miles * 0.18))} kg CO₂</span>{" "}
                and supports local drivers through better backload earnings.
              </div>
            </div>
          </div>
        </section>

        {/* Payment breakdown */}
        <section className="px-4 pt-3 animate-fade-up">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Lock className="h-3.5 w-3.5" /> Deposit today
              </span>
              <span className="font-bold text-foreground">£{deposit}</span>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-border px-4 py-3 text-sm">
              <span className="text-muted-foreground">On delivery</span>
              <span className="font-semibold text-foreground">£{remainder}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total
              </span>
              <span className="flex items-center text-lg font-bold text-foreground">
                <PoundSterling className="h-4 w-4" />
                {sharedNow}
              </span>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2 text-[10px]">
            <Trust icon={<Users className="h-3 w-3" />} label="Vetted drivers" />
            <Trust icon={<ShieldCheck className="h-3 w-3" />} label="£10k insured" />
            <Trust icon={<Lock className="h-3 w-3" />} label="Free cancel 24h" />
          </div>
        </section>
      </div>

      {/* Sticky CTA bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        <button
          onClick={confirmAndPay}
          disabled={scanning || submitting}
          className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[color:var(--brand-accent)] px-4 py-4 text-base font-bold text-[color:var(--brand-accent-foreground)] shadow-soft transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {!scanning && !submitting && (
            <span className="pointer-events-none absolute inset-y-0 left-0 w-2/5 -skew-x-12 bg-white/25 opacity-0 transition-all duration-700 group-hover:left-full group-hover:opacity-100" />
          )}
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Lock className="h-4 w-4" />
          )}
          <span className="relative">
            {submitting
              ? "Securing your booking…"
              : scanning
                ? "Finding matches…"
                : `Confirm & Pay £${deposit} Deposit`}
          </span>
          {!scanning && !submitting && (
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          )}
        </button>

        <div className="mt-1.5 flex items-center justify-center gap-3 text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3 w-3 text-primary" /> Secure payment
          </span>
          <span>·</span>
          <Link to="/customer/new" className="underline-offset-2 hover:underline">
            Edit details
          </Link>
        </div>
      </div>
    </>
  );
}

function Trust({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center justify-center gap-1 rounded-lg border border-border bg-card px-2 py-1.5 text-muted-foreground">
      {icon}
      <span className="font-medium">{label}</span>
    </div>
  );
}

function FlexTile({
  title,
  sub,
  price,
  active,
  best,
}: {
  title: string;
  sub: string;
  price: number;
  active: boolean;
  best?: boolean;
}) {
  const base =
    "relative rounded-xl border-2 px-2 py-3 transition flex flex-col items-center justify-center";
  const tone = best
    ? "border-[color:var(--brand-accent)] bg-gradient-to-br from-[color:var(--brand-accent)]/20 to-[color:var(--brand-accent)]/5 shadow-brand ring-2 ring-[color:var(--brand-accent)]/40"
    : active
      ? "border-primary bg-primary/8"
      : "border-border bg-muted/40 opacity-60";
  return (
    <div className={`${base} ${tone}`}>
      {best && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[color:var(--brand-accent)] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[color:var(--brand-accent-foreground)] shadow-soft">
          ★ Best Price
        </span>
      )}
      <div
        className={
          "mt-0.5 text-[10px] font-bold uppercase tracking-wider " +
          (best
            ? "text-[color:var(--brand-accent)]"
            : active
              ? "text-primary"
              : "text-muted-foreground")
        }
      >
        {title}
      </div>
      <div className="text-[9px] text-muted-foreground">{sub}</div>
      <div
        className={
          "mt-1 flex items-baseline font-extrabold " +
          (best ? "text-lg text-foreground" : active ? "text-base text-foreground" : "text-base text-muted-foreground")
        }
      >
        <PoundSterling className={best ? "h-3.5 w-3.5" : "h-3 w-3"} />
        {price}
      </div>
    </div>
  );
}
