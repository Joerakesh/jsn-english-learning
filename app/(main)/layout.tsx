import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PublicLayout({children}: {children: React.ReactNode}) {
  return <div className="public-site"><a className="skip-link" href="#main-content">Skip to content</a><Navbar/><div id="main-content" className="flex-1 min-w-0">{children}</div><Footer/></div>;
}
