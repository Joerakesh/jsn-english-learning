export type Grant = { course: string; status: string };
export type CourseRequest = { course: string; status: string; requestedAt?: string };
export type Student = { id: string; name: string; role: string; email: string; courseAccess: Grant[]; courseAccessRequests: CourseRequest[] };
export type TestSummary = { _id: string; title: string; subject: string; examType: string; courseCode?: string | null; unitNumber?: number | null; durationInMinutes: number; totalQuestions: number };
export type Result = { _id: string; score: number; totalMarks: number; completedAt?: string; createdAt: string; test?: TestSummary | null };
export type Order = { _id: string; amount: number; status: string; createdAt: string; trackingId?: string; material?: { title: string } | null };
export type Dashboard = { testResults: Result[]; orders: Order[] };
export const percent = (result: Result) => result.totalMarks > 0 ? Math.round(result.score / result.totalMarks * 100) : 0;
export const dateLabel = (date: string) => new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
