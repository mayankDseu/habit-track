import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { sendError } from "../utils/response";
import { User } from "../models/User";

export interface AuthRequest extends Request {
  user?: { id: string };
}

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      sendError(res, "No token provided. Please log in.", 401);
      return;
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    // Confirm user still exists
    const user = await User.findById(decoded.id).select("_id");
    if (!user) {
      sendError(res, "User no longer exists.", 401);
      return;
    }

    req.user = { id: decoded.id };
    next();
  } catch {
    sendError(res, "Invalid or expired token.", 401);
  }
};
