import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import Gallery from "@/models/gallery.model";
import { s3 } from "@/config/s3";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { requireAdmin } from "@/config/auth";
import crypto from "crypto";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const items = await Gallery.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (error) {
    console.error("Admin Gallery GET Error:", error);
    return NextResponse.json({ message: "Fetch failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const title = (formData.get("title") as string | null)?.trim();
    const mediaType = formData.get("mediaType") as string | null;

    if (
      !file ||
      !title ||
      !mediaType ||
      !["image", "video", "screenshot"].includes(mediaType)
    ) {
      return NextResponse.json(
        { message: "Valid title, mediaType, and file are required" },
        { status: 400 },
      );
    }

    const bucket = process.env.AWS_S3_BUCKET;
    const cdnUrl = process.env.NEXT_PUBLIC_CLOUDFRONT_URL;
    if (!bucket || !cdnUrl) {
      return NextResponse.json(
        { message: "Storage is not configured" },
        { status: 500 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileExtension = file.name.split(".").pop() || "bin";
    const fileKey = `gallery/${crypto.randomUUID()}.${fileExtension}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: fileKey,
        Body: buffer,
        ContentType: file.type || "application/octet-stream",
      }),
    );

    const mediaUrl = `${cdnUrl}/${fileKey}`;
    await connectDB();
    const newItem = await Gallery.create({
      title,
      mediaUrl,
      mediaType,
    });

    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    console.error("Gallery Upload Error:", error);
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
