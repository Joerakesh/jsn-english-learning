import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import Test from "@/models/test.model";
import TestResult from "@/models/testResult.model";
import { getAuthenticatedUser } from "@/config/courseAccess";

export async function POST(req: Request) {
  try {
    const current = await getAuthenticatedUser();
    if (!current) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    await connectDB();

    const { testId, answers } = await req.json();
    if (!testId || !answers || typeof answers !== "object") {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const test = await Test.findById(testId);
    if (!test || !test.isActive) return NextResponse.json({ message: "Test not found" }, { status: 404 });

    if (current.role !== "admin") {
      const course = test.courseCode || (
        test.examType === "UG TRB" ? "UG_TRB" :
        test.examType === "PG TRB" ? "PG_TRB" :
        ["NET", "SET"].includes(test.examType) ? "NET_SET" : null
      );
      const allowed = course && (current.courseAccess || []).some(
        (entry: any) => entry.course === course && entry.status === "active",
      );
      if (!allowed) return NextResponse.json({ message: "You do not have access to this course" }, { status: 403 });
    }

    let score = 0;
    const gradedAnswers = [];
    const detailedFeedback = [];
    for (const question of test.questions) {
      const qIdStr = question._id.toString();
      const rawAnswer = answers[qIdStr];
      const studentAnswerIndex = Number.isInteger(rawAnswer) ? rawAnswer : null;
      const isCorrect = studentAnswerIndex !== null && studentAnswerIndex === question.correctAnswer;
      if (isCorrect) score += 1;
      if (studentAnswerIndex !== null) gradedAnswers.push({
        questionId: question._id, selectedOption: studentAnswerIndex, isCorrect,
      });
      detailedFeedback.push({
        questionId: qIdStr, selectedOption: studentAnswerIndex,
        correctOption: question.correctAnswer, isCorrect,
      });
    }

    const newResult = await TestResult.create({
      user: current._id,
      test: testId,
      score,
      totalMarks: test.totalQuestions,
      answers: gradedAnswers,
    });

    return NextResponse.json({
      message: "Test graded successfully", resultId: newResult._id,
      score, totalMarks: test.totalQuestions, details: detailedFeedback,
    }, { status: 201 });
  } catch (error) {
    console.error("Test Submit Error:", error);
    return NextResponse.json({ message: "Failed to submit test" }, { status: 500 });
  }
}
