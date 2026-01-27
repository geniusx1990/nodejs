const request = require("supertest");
const db = require("../models");
const { createApp } = require("../app");

let app;

beforeAll(async () => {
    app = createApp(db);
});

test("GET /api/students without token -> 401", async () => {
    const res = await request(app).get("/api/students");
    expect(res.statusCode).toBe(401);
});

test("POST /api/grades with student token -> 403", async () => {
    const email = `s${Date.now()}@test.com`;

    await request(app)
        .post("/api/auth/register")
        .send({ name: "Stud", surname: "Ent", email, password: "secret123", role: "student", age: 20, group: 1 });

    const login = await request(app)
        .post("/api/auth/login")
        .send({ email, password: "secret123" });

    const token = login.body.token;

    const res = await request(app)
        .post("/api/grades")
        .set("Authorization", `Bearer ${token}`)
        .send({ studentId: 1, subjectId: 1, grade: 90 });

    expect([401, 403]).toContain(res.statusCode);
});
