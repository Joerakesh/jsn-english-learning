"use client";

import { useEffect, useState, use } from "react";
import axios from "axios";
import Link from "next/link";
import { Loader2, CheckCircle2, FileSearch, ArrowLeft, Lock } from "lucide-react";

export default function TestResultSummary({ params }: { params: Promise<{ resultId: string }> }) {
    const { resultId } = use(params);
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [paymentError, setPaymentError] = useState(false);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                // Fetch user & result concurrently
                const [authRes, resultRes] = await Promise.all([
                    axios.get("/api/v2/auth/me"),
                    axios.get(`/api/v2/tests/results/${resultId}`)
                ]);

                const currentUser = authRes.data.user;

                setResult(resultRes.data);
            } catch (err) {
                if (axios.isAxiosError(err) && [401, 403].includes(err.response?.status || 0)) setPaymentError(true);
                console.error("Failed to fetch result", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, [resultId]);

    if (loading) return (
        <div className="h-screen w-full flex flex-col items-center justify-center bg-[#faf9f6]">
            <Loader2 className="w-12 h-12 animate-spin text-orange-500 mb-4" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Calculating Score...</p>
        </div>
    );

    // ✅ Error Screen for unauthorized access
    if (paymentError) return (
        <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 px-6 text-center">
            <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mb-6">
                <Lock className="w-10 h-10 text-orange-500" />
            </div>
            <h1 className="text-3xl font-black text-[#202822] tracking-tight mb-4">Test Access Required</h1>
            <p className="text-slate-500 font-medium max-w-md mx-auto mb-8">
                Your account does not have permission to view test results. Please contact the administrator.
            </p>
            <Link href="/portal/courses" className="bg-[#202822] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all shadow-xl shadow-slate-900/10">
                Return to Dashboard
            </Link>
        </div>
    );

    if (!result) return <div className="p-10 text-center font-bold text-slate-500">Result not found.</div>;

    const percentage = result.totalMarks ? Math.round((result.score / result.totalMarks) * 100) : 0;

    return (
        <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#202822] p-4 sm:p-6 text-center relative">

            <div className="bg-white p-5 sm:p-10 rounded-[3rem] shadow-2xl border border-slate-100 max-w-lg w-full relative z-10">
                <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm border border-emerald-100">
                    <CheckCircle2 size={48} />
                </div>

                <h1 className="text-4xl font-black text-[#202822] mb-2 tracking-tight">Exam Complete!</h1>
                <p className="text-slate-500 font-medium mb-6">Your answers have been securely recorded.</p>

                <div className="bg-[#faf9f6] p-4 sm:p-6 rounded-[2rem] mb-6 border border-slate-100 shadow-inner">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Final Score</p>
                    <h2 className="text-5xl sm:text-6xl font-black text-[#202822] mb-2 tracking-tighter">
                        {result.score} <span className="text-2xl text-slate-400">/ {result.totalMarks}</span>
                    </h2>
                    <p className={`font-black uppercase tracking-widest text-xs inline-flex px-4 py-1.5 rounded-xl ${percentage >= 50 ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}`}>
                        {percentage}% Accuracy
                    </p>
                </div>

                <div className="flex flex-col gap-3">
                    <Link
                        href={`/portal/test-review/${resultId}`}
                        className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20"
                    >
                        <FileSearch size={16} /> Review Answers
                    </Link>

                    <Link href="/portal/courses" className="w-full flex items-center justify-center gap-2 py-4 bg-slate-50 text-[#202822] border border-slate-200 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-100 transition-all">
                        <ArrowLeft size={16} /> Return to Tests
                    </Link>
                </div>
            </div>
        </div>
    );
}