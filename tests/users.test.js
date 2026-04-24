// tests/users.test.js
const request = require("supertest");
const app = require("../src/index");

let adminToken = "";
let createdUserId = "";

// ─── AUTH ─────────────────────────────────────────────────────────────────────
describe("POST /api/auth/login", () => {
  it("should return a JWT token with valid credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "alice@example.com",
      password: "password123",
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    adminToken = res.body.token;
  });

  it("should return 401 with wrong password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "alice@example.com",
      password: "wrongpassword",
    });
    expect(res.statusCode).toBe(401);
  });
});

// ─── GET ALL USERS ────────────────────────────────────────────────────────────
describe("GET /api/users", () => {
  it("should return all users with valid token", async () => {
    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.users)).toBe(true);
  });

  it("should return 401 without token", async () => {
    const res = await request(app).get("/api/users");
    expect(res.statusCode).toBe(401);
  });
});

// ─── CREATE USER ─────────────────────────────────────────────────────────────
describe("POST /api/users", () => {
  it("should create a new user as admin", async () => {
    const res = await request(app)
      .post("/api/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Test User",
        email: "testuser@example.com",
        password: "securepass1",
        role: "user",
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe("testuser@example.com");
    createdUserId = res.body.user.id;
  });

  it("should reject missing required fields", async () => {
    const res = await request(app)
      .post("/api/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "No Email" });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it("should reject duplicate emails", async () => {
    const res = await request(app)
      .post("/api/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Duplicate",
        email: "testuser@example.com",
        password: "securepass1",
      });
    expect(res.statusCode).toBe(409);
  });
});

// ─── GET USER BY ID ───────────────────────────────────────────────────────────
describe("GET /api/users/:id", () => {
  it("should return a user by ID", async () => {
    const res = await request(app)
      .get(`/api/users/${createdUserId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.user.id).toBe(createdUserId);
  });

  it("should return 404 for unknown ID", async () => {
    const res = await request(app)
      .get("/api/users/nonexistent-id")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(404);
  });
});

// ─── UPDATE USER ─────────────────────────────────────────────────────────────
describe("PUT /api/users/:id", () => {
  it("should update a user as admin", async () => {
    const res = await request(app)
      .put(`/api/users/${createdUserId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Updated Name" });
    expect(res.statusCode).toBe(200);
    expect(res.body.user.name).toBe("Updated Name");
  });
});

// ─── DELETE USER ─────────────────────────────────────────────────────────────
describe("DELETE /api/users/:id", () => {
  it("should delete a user as admin", async () => {
    const res = await request(app)
      .delete(`/api/users/${createdUserId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("should return 404 after deletion", async () => {
    const res = await request(app)
      .get(`/api/users/${createdUserId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(404);
  });
});
