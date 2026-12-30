import AdminSidebar from "@/components/AdminSidebar";
export default function AdminLayout({children}:{children:React.ReactNode}){
  return <div className="workspace workspace-shell admin-workspace"><AdminSidebar/><div className="workspace-content">{children}</div></div>;
}
