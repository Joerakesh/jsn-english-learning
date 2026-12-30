import { jwtVerify } from "jose";

export async function verifyEdgeToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string" || !["admin", "user"].includes(String(payload.role))) return null;
    return payload as { userId: string; role: "admin" | "user" };
  } catch {
    return null;
  }
}
