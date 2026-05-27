import { Link, useLocation } from "@tanstack/react-router";
import { Home, Package, Truck, User } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  role: "customer" | "driver";
}

export function MobileShell({ children, role }: Props) {
  const { pathname } = useLocation();
  const hideBottomNav =
    role === "customer" &&
    ["/customer/new", "/customer/preview", "/customer/matching", "/customer/confirm"].some(
      (path) => pathname.startsWith(path),
    );

  const tabs =
    role === "customer"
      ? [
          { to: "/customer", label: "Home", icon: Home, match: (p: string) => p === "/customer" },
          {
            to: "/customer/jobs",
            label: "My Jobs",
            icon: Package,
            match: (p: string) => p.startsWith("/customer/jobs") || p.startsWith("/customer/job"),
          },
          {
            to: "/customer/account",
            label: "Account",
            icon: User,
            match: (p: string) => p.startsWith("/customer/account"),
          },
        ]
      : [
          { to: "/driver", label: "Routes", icon: Home, match: (p: string) => p === "/driver" || p.startsWith("/driver/route") },
          { to: "/driver/jobs", label: "My Trips", icon: Truck, match: (p: string) => p.startsWith("/driver/jobs") },
          { to: "/customer/account", label: "Account", icon: User, match: (p: string) => p.startsWith("/customer/account") },
        ];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-background">
      <main className={cn("flex-1", hideBottomNav ? "pb-0" : "pb-24")}>{children}</main>

      {!hideBottomNav && (
        <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border bg-card/95 backdrop-blur-xl">
          <ul className="flex items-stretch justify-around px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
            {tabs.map((t) => {
              const active = t.match(pathname);
              const Icon = t.icon;
              return (
                <li key={t.to} className="flex-1">
                  <Link
                    to={t.to}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors",
                      active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-8 w-12 items-center justify-center rounded-full transition",
                        active && "bg-primary/10",
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
                    </span>
                    {t.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
