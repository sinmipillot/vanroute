import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Lock, Users, Sparkles, Check } from "lucide-react";
import { Header } from "@/components/Header";
import { useStoreValue } from "@/hooks/use-store";
import { findMatches, getJob, updateJob, type Job } from "@/lib/store";

export const Route = createFileRoute("/customer/matching/$id")({
  head: () => ({ meta: [{ title: "Finding your match — VanRoute" }] }),
  component: Matching,
});

const STEPS = [
  { label: "Securing your deposit", icon: Lock },
  { label: "Confirming shared sharers", icon: Users },
  { label: "Locking in your price", icon: Sparkles },
];

function Matching() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setStep(1), 800));
    timers.push(setTimeout(() => setStep(2), 1700));
    timers.push(
      setTimeout(() => {
        const job = getJob(id);
        if (job) {
          const matches = findMatches(job);
          updateJob(id, { status: matches.length > 0 ? "shared" : "booked" });
        }
        navigate({ to: "/customer/confirm/$id", params: { id } });
      }, 2700),
    );
    return () => timers.forEach(clearTimeout);
  }, [id, navigate]);

  const job = useStoreValue<Job | undefined>(() => getJob(id), undefined);
  const matchCount = job ? findMatches(job).length : 0;

  return (
    <>
      <Header title="Processing booking" />

      <section className="px-4 pt-12">
        <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
          <div className="bg-gradient-brand absolute inset-0 rounded-full opacity-20 animate-pulse-ring" />
          <div className="bg-gradient-brand absolute inset-4 rounded-full opacity-30 animate-pulse-ring [animation-delay:.4s]" />
          <div className="bg-gradient-brand relative flex h-24 w-24 items-center justify-center rounded-full text-primary-foreground shadow-brand">
            <Lock className="h-10 w-10" />
          </div>
        </div>

        <h2 className="mt-8 text-center text-xl font-bold tracking-tight">
          Confirming your booking
        </h2>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          {matchCount > 0
            ? `${matchCount} other customer${matchCount > 1 ? "s" : ""} going your way`
            : "Reserving your spot on the next shared van…"}
        </p>
      </section>

      <section className="px-6 pt-10">
        <ul className="flex flex-col gap-3">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const done = i < step;
            const active = i === step;
            return (
              <li
                key={s.label}
                className={
                  "flex items-center gap-3 rounded-2xl border p-3 transition " +
                  (done
                    ? "border-primary/30 bg-primary/5"
                    : active
                      ? "border-primary bg-card shadow-brand"
                      : "border-border bg-card opacity-50")
                }
              >
                <div
                  className={
                    "flex h-9 w-9 items-center justify-center rounded-xl " +
                    (done
                      ? "bg-primary text-primary-foreground"
                      : active
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground")
                  }
                >
                  {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <span className="text-sm font-medium">{s.label}</span>
                {active && (
                  <span className="ml-auto h-2 w-2 animate-pulse rounded-full bg-primary" />
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
