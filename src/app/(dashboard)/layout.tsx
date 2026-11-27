import ProtectedRoute from "@/components/providers/protected-route";

const DASHBOARD_ALLOWED_ROLES = ["admin", "editor"] as const;
export default function DashboardLayout({children,}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute allowedRoles={DASHBOARD_ALLOWED_ROLES}>{children}</ProtectedRoute>;
}
