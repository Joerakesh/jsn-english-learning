import { listTests } from "@/lib/server/test-handlers";

export async function GET() { return listTests("legacy"); }
