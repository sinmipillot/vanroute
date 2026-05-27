import { createFileRoute, Outlet } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";

export const Route = createFileRoute("/driver")({
  component: () => (
    <MobileShell role="driver">
      <Outlet />
    </MobileShell>
  ),
});
