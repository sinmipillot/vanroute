import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, CheckCircle2, Clock, Loader2, MapPin, Package, Plus, Users } from "lucide-react";
import { Header } from "@/components/Header";
import { useStoreValue } from "@/hooks/use-store";
import { findMatches, getJobs, type Job } from "@/lib/store";

export const Route = createFileRoute("/customer/jobs")({
  head: () => ({ meta: [{ title: "My jobs — VanRoute" }] }),
  component: MyJobs,
});

function fmtDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

const STATUS_CONFIG: Record<
  Job["status"],
  { bg: string; text: string; icon: React.ReactNode; label: string; border: string }
> = {
  matching: {
    bg: "bg-[color:var(--brand-accent)]/15",
    text: "text-[color:var(--brand-accent)]",
    icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />,
    label: "Matching",
    border: "border-l-4 border-[color:var(--brand-accent)]",
  },
  shared: {
    bg: "bg-primary/12",
    text: "text-primary",
    icon: <Users className="h-3.5 w-3.5" />,
    label: "Shared",
    border: "border-l-4 border-primary",
  },
  booked: {
    bg: "bg-primary",
    text: "text-primary-foreground",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    label: "Booked",
    border: "border-l-4 border-primary",
  },
  completed: {
    bg: "bg-muted",
    text: "text-muted-foreground",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    label: "Completed",
    border: "border-l-4 border-muted-foreground",
  },
};

function MyJobs() {
  const jobs = useStoreValue<Job[]>(() => getJobs(), []);
  const mine = jobs.slice(0, 6);

  return (
    <>
      <Header
        title="My jobs"
        right={
          <Link
            to="/customer/new"
            className="flex h-9 items-center gap-1.5 rounded-full bg-[color:var(--brand-accent)] px-3 text-xs font-semibold text-[color:var(--brand-accent-foreground)]"
          >
            <Plus className="h-4 w-4" /> New
          </Link>
        }
      />

      <section className="px-4 pt-4">
        {mine.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[color:var(--brand-accent)]/15">
              <Package className="h-8 w-8 text-[color:var(--brand-accent)]" />
            </div>
            <p className="text-base font-bold">No jobs yet</p>
            <p className="mx-auto mt-1.5 max-w-[15rem] text-xs text-muted-foreground">
              Post your first move and we'll match you with drivers heading the same way.
            </p>
            <Link
              to="/customer/new"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition hover:brightness-110"
            >
              <Plus className="h-3.5 w-3.5" /> Post your first job
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {mine.map((j) => {
              const sharers = findMatches(j).length + 1;
              return (
                <li key={j.id}>
                  <Link
                    to="/customer/job/$id"
                    params={{ id: j.id }}
                    className={`block overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/40 ${STATUS_CONFIG[j.status].border}`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${STATUS_CONFIG[j.status].bg} ${STATUS_CONFIG[j.status].text}`}
                      >
                        {STATUS_CONFIG[j.status].icon}
                        {STATUS_CONFIG[j.status].label}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        {sharers} sharing
                      </span>
                    </div>

                    <div className="flex items-start gap-2 text-sm">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <div className="font-semibold">
                          {j.pickupPostcode}
                          <span className="mx-1.5 text-muted-foreground">→</span>
                          {j.deliveryPostcode}
                        </div>
                        <div className="text-xs text-muted-foreground">{j.items}</div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {fmtDate(j.date)}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
