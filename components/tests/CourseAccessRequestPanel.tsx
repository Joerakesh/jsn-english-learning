"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const COURSES = [
  { code: "UG_TRB", label: "UG TRB English" },
  { code: "PG_TRB", label: "PG TRB English" },
  { code: "NET_SET", label: "NET / SET English" },
];

export default function CourseAccessRequestPanel() {
  const [user, setUser] = useState<any>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const refresh = async () => {
    try { const response = await axios.get("/api/auth/me"); setUser(response.data.user); }
    catch { setUser(null); }
  };
  useEffect(() => { refresh(); }, []);

  const requestAccess = async (course: string) => {
    setBusy(course); setMessage("");
    try {
      await axios.post("/api/course-requests", { course });
      await refresh();
      setMessage("Your request has been sent to the administrator.");
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "Could not submit request.");
    } finally { setBusy(""); }
  };

  if (!user || user.role === "admin") return null;
  const active = (user.courseAccess || []).filter((entry: any) => entry.status === "active").map((entry: any) => entry.course);
  const requests = user.courseAccessRequests || [];
  const available = COURSES.filter((course) => !active.includes(course.code));
  if (!available.length) return null;

  return (
    <section className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 mb-7">
      <h2 className="font-black text-slate-900">Request access to another course</h2>
      <p className="text-sm text-slate-600 mt-1 mb-4">Your request will be reviewed by the administrator.</p>
      <div className="flex flex-wrap gap-2">
        {available.map((course) => {
          const status = requests.find((item: any) => item.course === course.code)?.status;
          return <button key={course.code} disabled={status === "pending" || busy === course.code}
            onClick={() => requestAccess(course.code)}
            className="rounded-xl bg-white border border-blue-100 px-4 py-2.5 text-xs font-bold text-slate-700 disabled:opacity-60">
            {busy === course.code ? "Sending..." : status === "pending" ? course.label + " · Pending" : status === "rejected" ? course.label + " · Request again" : course.label + " · Request"}
          </button>;
        })}
      </div>
      {message && <p className="text-xs text-blue-800 mt-3">{message}</p>}
    </section>
  );
}
