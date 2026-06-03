import { Router } from "express";
import { body } from "express-validator";
import {
  createHabit,
  getHabits,
  getHabitById,
  updateHabit,
  deleteHabit,
} from "../controllers/habit.controller";
import { trackHabit, getHabitHistory } from "../controllers/tracking.controller";
import { protect } from "../middleware/auth";
import { validate } from "../middleware/validate";

const router = Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Habits
 *   description: Habit management routes
 */

/**
 * @swagger
 * tags:
 *   name: Tracking
 *   description: Habit completion tracking and history
 */

// ─────────────────────────────────────────────────────────────
// POST /habits
// ─────────────────────────────────────────────────────────────
/**
 * @swagger
 * /habits:
 *   post:
 *     summary: Create a new habit
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, frequency]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Morning Run
 *               description:
 *                 type: string
 *                 example: Run 5km every morning
 *               frequency:
 *                 type: string
 *                 enum: [daily, weekly]
 *                 example: daily
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [health, fitness]
 *               reminderTime:
 *                 type: string
 *                 example: "07:00"
 *                 description: Time in HH:MM format
 *     responses:
 *       201:
 *         description: Habit created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Habit created
 *                 data:
 *                   $ref: '#/components/schemas/Habit'
 *       401:
 *         description: Unauthorized - invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 */
router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("frequency")
      .isIn(["daily", "weekly"])
      .withMessage("Frequency must be 'daily' or 'weekly'"),
    body("tags").optional().isArray().withMessage("Tags must be an array"),
    body("reminderTime")
      .optional()
      .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .withMessage("Reminder time must be in HH:MM format"),
  ],
  validate,
  createHabit
);

// ─────────────────────────────────────────────────────────────
// GET /habits
// ─────────────────────────────────────────────────────────────
/**
 * @swagger
 * /habits:
 *   get:
 *     summary: Get all habits for the logged-in user
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: tag
 *         schema:
 *           type: string
 *         description: Filter habits by tag
 *         example: health
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of results per page (max 50)
 *         example: 10
 *     responses:
 *       200:
 *         description: List of habits with pagination
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     habits:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Habit'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/", getHabits);

// ─────────────────────────────────────────────────────────────
// GET /habits/:id
// ─────────────────────────────────────────────────────────────
/**
 * @swagger
 * /habits/{id}:
 *   get:
 *     summary: Get a specific habit by ID
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Habit ID
 *         example: 664b2c3d4e5f6789012346
 *     responses:
 *       200:
 *         description: Habit found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Habit'
 *       400:
 *         description: Invalid habit ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Habit not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/:id", getHabitById);

// ─────────────────────────────────────────────────────────────
// PUT /habits/:id
// ─────────────────────────────────────────────────────────────
/**
 * @swagger
 * /habits/{id}:
 *   put:
 *     summary: Update a habit
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Habit ID
 *         example: 664b2c3d4e5f6789012346
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Evening Run
 *               description:
 *                 type: string
 *                 example: Updated description
 *               frequency:
 *                 type: string
 *                 enum: [daily, weekly]
 *                 example: weekly
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [fitness]
 *               reminderTime:
 *                 type: string
 *                 example: "18:30"
 *     responses:
 *       200:
 *         description: Habit updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Habit updated
 *                 data:
 *                   $ref: '#/components/schemas/Habit'
 *       400:
 *         description: Invalid habit ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Habit not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 */
router.put(
  "/:id",
  [
    body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
    body("frequency")
      .optional()
      .isIn(["daily", "weekly"])
      .withMessage("Frequency must be 'daily' or 'weekly'"),
    body("tags").optional().isArray().withMessage("Tags must be an array"),
    body("reminderTime")
      .optional()
      .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .withMessage("Reminder time must be in HH:MM format"),
  ],
  validate,
  updateHabit
);

// ─────────────────────────────────────────────────────────────
// DELETE /habits/:id
// ─────────────────────────────────────────────────────────────
/**
 * @swagger
 * /habits/{id}:
 *   delete:
 *     summary: Delete a habit
 *     tags: [Habits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Habit ID
 *         example: 664b2c3d4e5f6789012346
 *     responses:
 *       200:
 *         description: Habit deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Habit deleted
 *                 data:
 *                   type: null
 *                   example: null
 *       400:
 *         description: Invalid habit ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Habit not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete("/:id", deleteHabit);

// ─────────────────────────────────────────────────────────────
// POST /habits/:id/track
// ─────────────────────────────────────────────────────────────
/**
 * @swagger
 * /habits/{id}/track:
 *   post:
 *     summary: Mark a habit as completed for today
 *     tags: [Tracking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Habit ID
 *         example: 664b2c3d4e5f6789012346
 *     responses:
 *       201:
 *         description: Habit marked as completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Habit marked as completed!
 *                 data:
 *                   type: object
 *                   properties:
 *                     log:
 *                       $ref: '#/components/schemas/TrackingLog'
 *                     streak:
 *                       type: integer
 *                       example: 7
 *                       description: Current consecutive day streak
 *       400:
 *         description: Invalid habit ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Habit not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Habit already tracked for today
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/:id/track", trackHabit);

// ─────────────────────────────────────────────────────────────
// GET /habits/:id/history
// ─────────────────────────────────────────────────────────────
/**
 * @swagger
 * /habits/{id}/history:
 *   get:
 *     summary: Get last 7 days of completion history with streak
 *     tags: [Tracking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Habit ID
 *         example: 664b2c3d4e5f6789012346
 *     responses:
 *       200:
 *         description: Habit history with streak info
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     habit:
 *                       $ref: '#/components/schemas/Habit'
 *                     history:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/HistoryDay'
 *                     streak:
 *                       type: integer
 *                       example: 5
 *                       description: Current consecutive day streak
 *                     totalCompletions:
 *                       type: integer
 *                       example: 30
 *                       description: Total times this habit has been completed
 *       400:
 *         description: Invalid habit ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Habit not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/:id/history", getHabitHistory);

export default router;
