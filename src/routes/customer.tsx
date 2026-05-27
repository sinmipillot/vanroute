import { createFileRoute, Outlet } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";

export const Route = createFileRoute("/customer")({
  component: () => (
    <MobileShell role="customer">
      <Outlet />
    </MobileShell>
  ),
});
