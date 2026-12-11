"use client";

import { useState, Suspense } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  Loader2,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const justRegistered = searchParams.get("registered") === "true";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("/api/auth/login", {
        email,
        password,
      });

      if (redirectTo) {
        router.push(redirectTo);
      } else if (res.data.role === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/user/dashboard");
      }
      router.refresh();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Invalid credentials. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="p-7 md:p-8 space-y-5">
      <div className="text-center mb-2">
        <h2 className="text-xl font-serif font-bold text-[#0F213B]">
          Sign In to Portal
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Access your enrolled courses, tests, and materials
        </p>
      </div>

      {justRegistered && (
        <div className="bg-emerald-50 text-emerald-800 p-3.5 rounded-lg text-xs font-medium flex items-start gap-2 border border-emerald-200">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Registration submitted! You can sign in now to view your approval
            status.
          </span>
        </div>
      )}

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
            placeholder="name@example.com"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#FAF9F6] border text-slate-900 border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:border-[#0F213B] focus:bg-white outline-none transition-colors"
            placeholder="••••••••"
          />
        </div>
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
          <>
            Sign In <ChevronRight className="w-4 h-4" />
          </>
        )}
      </button>

      <div className="text-center pt-1">
        <Link
          href="/register"
          className="text-xs text-slate-600 hover:text-[#0F213B] transition-colors"
        >
          New student?{" "}
          <span className="font-semibold text-amber-700">Create Account</span>
        </Link>
      </div>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 py-14">
      <div className="mb-7 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-[#0F213B] text-amber-400 rounded-xl shadow-xs mb-3">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-[#0F213B]">
          JSN English Learning
        </h1>
        <p className="text-slate-600 text-xs font-medium mt-1">
          Student &amp; Administrator Portal
        </p>
      </div>

      <div className="bg-white w-full max-w-md rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <Suspense
          fallback={
            <div className="p-10 text-center text-slate-500 text-xs flex flex-col items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-amber-700" />
              Loading portal...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>

      <Link
        href="/"
        className="mt-6 text-xs font-medium text-slate-500 hover:text-[#0F213B] transition-colors flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Homepage
      </Link>
    </main>
  );
}
