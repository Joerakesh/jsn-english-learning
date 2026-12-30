import { testDetail } from "@/lib/server/test-handlers";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  return testDetail("legacy", context);
}
