import { Response } from "express";
import mongoose from "mongoose";
import { Habit } from "../models/Habit";
import { sendSuccess, sendError } from "../utils/response";
import { AuthRequest } from "../middleware/auth";

export const createHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, frequency, tags, reminderTime } = req.body;
    const habit = await Habit.create({
      userId: req.user!.id,
      title,
      description,
      frequency,
      tags: tags || [],
      reminderTime,
    });
    sendSuccess(res, habit, "Habit created", 201);
  } catch {
    sendError(res, "Failed to create habit.", 500);
  }
};

export const getHabits = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tag, page = "1", limit = "10" } = req.query as Record<string, string>;

    const filter: Record<string, unknown> = { userId: req.user!.id };
    if (tag) filter.tags = tag.toLowerCase();

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [habits, total] = await Promise.all([
      Habit.find(filter).skip(skip).limit(limitNum).sort({ createdAt: -1 }),
      Habit.countDocuments(filter),
    ]);

    sendSuccess(res, {
      habits,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch {
    sendError(res, "Failed to fetch habits.", 500);
  }
};

export const getHabitById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      sendError(res, "Invalid habit ID.", 400);
      return;
    }
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user!.id });
    if (!habit) {
      sendError(res, "Habit not found.", 404);
      return;
    }
    sendSuccess(res, habit);
  } catch {
    sendError(res, "Failed to fetch habit.", 500);
  }
};

export const updateHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      sendError(res, "Invalid habit ID.", 400);
      return;
    }
    const allowed = ["title", "description", "frequency", "tags", "reminderTime"];
    const updates: Record<string, unknown> = {};
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    });

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      updates,
      { new: true, runValidators: true }
    );
    if (!habit) {
      sendError(res, "Habit not found.", 404);
      return;
    }
    sendSuccess(res, habit, "Habit updated");
  } catch {
    sendError(res, "Failed to update habit.", 500);
  }
};

export const deleteHabit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      sendError(res, "Invalid habit ID.", 400);
      return;
    }
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!.id,
    });
    if (!habit) {
      sendError(res, "Habit not found.", 404);
      return;
    }
    sendSuccess(res, null, "Habit deleted");
  } catch {
    sendError(res, "Failed to delete habit.", 500);
  }
};
