import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Calendar as CalIcon,
  Camera,
  Clock,
  MapPin,
  Package,
  ShieldCheck,
  Sofa,
  Sun,
  Sunrise,
  X,
} from "lucide-react";
import { Header } from "@/components/Header";
import { saveDraft, type TimeSlot } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/customer/new")({
  head: () => ({ meta: [{ title: "Post a job — VanRoute" }] }),
  component: NewJob,
});

const SIZES = [
  {
    value: "small",
    label: "Small",
    hint: "1–2 items",
    desc: "A few boxes, a chair",
    vol: "~5 m³",
    icon: Package,
  },
  {
    value: "medium",
    label: "Medium",
    hint: "Sofa + boxes",
    desc: "Fridge, sofa, washer",
    vol: "~10 m³",
    icon: Sofa,
  },
  {
    value: "large",
    label: "Large",
    hint: "Multiple items",
    desc: "Multi-room load",
    vol: "~20 m³",
    icon: Boxes,
  },
] as const;

const TIMES: { value: TimeSlot; label: string; hint: string; icon: typeof Sun }[] = [
  { value: "morning", label: "Morning", hint: "8am – 12pm", icon: Sunrise },
  { value: "afternoon", label: "Afternoon", hint: "12pm – 6pm", icon: Sun },
  { value: "anytime", label: "Anytime", hint: "Flexible", icon: Clock },
];

const STEP_LABELS = ["Route", "Items", "Preview"] as const;

const FORM_KEY = "vanroute:newjob:form";
const STEP_KEY = "vanroute:newjob:step";

type FormState = {
  pickupPostcode: string;
  deliveryPostcode: string;
  items: string;
  size: "small" | "medium" | "large";
  date: string;
  time: TimeSlot;
  notes: string;
  photos: string[];
};

const defaultForm = (): FormState => ({
  pickupPostcode: "",
  deliveryPostcode: "",
  items: "",
  size: "medium",
  date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  time: "anytime",
  notes: "",
  photos: [],
});

function loadForm(): FormState {
  if (typeof window === "undefined") return defaultForm();
  try {
    const raw = sessionStorage.getItem(FORM_KEY);
    if (!raw) return defaultForm();
    return { ...defaultForm(), ...(JSON.parse(raw) as Partial<FormState>) };
  } catch {
    return defaultForm();
  }
}

function loadStep(): number {
  if (typeof window === "undefined") return 0;
  const raw = sessionStorage.getItem(STEP_KEY);
  const n = raw ? parseInt(raw, 10) : 0;
  return Number.isFinite(n) && n >= 0 && n <= 1 ? n : 0;
}

function NewJob() {
  const navigate = useNavigate();
  // Start with defaults so SSR + first client render match (avoids hydration
  // wipe that previously cleared user input). Hydrate persisted draft once
  // mounted on the client.
  const [step, setStep] = useState<number>(0);
  const [form, setForm] = useState<FormState>(() => defaultForm());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setForm(loadForm());
    setStep(loadStep());
    setHydrated(true);
  }, []);

  // Persist form & step so an HMR reload / accidental refresh doesn't wipe input.
  // Skip the very first render so we don't overwrite saved state with defaults.
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(FORM_KEY, JSON.stringify(form));
    } catch {
      // quota exceeded (e.g. very large photo data URLs) — ignore
    }
  }, [form, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(STEP_KEY, String(step));
  }, [step, hydrated]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handlePhotos = (files: FileList | null) => {
    if (!files) return;
    const remaining = 3 - form.photos.length;
    Array.from(files)
      .slice(0, remaining)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          const src = reader.result as string;
          // Downscale to keep data URLs small (avoid sessionStorage quota / heavy re-renders)
          const img = new Image();
          img.onload = () => {
            const maxDim = 1024;
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const w = Math.round(img.width * scale);
            const h = Math.round(img.height * scale);
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              setForm((f) => ({ ...f, photos: [...f.photos, src] }));
              return;
            }
            ctx.drawImage(img, 0, 0, w, h);
            const compressed = canvas.toDataURL("image/jpeg", 0.78);
            setForm((f) => ({ ...f, photos: [...f.photos, compressed] }));
          };
          img.onerror = () =>
            setForm((f) => ({ ...f, photos: [...f.photos, src] }));
          img.src = src;
        };
        reader.readAsDataURL(file);
      });
  };

  // Loose UK postcode validation — must contain letters + digits, 2-8 chars
  const postcodeRe = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d?[A-Z]{0,2}$/i;
  const today = new Date().toISOString().slice(0, 10);

  const errors = {
    pickup:
      form.pickupPostcode.trim().length === 0
        ? "Pickup postcode is required"
        : !postcodeRe.test(form.pickupPostcode.trim())
          ? "Enter a valid UK postcode"
          : "",
    delivery:
      form.deliveryPostcode.trim().length === 0
        ? "Delivery postcode is required"
        : !postcodeRe.test(form.deliveryPostcode.trim())
          ? "Enter a valid UK postcode"
          : form.deliveryPostcode.trim().toUpperCase() ===
              form.pickupPostcode.trim().toUpperCase()
            ? "Delivery must differ from pickup"
            : "",
    date: !form.date
      ? "Pick a moving date"
      : form.date < today
        ? "Date can't be in the past"
        : "",
    items: form.items.trim().length < 3 ? "Describe what you're moving" : "",
  };

  const step1Valid = !errors.pickup && !errors.delivery && !errors.date;
  const step2Valid = !errors.items;
  const [showErrors, setShowErrors] = useState(false);

  const goNext = () => {
    if (step === 0) {
      if (step1Valid) {
        setShowErrors(false);
        setStep(1);
      } else setShowErrors(true);
    } else if (step === 1) {
      if (step2Valid) {
        setShowErrors(false);
        submitDraft();
      } else setShowErrors(true);
    }
  };

  const submitDraft = () => {
    saveDraft({
      pickupPostcode: form.pickupPostcode.trim().toUpperCase(),
      deliveryPostcode: form.deliveryPostcode.trim().toUpperCase(),
      items: form.items.trim(),
      size: form.size,
      date: form.date,
      time: form.time,
      notes: form.notes.trim() || undefined,
      photos: form.photos,
    });
    // Clear the in-progress working form so the next visit starts fresh
    sessionStorage.removeItem(FORM_KEY);
    sessionStorage.removeItem(STEP_KEY);
    navigate({ to: "/customer/preview" });
  };

  return (
    <>
      <Header
        title="Post a job"
        back={step === 0 ? "/customer" : undefined}
        onBack={step > 0 ? () => setStep((s) => s - 1) : undefined}
      />

      {/* Progress strip */}
      <div className="px-4 pt-3">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-full transition",
                i <= step ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
          {STEP_LABELS.map((l, i) => (
            <span key={l} className={i === step ? "text-primary" : ""}>
              Step {i + 1} · {l}
            </span>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          goNext();
        }}
        className="flex flex-col gap-5 px-4 py-5"
      >
        {step === 0 && (
          <div className="flex flex-col gap-5 animate-fade-up">
            <Header2
              title="Where & when?"
              subtitle="Tell us your route and preferred date."
            />

            {/* Route */}
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center pt-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                  <div className="my-1 h-14 w-px bg-border" />
                  <div className="h-2.5 w-2.5 rounded-full border-2 border-[color:var(--brand-accent)]" />
                </div>
                <div className="flex-1 space-y-3">
                  <Field label="Pickup postcode" icon={<MapPin className="h-3.5 w-3.5" />} error={showErrors ? errors.pickup : ""}>
                    <input
                      required
                      value={form.pickupPostcode}
                      onChange={(e) => set("pickupPostcode", e.target.value.toUpperCase())}
                      placeholder="e.g. M1 2AB"
                      autoCapitalize="characters"
                      className={cn("vr-input", showErrors && errors.pickup && "vr-input-error")}
                    />
                  </Field>
                  <Field
                    label="Delivery postcode"
                    icon={<MapPin className="h-3.5 w-3.5 text-[color:var(--brand-accent)]" />}
                    error={showErrors ? errors.delivery : ""}
                  >
                    <input
                      required
                      value={form.deliveryPostcode}
                      onChange={(e) => set("deliveryPostcode", e.target.value.toUpperCase())}
                      placeholder="e.g. B1 1AA"
                      autoCapitalize="characters"
                      className={cn("vr-input", showErrors && errors.delivery && "vr-input-error")}
                    />
                  </Field>
                </div>
              </div>
            </div>

            {/* Date */}
            <Field label="Moving date" icon={<CalIcon className="h-3.5 w-3.5" />} error={showErrors ? errors.date : ""}>
              <input
                required
                type="date"
                value={form.date}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => set("date", e.target.value)}
                className={cn("vr-input", showErrors && errors.date && "vr-input-error")}
              />
            </Field>


            {/* Time */}
            <div>
              <div className="mb-2 text-sm font-medium">Preferred time</div>
              <div className="grid grid-cols-3 gap-2">
                {TIMES.map((t) => {
                  const Icon = t.icon;
                  const active = form.time === t.value;
                  return (
                    <button
                      type="button"
                      key={t.value}
                      onClick={() => set("time", t.value)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-2xl border p-3 text-center transition",
                        active
                          ? "border-[color:var(--brand-accent)] bg-[color:var(--brand-accent)]/10 text-[color:var(--brand-accent)] shadow-soft"
                          : "border-border bg-card text-foreground hover:border-[color:var(--brand-accent)]/40",
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-sm font-semibold">{t.label}</span>
                      <span className="text-[11px] text-muted-foreground">{t.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-5 animate-fade-up">
            <Header2
              title="What are you moving?"
              subtitle="The more detail, the better the match."
            />

            <Field label="Items" error={showErrors ? errors.items : ""}>
              <textarea
                required
                value={form.items}
                onChange={(e) => set("items", e.target.value)}
                placeholder={'e.g. "Double fridge freezer" or "3-seater sofa + 8 boxes"'}
                rows={3}
                className={cn("vr-input resize-none", showErrors && errors.items && "vr-input-error")}
              />
            </Field>


            <div>
              <div className="mb-2 text-sm font-medium">Size</div>
              <div className="flex flex-col gap-2">
                {SIZES.map((s) => {
                  const Icon = s.icon;
                  const active = form.size === s.value;
                  return (
                    <button
                      type="button"
                      key={s.value}
                      onClick={() => set("size", s.value)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-3 text-left transition",
                        active
                          ? "border-primary bg-primary/8 text-primary shadow-brand"
                          : "border-border bg-card text-foreground hover:border-primary/40",
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                          active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-foreground">{s.label}</span>
                          <span className="text-[11px] text-muted-foreground">({s.hint})</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground">{s.desc}</div>
                      </div>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        {s.vol}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-medium">
                <span>
                  Photos{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    (optional · up to 3)
                  </span>
                </span>
                <span className="text-[11px] text-muted-foreground">{form.photos.length}/3</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.photos.map((p, i) => (
                  <div
                    key={i}
                    className="relative h-20 w-20 overflow-hidden rounded-xl border border-border"
                  >
                    <img src={p} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        set(
                          "photos",
                          form.photos.filter((_, idx) => idx !== i),
                        )
                      }
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                      aria-label="Remove"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {form.photos.length < 3 && (
                  <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-muted-foreground transition hover:border-primary hover:text-primary">
                    <Camera className="h-5 w-5" />
                    <span className="text-[10px] font-semibold">Add photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handlePhotos(e.target.files)}
                    />
                  </label>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Helps drivers prepare the right kit (straps, blankets, trolley).
              </p>
            </div>

            <Field label="Notes (optional)">
              <textarea
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Access info, floor, fragile items…"
                rows={2}
                className="vr-input resize-none"
              />
            </Field>
          </div>
        )}

        {/* Nav buttons */}
        <div className="mt-1 flex items-center gap-2">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          )}
          <button
            type="submit"
            disabled={step === 0 ? !step1Valid : !step2Valid}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[color:var(--brand-accent)] px-4 text-base font-semibold text-[color:var(--brand-accent-foreground)] shadow-soft transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {step === 0 ? "Continue" : "Preview price"} <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5" /> Fixed pricing · No charge until matched
        </p>
      </form>

      <style>{`
        .vr-input {
          width: 100%;
          border-radius: 0.875rem;
          border: 1px solid var(--color-border);
          background: var(--color-card);
          padding: 0.75rem 0.875rem;
          font-size: 0.95rem;
          color: var(--color-foreground);
          outline: none;
          transition: border-color .15s, box-shadow .15s;
        }
        .vr-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-primary) 18%, transparent);
        }
        .vr-input-error {
          border-color: var(--color-destructive);
          background: color-mix(in oklab, var(--color-destructive) 5%, var(--color-card));
        }
        .vr-input-error:focus {
          box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-destructive) 18%, transparent);
        }
      `}</style>
    </>
  );
}

function Header2({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="text-lg font-bold leading-tight text-foreground">{title}</h2>
      {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function Field({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
        {icon}
        {label}
      </span>
      {children}
      {error && (
        <span className="text-[11px] font-medium text-destructive">{error}</span>
      )}
    </label>
  );
}


