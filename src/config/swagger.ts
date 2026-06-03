import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Habit Tracker API",
      version: "1.0.0",
      description:
        "Personal Habit Tracking & Streak Management REST API built with Node.js, Express, MongoDB and TypeScript.",
      contact: {
        name: "Habit Tracker Support",
        email: "support@habittracker.com",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description:
            "Enter your JWT token. Get it from /auth/login or /auth/register",
        },
      },
      schemas: {
        // ── User ──────────────────────────────────────────
        User: {
          type: "object",
          properties: {
            _id: { type: "string", example: "664a1b2c3d4e5f6789012345" },
            name: { type: "string", example: "Mayank Sharma" },
            email: { type: "string", example: "mayank@example.com" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        // ── Habit ─────────────────────────────────────────
        Habit: {
          type: "object",
          properties: {
            _id: { type: "string", example: "664b2c3d4e5f6789012346" },
            userId: { type: "string", example: "664a1b2c3d4e5f6789012345" },
            title: { type: "string", example: "Morning Run" },
            description: { type: "string", example: "Run 5km every morning" },
            frequency: {
              type: "string",
              enum: ["daily", "weekly"],
              example: "daily",
            },
            tags: {
              type: "array",
              items: { type: "string" },
              example: ["health", "fitness"],
            },
            reminderTime: { type: "string", example: "07:00" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        // ── TrackingLog ───────────────────────────────────
        TrackingLog: {
          type: "object",
          properties: {
            _id: { type: "string", example: "664c3d4e5f6789012347" },
            habitId: { type: "string", example: "664b2c3d4e5f6789012346" },
            userId: { type: "string", example: "664a1b2c3d4e5f6789012345" },
            date: { type: "string", example: "2024-06-01" },
            completedAt: { type: "string", format: "date-time" },
          },
        },
        // ── HistoryDay ────────────────────────────────────
        HistoryDay: {
          type: "object",
          properties: {
            date: { type: "string", example: "2024-06-01" },
            completed: { type: "boolean", example: true },
            log: {
              oneOf: [
                { $ref: "#/components/schemas/TrackingLog" },
                { type: "null" },
              ],
            },
          },
        },
        // ── Pagination ────────────────────────────────────
        Pagination: {
          type: "object",
          properties: {
            total: { type: "integer", example: 12 },
            page: { type: "integer", example: 1 },
            limit: { type: "integer", example: 10 },
            totalPages: { type: "integer", example: 2 },
          },
        },
        // ── Error ─────────────────────────────────────────
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Error message here" },
          },
        },
        // ── ValidationError ───────────────────────────────
        ValidationError: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Validation failed" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string", example: "email" },
                  message: { type: "string", example: "Valid email required" },
                },
              },
            },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/routes/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
