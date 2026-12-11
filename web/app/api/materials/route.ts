import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import { requireAdmin } from "@/config/auth";
import Material from "@/models/material.model";
import { s3 } from "@/config/s3";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import crypto from "crypto";

const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

export async function GET() {
  try {
    await connectDB();
    const materials = await Material.find({ isActive: true })
      .select(
        "title subject examType fileSize downloadCount viewCount price createdAt",
      )
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(materials);
  } catch (error) {
    console.error("Materials GET Error:", error);
    return NextResponse.json({ message: "Sync failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const formData = await req.formData();
    const title = (formData.get("title") as string | null)?.trim();
    const subject = (formData.get("subject") as string | null)?.trim();
    const examType = (formData.get("examType") as string | null)?.trim();
    const description = (formData.get("description") as string | null)?.trim() || "";
    const price = formData.get("price") as string | null;
    const file = formData.get("file") as File | null;
    const totalPages = formData.get("totalPages") as string | null;

    if (!title || !subject || !examType || !file || price === null) {
      return NextResponse.json(
        { message: "Required fields (including price) missing" },
        { status: 400 },
      );
    }

    const bucket = process.env.AWS_S3_BUCKET;
    if (!bucket) {
      return NextResponse.json(
        { message: "Storage is not configured" },
        { status: 500 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileSize = formatBytes(file.size);
    const fileKey = `materials/${crypto.randomUUID()}.pdf`;

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: fileKey,
        Body: buffer,
        ContentType: "application/pdf",
      }),
    );

    await connectDB();

    const material = await Material.create({
      title,
      subject,
      examType,
      description,
      pdfKey: fileKey,
      fileSize,
      price: Number(price),
      totalPages: Number(totalPages) || 0,
    });

    return NextResponse.json(material, { status: 201 });
  } catch (error) {
    console.error("Material upload error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
