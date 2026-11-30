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
    name: String,
    email: {
      type: String,
      unique: true,
      required: true,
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

    // Existing feature-level access is retained for backward compatibility.
    access: {
      tests: { type: Boolean, default: false },
      materials: { type: Boolean, default: false },
    },

    // Course-level access is explicitly assigned by an admin.
    // Empty by default so existing accounts can be assigned deliberately.
    courseAccess: {
      type: [CourseAccessSchema],
      default: [],
    },

    // Students can request access; admins review each request.
    courseAccessRequests: {
      type: [CourseAccessRequestSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export default models.User || mongoose.model("User", UserSchema);
