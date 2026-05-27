import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  Calendar,
  CheckCircle2,
  Home,
  Leaf,
  Package,
  PoundSterling,
  ReceiptText,
  Users,
} from "lucide-react";
import { Header } from "@/components/Header";
import { useStoreValue } from "@/hooks/use-store";
import {
  basePrice,
  findMatches,
  getJob,
  getPricingInfo,
  type Job,
} from "@/lib/store";

export const Route = createFileRoute("/customer/confirm/$id")({
  head: () => ({ meta: [{ title: "Booking confirmed — VanRoute" }] }),
  loader: ({ params }) => {
    return { id: params.id };
  },
  component: Confirm,
});

function fmtDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function Confirm() {
  const { id } = Route.useParams();
  const job = useStoreValue<Job | undefined>(() => getJob(id), undefined);

  if (!job) {
    return (
      <>
        <Header title="Booking" />
        <div className="p-8 text-center text-sm text-muted-foreground">
          Booking not found.{" "}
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
  const price = pricing.perCustomer;
  const solo = basePrice(miles);
  const savings = solo - price;
  const ref = job.id.slice(0, 8).toUpperCase();

  return (
    <>
      <Header title="You're booked" />

      <section className="relative px-4 pt-8 animate-fade-up">
        {/* Confetti burst */}
        <div className="pointer-events-none absolute inset-x-0 top-4 mx-auto flex h-40 max-w-sm justify-center overflow-visible">
          {Array.from({ length: 24 }).map((_, i) => {
            const colors = [
              "var(--brand-accent)",
              "var(--primary)",
              "var(--brand-blue, #3b82f6)",
              "#f5c249",
              "#ef4444",
              "#a78bfa",
            ];
            const left = 5 + ((i * 31) % 90);
            const cx = ((i % 2 === 0 ? -1 : 1) * (12 + (i * 11) % 70)) + "px";
            const delay = (i % 6) * 70;
            const bg = colors[i % colors.length];
            const size = 5 + (i % 4) * 2.5;
            const isCircle = i % 3 === 0;
            return (
              <span
                key={i}
                className={`animate-confetti absolute top-0 ${isCircle ? "rounded-full" : "rounded-[2px]"}`}
                style={{
                  left: `${left}%`,
                  width: size,
                  height: size,
                  background: bg,
                  animationDelay: `${delay}ms`,
                  ["--cx" as string]: cx,
                }}
              />
            );
          })}
        </div>

        <div className="relative flex flex-col items-center text-center">
          <div className="relative">
            <div className="bg-gradient-brand absolute inset-0 rounded-full opacity-25 blur-2xl animate-pulse-ring" />
            <div className="bg-gradient-brand absolute inset-0 rounded-full opacity-20 blur-xl" />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-brand animate-success-pop">
              <CheckCircle2 className="h-12 w-12" strokeWidth={2.2} />
            </div>
          </div>
          <h2 className="mt-6 text-2xl font-bold tracking-tight">Booking confirmed!</h2>
          <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
            Thank you! You've helped make long-distance moving more affordable and greener.
          </p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground/70">
            We're assigning a vetted driver. You'll get pickup updates here and by text.
          </p>
          {savings > 0 && (
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[color:var(--brand-accent)]/15 px-3.5 py-1.5 text-sm font-bold text-[color:var(--brand-accent)] animate-scale-in">
              <CheckCircle2 className="h-3.5 w-3.5" /> You saved £{savings} by sharing
            </div>
          )}
        </div>
      </section>


      {/* Big booking reference card */}
      <section className="px-4 pt-6 animate-fade-up">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
          <div className="flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 px-5 py-5 text-center">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <ReceiptText className="h-3.5 w-3.5" /> Booking reference
            </span>
            <span className="mt-1 font-mono text-3xl font-bold tracking-[0.15em] text-foreground">
              {ref}
            </span>
            <span className="mt-1 text-[10px] text-muted-foreground">Save this number</span>
          </div>

          <div className="px-5 py-4">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center pt-1">
                <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                <div className="my-1 h-8 w-px bg-border" />
                <div className="h-2.5 w-2.5 rounded-full border-2 border-[color:var(--brand-blue)]" />
              </div>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Pickup</div>
                <div className="text-base font-semibold">{job.pickupPostcode}</div>
                <div className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">
                  Delivery
                </div>
                <div className="text-base font-semibold">{job.deliveryPostcode}</div>
              </div>
              <div className="text-right text-xs text-muted-foreground">~{miles} mi</div>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {fmtDate(job.date)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Package className="h-3.5 w-3.5" /> {job.items}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> {sharers} sharing
              </span>
            </div>
          </div>

          <div className="border-t border-dashed border-border bg-muted/30 px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Deposit paid</span>
              <span className="font-semibold text-foreground">£35</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Due on delivery</span>
              <span className="font-semibold text-foreground">£{price - 35}</span>
            </div>
            <div className="mt-3 flex items-end justify-between border-t border-border pt-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Total
                </div>
                <div className="mt-0.5 flex items-center text-3xl font-bold">
                  <PoundSterling className="h-6 w-6" />
                  {price}
                </div>
              </div>
              {savings > 0 && (
                <div className="rounded-full bg-[color:var(--brand-accent)]/15 px-3 py-1 text-xs font-bold text-[color:var(--brand-accent)]">
                  Saved £{savings}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Impact note */}
      <section className="px-4 pt-4 animate-fade-up">
        <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100/40 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="flex-1 text-sm leading-snug text-emerald-900">
              By sharing this van you helped reduce CO₂ by{" "}
              <span className="font-bold">~{Math.max(20, Math.round(miles * 0.18))} kg</span> and
              saved another person money.
            </div>
          </div>
        </div>
      </section>

      {/* Next steps */}
      <section className="px-4 pt-4 animate-fade-up">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          What happens next
        </h3>
        <ol className="flex flex-col gap-2">
          {[
            { n: "1", t: "Driver assigned", d: "We match a vetted driver within minutes" },
            { n: "2", t: "Pickup updates", d: "Live tracking & ETA the day before" },
            { n: "3", t: "Pay on delivery", d: "Balance taken once items arrive safely" },
          ].map((s) => (
            <li key={s.n} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                {s.n}
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold">{s.t}</div>
                <div className="text-xs text-muted-foreground">{s.d}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Greener moving thank you */}
      <section className="px-4 pt-4 animate-fade-up">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-500/10 px-4 py-3 text-center text-sm font-semibold text-emerald-800">
          <Leaf className="mr-1.5 inline h-4 w-4" />
          Thank you for choosing greener moving 💚
        </div>
      </section>

      <section className="px-4 pt-5">
        <Link
          to="/customer/job/$id"
          params={{ id: job.id }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 font-semibold text-primary-foreground shadow-brand transition hover:bg-primary/90"
        >
          View booking
        </Link>
        <Link
          to="/customer"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
        >
          <Home className="h-4 w-4" /> Back to home
        </Link>
      </section>
    </>
  );
}
