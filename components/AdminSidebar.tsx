"use client";
import { LayoutDashboard, Users, MonitorPlay, BookOpen, Package, Megaphone, Image } from "lucide-react";
import WorkspaceNav from "@/components/editorial/WorkspaceNav";
const items = [
  {name:"Dashboard",href:"/admin/dashboard",icon:LayoutDashboard},
  {name:"Manage tests",href:"/admin/tests",icon:MonitorPlay},
  {name:"Manage students",href:"/admin/users",icon:Users},
  {name:"Course access",href:"/admin/course-access",icon:BookOpen},
  {name:"Study materials",href:"/admin/materials",icon:BookOpen},
  {name:"Physical orders",href:"/admin/orders",icon:Package},
  {name:"Announcements",href:"/admin/announcements",icon:Megaphone},
  {name:"Testimonials",href:"/admin/testimonials",icon:Users},
  {name:"Gallery",href:"/admin/gallery",icon:Image},
];
export default function AdminSidebar(){return <WorkspaceNav title="Admin portal" home="/admin/dashboard" items={items} extra={[{name:"Public website",href:"/"},{name:"Student portal",href:"/portal"}]}/>;}
