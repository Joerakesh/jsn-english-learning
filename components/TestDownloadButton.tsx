"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Loader2, Download, FileText, CheckSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface TestDownloadButtonProps {
    testId: string;
    title: string;
    examType: string;
    subject: string;
    user: any;
}

export default function TestDownloadButton({ testId, title, examType, subject, user }: TestDownloadButtonProps) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    const downloadTestPDF = async (e: React.MouseEvent, withAnswers: boolean) => {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);

        if (!user) {
            router.push("/login?redirect=/online-tests");
            return;
        }

        try {
            setIsDownloading(true);

            // The student-facing endpoint validates the signed-in user's course access.
            // It returns the finished PDF, preserving the server-side PDF layout.
            const response = await axios.get(
                `/api/tests/${encodeURIComponent(testId)}/download`,
                {
                    params: { withAnswers },
                    responseType: "blob",
                },
            );

            const pdfBlob = new Blob([response.data], { type: "application/pdf" });
            const objectUrl = URL.createObjectURL(pdfBlob);
            const anchor = document.createElement("a");
            const disposition = response.headers["content-disposition"] as string | undefined;
            const filenameMatch = disposition?.match(/filename="([^"]+)"/i);
            const fallbackName = `${title.replace(/[^a-z0-9_-]+/gi, "_")}_${withAnswers ? "Answer_Key" : "Question_Paper"}.pdf`;

            anchor.href = objectUrl;
            anchor.download = filenameMatch?.[1] || fallbackName;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(objectUrl);
        } catch (error) {
            console.error("PDF Download Error:", error);
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                router.push("/login?redirect=/online-tests");
            } else if (axios.isAxiosError(error) && error.response?.status === 403) {
                alert("You do not have active access to this test's course. Please contact the administrator.");
            } else {
                alert("Failed to download the PDF. Please try again.");
            }
        } finally {
            setIsDownloading(false);
        }
    };

    const handleToggle = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            router.push("/login?redirect=/online-tests");
            return;
        }

        setIsOpen(!isOpen);
    };

    return (
        <div className="absolute top-6 right-6 z-20">
            <button
                onClick={handleToggle}
                disabled={isDownloading}
                className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-emerald-500 hover:text-white rounded-xl transition-all shadow-sm disabled:opacity-60"
                title="Download Options"
            >
                {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div
                            className="fixed inset-0 z-20"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(false); }}
                        />

                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-12 right-0 w-56 bg-white border border-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.1)] rounded-2xl p-2 z-30 flex flex-col gap-1"
                        >
                            <button
                                onClick={(e) => downloadTestPDF(e, false)}
                                disabled={isDownloading}
                                className="flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 rounded-xl transition-colors group/btn disabled:opacity-60"
                            >
                                <FileText className="w-4 h-4 text-slate-400 group-hover/btn:text-slate-600" />
                                <div>
                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-700">Question Paper</div>
                                    <div className="text-[9px] font-medium text-slate-400">Without answers</div>
                                </div>
                            </button>

                            <button
                                onClick={(e) => downloadTestPDF(e, true)}
                                disabled={isDownloading}
                                className="flex items-center gap-3 px-4 py-3 text-left hover:bg-emerald-50 rounded-xl transition-colors group/btn disabled:opacity-60"
                            >
                                <CheckSquare className="w-4 h-4 text-emerald-400 group-hover/btn:text-emerald-600" />
                                <div>
                                    <div className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Answer Key</div>
                                    <div className="text-[9px] font-medium text-emerald-500/80">With correct answers</div>
                                </div>
                            </button>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
