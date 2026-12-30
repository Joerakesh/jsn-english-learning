import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/config/courseAccess";

export const metadata = { title: "Student Portal" };
export default async function PortalAuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?redirect=/portal");
  return children;
}
