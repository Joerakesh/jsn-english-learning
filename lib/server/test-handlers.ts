import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Test from "@/models/test.model";
import TestResult from "@/models/testResult.model";
import { getAuthenticatedUser } from "@/config/courseAccess";
import { canAccessTest, testAccessFilter, type TestApiVersion } from "./test-access";

type IdParams = { params: Promise<{ id: string }> };
type ResultParams = { params: Promise<{ resultId: string }> };
const error = (message: string, status: number) => NextResponse.json({ message }, { status });
const validId = (value: unknown): value is string =>
  typeof value === "string" && mongoose.Types.ObjectId.isValid(value);

export async function listTests(version: TestApiVersion) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return error("Authentication required", 401);
    const tests = await Test.find(testAccessFilter(user, version)).select("-questions").sort({ createdAt: -1 });
    return NextResponse.json(tests, { status: 200 });
  } catch (err) {
    console.error("Fetch tests:", err);
    return error("Failed to fetch tests", 500);
  }
}

export async function testDetail(version: TestApiVersion, { params }: IdParams) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return error("Authentication required", 401);
    const { id } = await params;
    if (!validId(id)) return error("Invalid Test ID", 400);
    const test = await Test.findById(id).select("-questions.correctAnswer -questions.explanation");
    if (!test || !test.isActive) return error("Test not found", 404);
    if (!canAccessTest(user, test, version)) return error("You do not have access to this test", 403);
    return NextResponse.json(test, { status: 200 });
  } catch (err) {
    console.error("Fetch test:", err);
    return error("Failed to fetch test details", 500);
  }
}

export async function submitTest(version: TestApiVersion, req: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return error("Authentication required", 401);
    const payload = await req.json().catch(() => null);
    if (!payload || !validId(payload.testId) || !payload.answers || typeof payload.answers !== "object" || Array.isArray(payload.answers)) {
      return error("Invalid test ID or answers", 400);
    }
    const { testId, userId, answers } = payload;
    // Older Flutter releases send userId. Accept the field, but never trust it.
    if (userId != null && String(userId) !== String(user._id)) return error("User identity does not match session", 403);
    const test = await Test.findById(testId);
    if (!test || !test.isActive) return error("Test not found", 404);
    if (!canAccessTest(user, test, version)) return error("You do not have access to this test", 403);

    let score = 0;
    const gradedAnswers = [];
    const details = [];
    for (const question of test.questions) {
      const questionId = question._id.toString();
      const raw = Object.prototype.hasOwnProperty.call(answers, questionId) ? answers[questionId] : null;
      const selectedOption = raw == null ? null : raw;
      if (selectedOption !== null && (!Number.isInteger(selectedOption) || selectedOption < 0 || selectedOption >= question.options.length)) {
        return error("Invalid answer option", 400);
      }
      const isCorrect = selectedOption !== null && selectedOption === question.correctAnswer;
      if (isCorrect) score++;
      if (selectedOption !== null) gradedAnswers.push({ questionId: question._id, selectedOption, isCorrect });
      details.push({ questionId, selectedOption, correctOption: question.correctAnswer, isCorrect });
    }
    const totalMarks = test.questions.length;
    const result = await TestResult.create({ user: user._id, test: testId, score, totalMarks, answers: gradedAnswers });
    return NextResponse.json({ message: "Test graded successfully", resultId: result._id, score, totalMarks, details }, { status: 201 });
  } catch (err) {
    console.error("Test submit:", err);
    return error("Failed to submit test", 500);
  }
}

export async function getTestResult({ params }: ResultParams) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return error("Authentication required", 401);
    const { resultId } = await params;
    if (!validId(resultId)) return error("Invalid Result ID", 400);
    const result = await TestResult.findOne({ _id: resultId, ...(user.role !== "admin" ? { user: user._id } : {}) })
      .populate({ path: "test", model: Test });
    if (!result) return error("Result not found", 404);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("Test result:", err);
    return error("Failed to fetch test result", 500);
  }
}
