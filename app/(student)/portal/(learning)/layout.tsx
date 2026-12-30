import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/config/courseAccess";
import PortalShell from "@/components/portal/PortalShell";

export default async function LearningLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?redirect=/portal");
  return <PortalShell user={{ name: String(user.name || "Student"), email: String(user.email || ""), role: String(user.role) }}>{children}</PortalShell>;
}
