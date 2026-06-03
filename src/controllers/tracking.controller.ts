import { Response } from "express";
import mongoose from "mongoose";
import dayjs from "dayjs";
import { Habit } from "../models/Habit";
import { TrackingLog } from "../models/TrackingLog";
import { sendSuccess, sendError } from "../utils/response";
import { AuthRequest } from "../middleware/auth";

const TODAY = () => dayjs().format("YYYY-MM-DD");

/** Calculate current streak (consecutive days ending today or yesterday) */
const calculateStreak = (sortedDates: string[]): number => {
  if (sortedDates.length === 0) return 0;

  // Sort descending
  const dates = [...sortedDates].sort((a, b) => (a > b ? -1 : 1));
  const today = dayjs().format("YYYY-MM-DD");
  const yesterday = dayjs().subtract(1, "day").format("YYYY-MM-DD");

  // Streak must include today or yesterday
  if (dates[0] !== today && dates[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = dayjs(dates[i - 1]);
    const curr = dayjs(dates[i]);
    if (prev.diff(curr, "day") === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
};

export const trackHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      sendError(res, "Invalid habit ID.", 400);
      return;
    }

    const habit = await Habit.findOne({ _id: id, userId: req.user!.id });
    if (!habit) {
      sendError(res, "Habit not found.", 404);
      return;
    }

    const today = TODAY();

    // Check duplicate
    const existing = await TrackingLog.findOne({ habitId: id, date: today });
    if (existing) {
      sendError(res, "Habit already tracked for today.", 409);
      return;
    }

    const log = await TrackingLog.create({
      habitId: id,
      userId: req.user!.id,
      date: today,
    });

    // Compute new streak
    const allLogs = await TrackingLog.find({ habitId: id }).select("date").lean();
    const streak = calculateStreak(allLogs.map((l) => l.date));

    sendSuccess(res, { log, streak }, "Habit marked as completed!", 201);
  } catch (err: unknown) {
    // Mongoose duplicate key
    if ((err as { code?: number }).code === 11000) {
      sendError(res, "Habit already tracked for today.", 409);
      return;
    }
    sendError(res, "Failed to track habit.", 500);
  }
};

export const getHabitHistory = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      sendError(res, "Invalid habit ID.", 400);
      return;
    }

    const habit = await Habit.findOne({ _id: id, userId: req.user!.id });
    if (!habit) {
      sendError(res, "Habit not found.", 404);
      return;
    }

    // Last 7 days as YYYY-MM-DD strings
    const last7Days = Array.from({ length: 7 }, (_, i) =>
      dayjs().subtract(i, "day").format("YYYY-MM-DD")
    );

    const logs = await TrackingLog.find({
      habitId: id,
      date: { $in: last7Days },
    })
      .sort({ date: -1 })
      .lean();

    const completedDates = new Set(logs.map((l) => l.date));

    const history = last7Days.map((date) => ({
      date,
      completed: completedDates.has(date),
      log: logs.find((l) => l.date === date) || null,
    }));

    // Full streak (all time)
    const allLogs = await TrackingLog.find({ habitId: id }).select("date").lean();
    const streak = calculateStreak(allLogs.map((l) => l.date));

    sendSuccess(res, { habit, history, streak, totalCompletions: allLogs.length });
  } catch {
    sendError(res, "Failed to fetch habit history.", 500);
  }
};
