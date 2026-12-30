import { getTestResult } from "@/lib/server/test-handlers";

export async function GET(_req: Request, context: { params: Promise<{ resultId: string }> }) {
  return getTestResult(context);
}
