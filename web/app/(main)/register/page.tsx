"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Lock,
  Loader2,
  UserPlus,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

const COURSE_OPTIONS = [
  { code: "UG_TRB", label: "UG TRB English" },
  { code: "PG_TRB", label: "PG TRB English" },
  { code: "NET_SET", label: "UGC-NET / TNSET English" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [selectedCourses, setSelectedCourses] = useState<string[]>(["UG_TRB"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleCourse = (code: string) => {
    setSelectedCourses((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (selectedCourses.length === 0) {
      setError("Please select at least one course you are enrolling for.");
      return;
    }

    try {
      setLoading(true);
      await axios.post("/api/auth/register", {
        name,
        email,
        phone,
        password,
        requestedCourses: selectedCourses,
      });

      router.push("/login?registered=true");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 py-14">
      <div className="mb-7 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-[#0F213B] text-amber-400 rounded-xl shadow-xs mb-3">
          <UserPlus className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-[#0F213B]">
          Student Registration
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Create your account and select your course for admin approval
        </p>
      </div>

      <div className="bg-white w-full max-w-md rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <form onSubmit={handleRegister} className="p-7 md:p-8 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#FAF9F6] border text-slate-900 border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:border-[#0F213B] focus:bg-white outline-none transition-colors"
                placeholder="Enter your full name"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#FAF9F6] border text-slate-900 border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:border-[#0F213B] focus:bg-white outline-none transition-colors"
                placeholder="example@email.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone / WhatsApp Number (Optional)
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#FAF9F6] border text-slate-900 border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:border-[#0F213B] focus:bg-white outline-none transition-colors"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Create Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#FAF9F6] border text-slate-900 border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:border-[#0F213B] focus:bg-white outline-none transition-colors"
                placeholder="Minimum 6 characters"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Course(s) Registering For
            </label>
            <div className="space-y-2">
              {COURSE_OPTIONS.map((course) => {
                const checked = selectedCourses.includes(course.code);
                return (
                  <label
                    key={course.code}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? "border-[#0F213B] bg-[#0F213B]/5 text-[#0F213B]"
                        : "border-slate-200 bg-[#FAF9F6] text-slate-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCourse(course.code)}
                      className="accent-[#0F213B] w-4 h-4"
                    />
                    <span className="text-sm font-medium">{course.label}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Course access is activated after admin verification.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F213B] hover:bg-[#172E4E] text-white py-3 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Submit Registration"
            )}
          </button>
        </form>

        <div className="bg-[#FAF9F6] p-5 text-center border-t border-slate-200">
          <p className="text-xs text-slate-600">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[#0F213B] font-semibold hover:text-amber-700"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Admin Verified
        </span>
        <span>·</span>
        <span className="flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" /> JSN Portal
        </span>
      </div>
    </main>
  );
}
