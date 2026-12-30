/** The API namespace, not user-agent heuristics, selects the access policy. */
export type TestApiVersion = "legacy" | "web";
export type CourseGrant = { course: string; status: string };
export type AccessUser = {
  role: string;
  access?: { tests?: boolean };
  courseAccess?: CourseGrant[];
};
export type TestAccessFields = { courseCode?: string | null; examType?: string; isPremium?: boolean; isActive?: boolean };

const EXAM_TYPES: Record<string, string[]> = {
  UG_TRB: ["UG TRB"],
  PG_TRB: ["PG TRB"],
  NET_SET: ["NET", "SET"],
};

export function courseForTest(test: TestAccessFields): string | undefined {
  if (test.courseCode) return test.courseCode;
  return Object.keys(EXAM_TYPES).find((course) => EXAM_TYPES[course].includes(test.examType || ""));
}

function activeCourses(user: AccessUser): string[] {
  return [...new Set((user.courseAccess || [])
    .filter((grant) => grant.status === "active" && grant.course in EXAM_TYPES &&
      !user.courseAccess?.some((other) => other.course === grant.course && other.status === "revoked"))
    .map((grant) => grant.course))];
}

/** Grandfather the old feature grant only where course-specific access has not
 * yet been assigned or revoked. Never infer access from the client or user ID. */
function usesLegacyGrant(user: AccessUser, version: TestApiVersion): boolean {
  return version === "legacy" && (user.courseAccess || []).length === 0;
}

export function canAccessTest(user: AccessUser, test: TestAccessFields, version: TestApiVersion): boolean {
  if (!test.isActive) return false;
  if (user.role === "admin") return true;
  if (usesLegacyGrant(user, version)) return user.access?.tests === true || test.isPremium === false;
  const course = courseForTest(test);
  return !!course && activeCourses(user).includes(course);
}

export function testAccessFilter(user: AccessUser, version: TestApiVersion): Record<string, unknown> {
  const filter: Record<string, unknown> = { isActive: true };
  if (user.role === "admin") return filter;
  if (usesLegacyGrant(user, version)) {
    if (!user.access?.tests) filter.isPremium = false;
    return filter;
  }
  const courses = activeCourses(user);
  const types = courses.flatMap((course) => EXAM_TYPES[course]);
  filter.$or = [
    { courseCode: { $in: courses } },
    { courseCode: null, examType: { $in: types } },
  ];
  return filter;
}
