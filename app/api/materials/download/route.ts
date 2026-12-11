import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "@/config/s3";
import { connectDB } from "@/config/dbConnect";
import Material from "@/models/material.model";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key");
    const id = searchParams.get("id");

    if (!key && !id) {
      return NextResponse.json(
        { message: "Material ID or key is required" },
        { status: 400 },
      );
    }

    await connectDB();

    let material = null;
    if (id) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
      }
      material = await Material.findById(id).select("pdfKey isActive");
    } else if (key) {
      material = await Material.findOne({ pdfKey: key, isActive: true }).select(
        "pdfKey isActive",
      );
    }

    if (!material || !material.isActive || (key && material.pdfKey !== key)) {
      return NextResponse.json(
        { message: "Material not found" },
        { status: 404 },
      );
    }

    const command = new GetObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET!,
      Key: material.pdfKey,
    });

    const signedUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
    await Material.findByIdAndUpdate(material._id, {
      $inc: { downloadCount: 1 },
    });

    return NextResponse.json({ url: signedUrl });
  } catch (error) {
    console.error("Material Download Error:", error);
    return NextResponse.json(
      { message: "Signed URL failed" },
      { status: 500 },
    );
  }
}
