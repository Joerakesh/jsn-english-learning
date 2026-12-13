import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { jsPDF } from "jspdf";
import Test from "@/models/test.model";
import { connectDB } from "@/config/dbConnect";
import { getAuthenticatedUser } from "@/config/courseAccess";

export const runtime = "nodejs";

function getTestCourse(test: { courseCode?: string | null; examType: string }) {
  if (test.courseCode) return test.courseCode;
  if (test.examType === "UG TRB") return "UG_TRB";
  if (test.examType === "PG TRB") return "PG_TRB";
  if (test.examType === "NET" || test.examType === "SET") return "NET_SET";
  return null;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const currentUser = await getAuthenticatedUser();

    if (!currentUser) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 },
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid test ID" }, { status: 400 });
    }

    await connectDB();

    const test = await Test.findById(id);
    if (!test || !test.isActive) {
      return NextResponse.json({ message: "Test not found" }, { status: 404 });
    }

    // Admins retain access. Students must have an active grant for this test's course.
    if (currentUser.role !== "admin") {
      const requiredCourse = getTestCourse(test);
      const hasCourseAccess = requiredCourse && (currentUser.courseAccess || []).some(
        (entry: { course: string; status: string }) =>
          entry.course === requiredCourse && entry.status === "active",
      );

      if (!hasCourseAccess) {
        return NextResponse.json(
          { message: "You do not have access to this test's course" },
          { status: 403 },
        );
      }
    }

    if (!test.questions || test.questions.length === 0) {
      return NextResponse.json({ message: "No questions found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const withAnswers = searchParams.get("withAnswers") === "true";

    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 40;

    const drawPageBackground = (isFirstPage: boolean) => {
      doc.setDrawColor(15, 23, 42);
      doc.setLineWidth(0.5);
      doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

      // Existing JSN watermark.
      doc.saveGraphicsState();
      (doc as any).setGState(new (doc as any).GState({ opacity: 0.12 }));
      doc.setTextColor(15, 23, 42);
      doc.setFont("times", "bold");
      doc.setFontSize(42);
      doc.text("JSN ENGLISH LEARNING", pageWidth / 2, pageHeight / 2 - 8, {
        angle: 45,
        align: "center",
      });
      doc.setFontSize(35);
      doc.text("+91 98432 87913", pageWidth / 2, pageHeight / 2 + 12, {
        angle: 45,
        align: "center",
      });
      doc.restoreGraphicsState();

      doc.setTextColor(100, 116, 139);
      doc.setFontSize(9);
      doc.setFont("times", "bold");
      doc.text(
        "Dr. S. Jerald Sagaya Nathan - +91 98432 87913",
        15,
        pageHeight - 20,
      );
      doc.text(
        `Page ${(doc as any).internal.getNumberOfPages()}`,
        pageWidth - 15,
        pageHeight - 15,
        { align: "right" },
      );

      doc.setTextColor(37, 99, 235);
      doc.setFont("times", "normal");
      doc.textWithLink("www.jsnenglishlearning.com", 15, pageHeight - 15, {
        url: "https://www.jsnenglishlearning.com",
      });

      if (isFirstPage) {
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(14);
        doc.setFont("times", "bold");
        doc.text(`${test.examType.toUpperCase()} ENGLISH`, pageWidth / 2, 22, {
          align: "center",
        });

        const documentType = withAnswers ? "Answer Key" : "Question Paper";
        doc.setFontSize(11);
        doc.setFont("times", "normal");
        doc.text(
          `${test.subject} - ${test.title} (${documentType})`,
          pageWidth / 2,
          28,
          { align: "center" },
        );

        doc.setDrawColor(200, 200, 200);
        doc.line(15, 32, pageWidth - 15, 32);
      }
    };

    drawPageBackground(true);

    test.questions.forEach((question: any, index: number) => {
      if (yPos > pageHeight - 40) {
        doc.addPage();
        drawPageBackground(false);
        yPos = 25;
      }

      doc.setFont("times", "bold");
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10.5);
      const questionLines = doc.splitTextToSize(
        `${index + 1}. ${question.questionText}`,
        pageWidth - 30,
      );
      doc.text(questionLines, 15, yPos);
      yPos += questionLines.length * 6 + 2;

      question.options.forEach((option: string, optionIndex: number) => {
        if (yPos > pageHeight - 30) {
          doc.addPage();
          drawPageBackground(false);
          yPos = 25;
        }

        const isCorrect = question.correctAnswer === optionIndex;
        const letter = String.fromCharCode(65 + optionIndex);

        if (isCorrect && withAnswers) {
          doc.setFont("times", "bold");
          doc.setTextColor(22, 163, 74);
        } else {
          doc.setFont("times", "normal");
          doc.setTextColor(71, 85, 105);
        }

        doc.setFontSize(10);
        const optionText = option.startsWith(`${letter})`)
          ? option
          : `${letter}) ${option}`;
        const optionLines = doc.splitTextToSize(optionText, pageWidth - 35);
        doc.text(optionLines, 20, yPos);
        yPos += optionLines.length * 5 + 2;
      });

      yPos += 6;
    });

    const arrayBuffer = doc.output("arraybuffer");
    const buffer = Buffer.from(arrayBuffer);
    const fileSuffix = withAnswers ? "Answer_Key" : "Question_Paper";
    const safeTitle = test.title
      .replace(/[^\\x00-\\x7F]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "");
    const filename = `${safeTitle || "JSN_Test"}_${fileSuffix}.pdf`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("PDF Generation Error:", error);
    return NextResponse.json(
      { message: "Failed to generate PDF" },
      { status: 500 },
    );
  }
}
