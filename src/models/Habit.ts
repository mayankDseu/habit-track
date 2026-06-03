import mongoose, { Document, Schema } from "mongoose";

export type Frequency = "daily" | "weekly";

export interface IHabit extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  frequency: Frequency;
  tags: string[];
  reminderTime?: string; // HH:MM format
  createdAt: Date;
  updatedAt: Date;
}

const habitSchema = new Schema<IHabit>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 1000 },
    frequency: {
      type: String,
      enum: ["daily", "weekly"],
      required: true,
      default: "daily",
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    reminderTime: {
      type: String,
      match: /^([01]\d|2[0-3]):([0-5]\d)$/, // HH:MM validation
    },
  },
  { timestamps: true }
);

export const Habit = mongoose.model<IHabit>("Habit", habitSchema);
