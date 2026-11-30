import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Test from "@/models/test.model";
import TestResult from "@/models/testResult.model";
import User from "@/models/user.model";
import { connectDB } from "@/config/dbConnect";

const COURSE_TYPES: Record<string, string[]> = {
  UG_TRB: ["UG TRB"], PG_TRB: ["PG TRB"], NET_SET: ["NET", "SET"],
};

export async function POST(req: Request) {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    await connectDB();
    const user = await User.findById(decoded.userId).select("role courseAccess");
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const { testId, userId, answers } = await req.json();
    if (!testId || !answers || !mongoose.Types.ObjectId.isValid(testId)) {
      return NextResponse.json({ message: "Valid test ID and answers are required" }, { status: 400 });
    }
    if (userId && userId !== decoded.userId) return NextResponse.json({ message: "User identity mismatch" }, { status: 403 });
    const test = await Test.findById(testId);
    if (!test) return NextResponse.json({ message: "Test not found" }, { status: 404 });

    if (user.role !== "admin") {
      const allowed = (user.courseAccess || []).filter((item: any) => item.status === "active").map((item: any) => item.course);
      const inferred = test.courseCode || Object.keys(COURSE_TYPES).find((code) => COURSE_TYPES[code].includes(test.examType));
      if (!inferred || !allowed.includes(inferred)) return NextResponse.json({ message: "You do not have access to this course" }, { status: 403 });
    }

    let score = 0;
    const gradedAnswers = [];
    const detailedFeedback = [];
    for (const question of test.questions) {
      const qId = question._id.toString();
      const selected = answers[qId] !== undefined ? answers[qId] : null;
      const correct = selected === question.correctAnswer;
      if (correct) score += 1;
      if (selected !== null) gradedAnswers.push({ questionId: question._id, selectedOption: selected, isCorrect: correct });
      detailedFeedback.push({ questionId: qId, selectedOption: selected, correctOption: question.correctAnswer, isCorrect: correct });
    }
    const result = await TestResult.create({
      user: decoded.userId, test: testId, score, totalMarks: test.totalQuestions, answers: gradedAnswers,
    });
    return NextResponse.json({
      message: "Test graded successfully", resultId: result._id,
      score, totalMarks: test.totalQuestions, details: detailedFeedback,
    }, { status: 201 });
  } catch (error) {
    console.error("Test submit error", error);
    return NextResponse.json({ message: "Failed to submit test" }, { status: 500 });
  }
}
