import { NextRequest, NextResponse } from "next/server";
import { verifyEdgeToken } from "@/config/edge-auth";

export async function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const path = pathname.replace(/^\/api\/v2(?=\/|$)/, "/api");
  const read = req.method === "GET" || req.method === "HEAD";
  const token = req.cookies.get("auth_token")?.value;
  const adminApi =
    (path.startsWith("/api/admin/") && !(path === "/api/admin/gallery" && read)) ||
    (path.startsWith("/api/materials") && !read) ||
    (["/api/announcements", "/api/testimonials", "/api/schedule"].some(
      (prefix) => path === prefix || path.startsWith(prefix + "/")) && !read) ||
    (path === "/api/announcements" && read && req.nextUrl.searchParams.get("active") !== "true");

  if (pathname.startsWith("/portal") || pathname.startsWith("/admin") || adminApi) {
    const auth = token ? await verifyEdgeToken(token) : null;
    if (adminApi && (!auth || auth.role !== "admin")) {
      return NextResponse.json({ message: "Administrator access required" }, { status: auth ? 403 : 401 });
    }
    if ((pathname.startsWith("/portal") && !auth) ||
        (pathname.startsWith("/admin") && (!auth || auth.role !== "admin"))) {
      const url = new URL("/login", req.url);
      url.searchParams.set("redirect", pathname + req.nextUrl.search);
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/portal/:path*", "/api/:path*"],
};
