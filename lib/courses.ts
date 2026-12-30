export const COURSES = [
  { code: "UG_TRB", label: "UG TRB English", examTypes: ["UG TRB"], description: "Prepare for the undergraduate-level Teachers Recruitment Board English examination with unit-wise practice and mock tests.", accent: "blue" },
  { code: "PG_TRB", label: "PG TRB English", examTypes: ["PG TRB"], description: "Prepare for the postgraduate-level Teachers Recruitment Board English examination with topic-focused questions and mock tests.", accent: "violet" },
  { code: "NET_SET", label: "NET / SET English", examTypes: ["NET", "SET"], description: "Prepare for English eligibility examinations with course-specific practice, mock tests and detailed answer review.", accent: "emerald" },
] as const;
export type CourseCode = typeof COURSES[number]["code"];

export function getCourseCode(test: { courseCode?: string | null; examType?: string }) {
  return test.courseCode || COURSES.find(c => (c.examTypes as readonly string[]).includes(test.examType || ""))?.code;
}
