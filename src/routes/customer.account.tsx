import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  ChevronRight,
  CreditCard,
  HelpCircle,
  LifeBuoy,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  Shield,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Header } from "@/components/Header";
import { setRole } from "@/lib/store";

export const Route = createFileRoute("/customer/account")({
  head: () => ({ meta: [{ title: "Account — VanRoute" }] }),
  component: Account,
});

function Account() {
  const navigate = useNavigate();

  const sections: { title: string; items: { icon: typeof Bell; label: string; meta?: string }[] }[] = [
    {
      title: "Account",
      items: [
        { icon: Mail, label: "Email", meta: "you@vanroute.uk" },
        { icon: Phone, label: "Phone", meta: "+44 7700 900123" },
        { icon: CreditCard, label: "Payment methods", meta: "Visa •••• 4242" },
      ],
    },
    {
      title: "Preferences",
      items: [
        { icon: Bell, label: "Notifications" },
        { icon: Shield, label: "Privacy & data" },
      ],
    },
    {
      title: "Help & support",
      items: [
        { icon: LifeBuoy, label: "Contact support", meta: "24/7" },
        { icon: MessageCircle, label: "Live chat with us" },
        { icon: BookOpen, label: "FAQs & guides" },
        { icon: ShieldCheck, label: "Safety & trust" },
        { icon: HelpCircle, label: "Report a problem" },
        { icon: Star, label: "Rate VanRoute" },
      ],
    },
  ];

  const switchRole = () => {
    setRole(null);
    navigate({ to: "/" });
  };

  return (
    <>
      <Header title="Account" />

      <section className="px-4 pt-4">
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="bg-gradient-brand flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold text-primary-foreground shadow-brand">
            Y
          </div>
          <div className="flex-1">
            <div className="text-base font-semibold">You</div>
            <div className="text-xs text-muted-foreground">Customer · Member since 2026</div>
          </div>
          <div className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
            Verified
          </div>
        </div>
      </section>

      <section className="px-4 pt-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { v: "0", l: "Active" },
            { v: "—", l: "Completed" },
            { v: "£0", l: "Saved" },
          ].map((s) => (
            <div
              key={s.l}
              className="rounded-2xl border border-border bg-card p-3 text-center"
            >
              <div className="text-lg font-bold text-primary">{s.v}</div>
              <div className="text-[11px] font-medium text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {sections.map((sec) => (
        <section key={sec.title} className="px-4 pt-5">
          <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {sec.title}
          </h3>
          <ul className="overflow-hidden rounded-2xl border border-border bg-card">
            {sec.items.map((it, i) => {
              const Icon = it.icon;
              return (
                <li
                  key={it.label}
                  className={
                    "flex items-center gap-3 px-4 py-3.5 " +
                    (i > 0 ? "border-t border-border" : "")
                  }
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 text-sm font-medium">{it.label}</span>
                  {it.meta && (
                    <span className="text-xs text-muted-foreground">{it.meta}</span>
                  )}
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section className="px-4 pt-5">
        <button
          onClick={switchRole}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
        >
          <LogOut className="h-4 w-4" /> Switch role
        </button>
        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          VanRoute · v1.0 demo
        </p>
      </section>
    </>
  );
}
