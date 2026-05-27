import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MapPin, Calendar, Package, Users, PoundSterling, CheckCircle2, Clock, Leaf, Loader2, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { TrackingMap } from "@/components/TrackingMap";
import { useStoreValue } from "@/hooks/use-store";
import {
  basePrice,
  findMatches,
  getJob,
  getPricingInfo,
  updateJob,
  type Job,
} from "@/lib/store";


export const Route = createFileRoute("/customer/job/$id")({
  head: () => ({ meta: [{ title: "Job details — VanRoute" }] }),
  loader: ({ params }) => {
    return { id: params.id };
  },
  component: JobDetail,
});

function formatDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function JobDetail() {
  const { id } = Route.useParams();
  const job = useStoreValue<Job | undefined>(() => getJob(id), undefined);

  if (!job) {
    return (
      <>
        <Header title="Job" back="/customer" />
        <div className="p-8 text-center text-sm text-muted-foreground">
          Job not found.{" "}
          <Link to="/customer" className="text-primary underline">
            Back
          </Link>
        </div>
      </>
    );
  }

  const matches = findMatches(job);
  const sharers = matches.length + 1;
  const pricing = getPricingInfo(job.pickupPostcode, job.deliveryPostcode, sharers, job.date);
  const miles = pricing.miles;
  const solo = basePrice(miles);
  const yourPrice = pricing.perCustomer;
  const savings = solo - yourPrice;

  const confirm = () => {
    updateJob(job.id, { status: sharers > 1 ? "shared" : "booked" });
  };

  const statusConfig = {
    matching: {
      bg: "bg-[color:var(--brand-accent)]/15",
      border: "border-[color:var(--brand-accent)]",
      text: "text-[color:var(--brand-accent)]",
      icon: <Loader2 className="h-4 w-4 animate-spin" />,
      label: "Matching in progress",
      sub: "We're finding sharers on your route",
    },
    shared: {
      bg: "bg-primary/12",
      border: "border-primary",
      text: "text-primary",
      icon: <Users className="h-4 w-4" />,
      label: "Shared — ready to book",
      sub: "Matched with other customers on this route",
    },
    booked: {
      bg: "bg-emerald-500/12",
      border: "border-emerald-500",
      text: "text-emerald-700",
      icon: <CheckCircle2 className="h-4 w-4" />,
      label: "Booked",
      sub: "Awaiting driver assignment",
    },
    completed: {
      bg: "bg-muted",
      border: "border-muted-foreground",
      text: "text-muted-foreground",
      icon: <CheckCircle2 className="h-4 w-4" />,
      label: "Completed",
      sub: "Your move is finished",
    },
  } as const;
  const s = statusConfig[job.status];

  return (
    <>
      <Header title="Your move" back="/customer" />

      {/* Prominent status banner */}
      <section className="px-4 pt-3">
        <div className={`flex items-center gap-3 rounded-2xl border-l-4 ${s.border} ${s.bg} p-3.5`}>
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background shadow-sm ${s.text}`}>
            {s.icon}
          </div>
          <div className="flex-1">
            <div className={`text-sm font-bold ${s.text}`}>{s.label}</div>
            <div className="text-[11px] text-muted-foreground">{s.sub}</div>
          </div>
          {job.status === "matching" && (
            <span className="rounded-full bg-[color:var(--brand-accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[color:var(--brand-accent-foreground)]">
              Live
            </span>
          )}
          {job.status === "shared" && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
              <Star className="mr-0.5 inline h-2.5 w-2.5" /> Best Price
            </span>
          )}
        </div>
      </section>

      {job.tripStartedAt && job.tripDurationMs && (
        <section className="px-4 pt-4">
          <TrackingMap
            startedAt={job.tripStartedAt}
            durationMs={job.tripDurationMs}
            pickupLabel={job.pickupPostcode}
            deliveryLabel={job.deliveryPostcode}
            perspective="customer"
          />
        </section>
      )}


      <section className="px-4 pt-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center pt-1">
              <div className="h-2.5 w-2.5 rounded-full bg-primary" />
              <div className="my-1 h-8 w-px bg-border" />
              <div className="h-2.5 w-2.5 rounded-full border-2 border-primary" />
            </div>
            <div className="flex-1">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Pickup
              </div>
              <div className="text-base font-semibold">{job.pickupPostcode}</div>
              <div className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">
                Delivery
              </div>
              <div className="text-base font-semibold">{job.deliveryPostcode}</div>
            </div>
            <div className="text-right text-xs text-muted-foreground">~{miles} mi</div>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> {formatDate(job.date)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Package className="h-3.5 w-3.5" /> {job.items}
            </span>
          </div>
        </div>
      </section>

      <section className="px-4 pt-5">
        <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-5 text-primary-foreground shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium opacity-90">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" /> {sharers} customer{sharers > 1 ? "s" : ""} on this route
            </span>
            {sharers > 1 && (
              <span className="rounded-full bg-white/20 px-2 py-0.5">Shared</span>
            )}
          </div>
          <div className="mt-3 flex items-end gap-1">
            <PoundSterling className="mb-1.5 h-6 w-6" />
            <span className="text-5xl font-semibold leading-none">{yourPrice}</span>
            {savings > 0 && (
              <span className="ml-2 mb-1.5 text-sm line-through opacity-70">
                £{solo}
              </span>
            )}
          </div>
          {savings > 0 ? (
            <div className="mt-1.5 text-sm opacity-90">
              You save £{savings} by sharing
            </div>
          ) : (
            <div className="mt-1.5 text-sm opacity-90">
              Price drops if more customers join
            </div>
          )}
        </div>
      </section>

      {/* Impact card */}
      <section className="px-4 pt-4">
        <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100/40 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="flex-1 text-sm leading-snug text-emerald-900">
              Sharing this van saves{" "}
              <span className="font-bold">~{Math.max(15, Math.round(miles * 0.18))} kg CO₂</span>{" "}
              vs driving solo. You're also making long-distance moving more affordable.
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pt-5">
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Sharing this van
        </h2>
        <ul className="flex flex-col gap-2">
          <RiderRow name={job.customerName + " (you)"} items={job.items} you />
          {matches.map((m) => (
            <RiderRow key={m.id} name={m.customerName} items={m.items} />
          ))}
          {matches.length === 0 && (
            <li className="rounded-2xl border border-dashed border-border bg-card p-4 text-center text-xs text-muted-foreground">
              <Clock className="mx-auto mb-1 h-4 w-4" />
              Looking for matches… you can still book solo.
            </li>
          )}
        </ul>
      </section>

      <section className="px-4 pt-6">
        {job.status === "matching" ? (
          <button
            onClick={confirm}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-base font-bold text-primary-foreground shadow-brand transition hover:bg-primary/90"
          >
            Confirm & book — £{yourPrice}
          </button>
        ) : job.tripStartedAt ? (
          <div className="flex w-full items-center justify-center gap-3 rounded-2xl bg-primary/10 px-4 py-4 font-bold text-primary">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-primary" />
            </span>
            Driver is on the way
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-800">
            <div className="flex items-center gap-2 text-base font-bold">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              Booked · awaiting driver
            </div>
            <p className="text-center text-xs text-emerald-700/80">
              We'll assign a vetted driver and send you pickup updates.
            </p>
          </div>
        )}
      </section>
    </>
  );
}

function RiderRow({
  name,
  items,
  you,
}: {
  name: string;
  items: string;
  you?: boolean;
}) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
        {name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{name}</span>
          {you && (
            <span className="rounded-full bg-primary/10 px-1.5 text-[10px] font-medium uppercase text-primary">
              you
            </span>
          )}
        </div>
        <div className="truncate text-xs text-muted-foreground">
          <MapPin className="mr-0.5 inline h-3 w-3" />
          {items}
        </div>
      </div>
    </li>
  );
}
