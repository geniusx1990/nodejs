const request = require("supertest");
const db = require("../models");
const { createApp } = require("../app");

let app;

beforeAll(async () => {
    app = createApp(db);
});

test("POST /api/auth/register and login returns JWT", async () => {
    const email = `t${Date.now()}@test.com`;

    const reg = await request(app)
        .post("/api/auth/register")
        .send({ name: "Test", surname: "User", email, password: "secret123", role: "teacher" });

    expect(reg.statusCode).toBe(201);

    const login = await request(app)
        .post("/api/auth/login")
        .send({ email, password: "secret123" });

    expect(login.statusCode).toBe(200);
    expect(login.body.token).toBeTruthy();
});
