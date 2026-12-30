import { submitTest } from "@/lib/server/test-handlers";

export async function POST(req: Request) { return submitTest("legacy", req); }
