import mongoose, { Document, Schema } from "mongoose";

export interface ITrackingLog extends Document {
  habitId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD — one per day per habit
  completedAt: Date;
}

const trackingLogSchema = new Schema<ITrackingLog>(
  {
    habitId: {
      type: Schema.Types.ObjectId,
      ref: "Habit",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: { type: String, required: true }, // e.g. "2024-06-01"
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

// Unique: one completion per habit per day
trackingLogSchema.index({ habitId: 1, date: 1 }, { unique: true });

export const TrackingLog = mongoose.model<ITrackingLog>(
  "TrackingLog",
  trackingLogSchema
);
