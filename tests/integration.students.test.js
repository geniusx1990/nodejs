const request = require("supertest");
const db = require("../models");
const {createApp} = require("../app");

let app;
let adminToken;
let teacherToken;

async function registerAndLogin(role, email) {
    await request(app).post("/api/auth/register").send({
        name: role,
        surname: "Test",
        email,
        password: "secret123",
        role,
        age: role === "student" ? 20 : undefined,
        group: role === "student" ? 1 : undefined,
    });

    const login = await request(app).post("/api/auth/login").send({
        email,
        password: "secret123",
    });

    return login.body.token;
}

beforeAll(async () => {
    app = createApp(db);

    adminToken = await registerAndLogin("admin", `admin_${Date.now()}@test.com`);
    teacherToken = await registerAndLogin("teacher", `teacher_${Date.now()}@test.com`);
});

test("GET /api/students without token -> 401", async () => {
    const res = await request(app).get("/api/students");
    expect(res.statusCode).toBe(401);
});

test("GET /api/students with teacher -> 200", async () => {
    const res = await request(app)
        .get("/api/students")
        .set("Authorization", `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
});

test("POST /api/students with teacher -> 403", async () => {
    const res = await request(app)
        .post("/api/students")
        .set("Authorization", `Bearer ${teacherToken}`)
        .send({name: "X", age: 20, group: 1});

    expect(res.statusCode).toBe(403);
});

test("POST /api/students with admin -> 201", async () => {
    const res = await request(app)
        .post("/api/students")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({name: "Created By Admin", age: 21, group: 2});

    expect(res.statusCode).toBe(201);
    expect(res.body.id).toBeTruthy();
});
