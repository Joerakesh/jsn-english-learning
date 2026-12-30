import jwt from "jsonwebtoken";
export type AuthPayload = { userId: string; role: "user" | "admin" };

export function verifyToken(token: string): AuthPayload | null {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] }) as AuthPayload;
    return typeof payload.userId === "string" && ["user", "admin"].includes(payload.role) ? payload : null;
  } catch {
    return null;
  }
}
