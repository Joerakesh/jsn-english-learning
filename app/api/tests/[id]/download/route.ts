import { NextRequest } from "next/server";
import { downloadTestPDF } from "@/lib/server/test-pdf";

export const runtime = "nodejs";
export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return downloadTestPDF("legacy", req, context);
}
