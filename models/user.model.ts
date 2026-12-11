import mongoose, { Schema, models } from "mongoose";

const COURSE_CODES = ["UG_TRB", "PG_TRB", "NET_SET"] as const;

const CourseAccessSchema = new Schema(
  {
    course: { type: String, enum: COURSE_CODES, required: true },
    status: {
      type: String,
      enum: ["active", "revoked"],
      default: "active",
      required: true,
    },
    assignedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const CourseAccessRequestSchema = new Schema(
  {
    course: { type: String, enum: COURSE_CODES, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      required: true,
    },
    requestedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
  },
  { _id: true },
);

const UserSchema = new Schema(
  {
    name: { type: String, trim: true },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
    },
    access: {
      tests: { type: Boolean, default: false },
      materials: { type: Boolean, default: false },
    },
    courseAccess: {
      type: [CourseAccessSchema],
      default: [],
    },
    courseAccessRequests: {
      type: [CourseAccessRequestSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export default models.User || mongoose.model("User", UserSchema);
