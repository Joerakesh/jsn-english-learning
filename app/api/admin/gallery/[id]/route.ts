import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/config/dbConnect";
import Gallery from "@/models/gallery.model";
import { s3 } from "@/config/s3";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { requireAdmin } from "@/config/auth";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }

    await connectDB();
    const item = await Gallery.findById(id);
    if (!item) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    const fileKey = item.mediaUrl.split(".com/").pop();
    if (fileKey && process.env.AWS_S3_BUCKET) {
      await s3.send(
        new DeleteObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET,
          Key: fileKey,
        }),
      );
    }

    await item.deleteOne();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Gallery Delete Error:", error);
    return NextResponse.json({ message: "Delete failed" }, { status: 500 });
  }
}
