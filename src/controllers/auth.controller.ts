import { Request, Response } from "express";
import { User } from "../models/User";
import { signToken } from "../utils/jwt";
import { sendSuccess, sendError } from "../utils/response";

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      sendError(res, "Email already registered.", 409);
      return;
    }

    const user = await User.create({ name, email, password });
    const token = signToken(String(user._id));

    sendSuccess(res, { token, user }, "Registration successful", 201);
  } catch (err) {
    sendError(res, "Registration failed.", 500);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      sendError(res, "Invalid email or password.", 401);
      return;
    }

    const token = signToken(String(user._id));
    sendSuccess(res, { token, user }, "Login successful");
  } catch {
    sendError(res, "Login failed.", 500);
  }
};
