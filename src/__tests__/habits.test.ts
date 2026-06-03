import request from "supertest";
import mongoose from "mongoose";
import app from "../app";
import { User } from "../models/User";
import { Habit } from "../models/Habit";
import { TrackingLog } from "../models/TrackingLog";

const MONGO_URI = "mongodb://localhost:27017/habit-tracker-test-habits";

let token: string;

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);

  const res = await request(app).post("/auth/register").send({
    name: "Habit Tester",
    email: "habits@test.com",
    password: "password123",
  });
  token = res.body.data.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

afterEach(async () => {
  await Habit.deleteMany({});
  await TrackingLog.deleteMany({});
});

const auth = () => ({ Authorization: `Bearer ${token}` });

describe("Habit Routes", () => {
  const newHabit = { title: "Exercise", frequency: "daily", tags: ["health"] };

  describe("POST /habits", () => {
    it("should create a habit", async () => {
      const res = await request(app).post("/habits").set(auth()).send(newHabit);
      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe("Exercise");
      expect(res.body.data.tags).toContain("health");
    });

    it("should reject unauthenticated request", async () => {
      const res = await request(app).post("/habits").send(newHabit);
      expect(res.status).toBe(401);
    });

    it("should validate required fields", async () => {
      const res = await request(app).post("/habits").set(auth()).send({ frequency: "daily" });
      expect(res.status).toBe(422);
    });

    it("should reject invalid frequency", async () => {
      const res = await request(app)
        .post("/habits")
        .set(auth())
        .send({ title: "Test", frequency: "hourly" });
      expect(res.status).toBe(422);
    });
  });

  describe("GET /habits", () => {
    beforeEach(async () => {
      await request(app).post("/habits").set(auth()).send(newHabit);
      await request(app).post("/habits").set(auth()).send({ title: "Meditate", frequency: "daily", tags: ["mental"] });
    });

    it("should return all habits", async () => {
      const res = await request(app).get("/habits").set(auth());
      expect(res.status).toBe(200);
      expect(res.body.data.habits).toHaveLength(2);
    });

    it("should filter by tag", async () => {
      const res = await request(app).get("/habits?tag=health").set(auth());
      expect(res.status).toBe(200);
      expect(res.body.data.habits).toHaveLength(1);
    });

    it("should support pagination", async () => {
      const res = await request(app).get("/habits?page=1&limit=1").set(auth());
      expect(res.body.data.habits).toHaveLength(1);
      expect(res.body.data.pagination.total).toBe(2);
    });
  });

  describe("Tracking", () => {
    let habitId: string;

    beforeEach(async () => {
      const res = await request(app).post("/habits").set(auth()).send(newHabit);
      habitId = res.body.data._id;
    });

    it("should mark habit as completed", async () => {
      const res = await request(app).post(`/habits/${habitId}/track`).set(auth());
      expect(res.status).toBe(201);
      expect(res.body.data.streak).toBe(1);
    });

    it("should not allow double tracking same day", async () => {
      await request(app).post(`/habits/${habitId}/track`).set(auth());
      const res = await request(app).post(`/habits/${habitId}/track`).set(auth());
      expect(res.status).toBe(409);
    });

    it("should return 7-day history", async () => {
      await request(app).post(`/habits/${habitId}/track`).set(auth());
      const res = await request(app).get(`/habits/${habitId}/history`).set(auth());
      expect(res.status).toBe(200);
      expect(res.body.data.history).toHaveLength(7);
      expect(res.body.data.history[0].completed).toBe(true);
    });
  });
});
