import request from "supertest";
import mongoose from "mongoose";
import app from "../app";
import { User } from "../models/User";

const MONGO_URI = "mongodb://localhost:27017/habit-tracker-test";

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

afterEach(async () => {
  await User.deleteMany({});
});

describe("Auth Routes", () => {
  const validUser = {
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  };

  describe("POST /auth/register", () => {
    it("should register a new user and return token", async () => {
      const res = await request(app).post("/auth/register").send(validUser);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe(validUser.email);
      expect(res.body.data.user.password).toBeUndefined();
    });

    it("should reject duplicate email", async () => {
      await request(app).post("/auth/register").send(validUser);
      const res = await request(app).post("/auth/register").send(validUser);
      expect(res.status).toBe(409);
    });

    it("should reject invalid email", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ ...validUser, email: "not-an-email" });
      expect(res.status).toBe(422);
    });

    it("should reject short password", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ ...validUser, password: "123" });
      expect(res.status).toBe(422);
    });
  });

  describe("POST /auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/auth/register").send(validUser);
    });

    it("should login with correct credentials", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({ email: validUser.email, password: validUser.password });
      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeDefined();
    });

    it("should reject wrong password", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({ email: validUser.email, password: "wrongpass" });
      expect(res.status).toBe(401);
    });
  });
});
