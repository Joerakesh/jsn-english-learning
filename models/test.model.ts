import mongoose, { Schema, models } from "mongoose";

const QuestionSchema = new Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: Number, required: true },
  explanation: { type: String },
});

const TestSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },

    // Keep the existing examType field so current records and clients continue
    // to work. courseCode provides a stable grouping key for the new UI.
    examType: {
      type: String,
      enum: ["UG TRB", "PG TRB", "NET", "SET"],
      required: true,
    },
    courseCode: {
      type: String,
      enum: ["UG_TRB", "PG_TRB", "NET_SET"],
      default: null,
      index: true,
    },
    unitNumber: {
      type: Number,
      min: 1,
      max: 10,
      default: null,
      index: true,
    },
    subject: { type: String, required: true },
    durationInMinutes: { type: Number, default: 30 },
    totalQuestions: { type: Number, default: 0 },
    questions: [QuestionSchema],
    isActive: { type: Boolean, default: true },
    isPremium: { type: Boolean, default: true },
  },
  { timestamps: true },
);

TestSchema.pre("save", function () {
  if (this.questions) {
    this.totalQuestions = this.questions.length;
  }
});

export default models.Test || mongoose.model("Test", TestSchema);
