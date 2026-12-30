"use client";
import { BookOpen, LayoutDashboard, LibraryBig, History } from "lucide-react";
import WorkspaceNav from "@/components/editorial/WorkspaceNav";
const items=[
 {name:"Overview",href:"/portal",icon:LayoutDashboard},
 {name:"My courses & tests",href:"/portal/courses",icon:BookOpen},
 {name:"Study materials",href:"/portal/materials",icon:LibraryBig},
 {name:"Results & orders",href:"/portal/history",icon:History}
];
export default function PortalShell({user,children}:{user:{name:string;email:string;role:string};children:React.ReactNode}){
 const extra=[{name:"Public website",href:"/"}];if(user.role==="admin")extra.push({name:"Admin dashboard",href:"/admin/dashboard"});
 return <div className="workspace workspace-shell portal-workspace"><WorkspaceNav title="Student portal" home="/portal" items={items} extra={extra} user={user}/><div className="workspace-content"><header className="workspace-top"><span>Student portal</span><span className="truncate">{user.name}</span></header>{children}</div></div>;
}
