import AdminSidebar from "@/components/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#FAF9F6] text-slate-900">
      <AdminSidebar />
      <main className="flex-1 pt-14 lg:pt-0 overflow-y-auto">{children}</main>
    </div>
  );
}
