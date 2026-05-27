import { useEffect, useState } from "react";
import { Navigation, MapPin, Clock } from "lucide-react";

interface Props {
  startedAt: number;
  durationMs: number;
  pickupLabel: string;
  deliveryLabel: string;
  perspective?: "driver" | "customer";
}

export function TrackingMap({
  startedAt,
  durationMs,
  pickupLabel,
  deliveryLabel,
  perspective = "customer",
}: Props) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const elapsed = Math.max(0, now - startedAt);
  const progress = Math.min(1, elapsed / durationMs);
  const remainingMin = Math.max(0, Math.ceil((durationMs - elapsed) / 60000));
  const arrived = progress >= 1;

  // Curved path: simple bezier from (10%, 80%) to (90%, 20%)
  const x = 10 + progress * 80;
  const y = 80 - progress * 60 + Math.sin(progress * Math.PI) * -8;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* Map area */}
      <div className="relative h-52 w-full bg-[color:var(--muted)]">
        {/* Faux map grid */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M 8 0 L 0 0 0 8" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-border" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#grid)" />
          {/* roads */}
          <path d="M 0 70 Q 30 65 55 50 T 100 25" stroke="currentColor" strokeWidth="6" fill="none" className="text-background opacity-70" strokeLinecap="round" />
          <path d="M 0 70 Q 30 65 55 50 T 100 25" stroke="currentColor" strokeWidth="0.4" strokeDasharray="2 2" fill="none" className="text-primary opacity-60" />
          {/* pickup pin */}
          <circle cx="10" cy="80" r="2.5" className="fill-primary" />
          <circle cx="10" cy="80" r="4.5" className="fill-primary opacity-20" />
          {/* delivery pin */}
          <circle cx="90" cy="20" r="2.5" className="fill-[color:var(--brand-accent)]" />
          <circle cx="90" cy="20" r="4.5" className="fill-[color:var(--brand-accent)] opacity-20" />
        </svg>

        {/* Moving van */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-linear"
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
            <Navigation className="relative h-4 w-4" />
          </div>
        </div>

        {/* labels */}
        <div className="absolute bottom-2 left-2 rounded-md bg-card/90 px-2 py-0.5 text-[10px] font-semibold backdrop-blur">
          <MapPin className="-mt-0.5 mr-0.5 inline h-2.5 w-2.5 text-primary" />
          {pickupLabel}
        </div>
        <div className="absolute right-2 top-2 rounded-md bg-card/90 px-2 py-0.5 text-[10px] font-semibold backdrop-blur">
          <MapPin className="-mt-0.5 mr-0.5 inline h-2.5 w-2.5 text-[color:var(--brand-accent)]" />
          {deliveryLabel}
        </div>
      </div>

      {/* Status strip */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {arrived ? "Arrived" : perspective === "driver" ? "En route" : "Driver on the way"}
          </div>
          <div className="mt-0.5 text-lg font-extrabold">
            {arrived ? "Trip complete" : `${remainingMin} min`}
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
          <Clock className="h-3.5 w-3.5" />
          {Math.round(progress * 100)}%
        </div>
      </div>
      {/* progress bar */}
      <div className="h-1.5 w-full bg-muted">
        <div
          className="h-full bg-primary transition-all duration-1000 ease-linear"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
