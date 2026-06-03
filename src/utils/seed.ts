import "dotenv/config";
import { connectDB } from "../config/database";
import { User } from "../models/User";
import { Habit } from "../models/Habit";
import { TrackingLog } from "../models/TrackingLog";
import dayjs from "dayjs";
import mongoose from "mongoose";

const seed = async () => {
  await connectDB();

  // Clean up
  await Promise.all([User.deleteMany({}), Habit.deleteMany({}), TrackingLog.deleteMany({})]);

  // Create demo user
  const user = await User.create({
    name: "Demo User",
    email: "demo@example.com",
    password: "password123",
  });

  // Create habits
  const [h1, h2] = await Habit.insertMany([
    {
      userId: user._id,
      title: "Morning Run",
      description: "Run 5km every morning",
      frequency: "daily",
      tags: ["health", "fitness"],
      reminderTime: "07:00",
    },
    {
      userId: user._id,
      title: "Read a Book",
      description: "Read for at least 30 minutes",
      frequency: "daily",
      tags: ["learning"],
      reminderTime: "21:00",
    },
  ]);

  // Seed last 5 days of tracking for h1 (streak = 5)
  const logs = Array.from({ length: 5 }, (_, i) => ({
    habitId: h1._id,
    userId: user._id,
    date: dayjs().subtract(i, "day").format("YYYY-MM-DD"),
  }));
  await TrackingLog.insertMany(logs);

  console.log("✅ Seed complete!");
  console.log("📧 Email: demo@example.com");
  console.log("🔑 Password: password123");

  await mongoose.disconnect();
};

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
