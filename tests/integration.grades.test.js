const request = require("supertest");
const db = require("../models");
const {createApp} = require("../app");

let app;
let teacherToken;
let studentToken;
let subjectId;
let studentRowId;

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

    const login = await request(app).post("/api/auth/login").send({email, password: "secret123"});
    return login.body.token;
}

beforeAll(async () => {
    app = createApp(db);

    teacherToken = await registerAndLogin("teacher", `teacher_${Date.now()}@test.com`);
    studentToken = await registerAndLogin("student", `student_${Date.now()}@test.com`);

    // create subject directly (no endpoint)
    const s = await db.Subject.create({subjectName: `Math_${Date.now()}`});
    subjectId = s.id;

    // find the student record linked to that user
    const studentUserPayload = JSON.parse(
        Buffer.from(studentToken.split(".")[1], "base64").toString("utf8")
    );

    const student = await db.Student.findOne({where: {userId: studentUserPayload.sub}});
    studentRowId = student.id;
});

test("POST /api/grades with student -> 403", async () => {
    const res = await request(app)
        .post("/api/grades")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({studentId: studentRowId, subjectId, grade: 90});

    expect(res.statusCode).toBe(403);
});

test("POST /api/grades with teacher -> 201", async () => {
    const res = await request(app)
        .post("/api/grades")
        .set("Authorization", `Bearer ${teacherToken}`)
        .send({studentId: studentRowId, subjectId, grade: 95});

    expect(res.statusCode).toBe(201);
});

test("GET /api/grades/my with student -> 200", async () => {
    const res = await request(app)
        .get("/api/grades/my")
        .set("Authorization", `Bearer ${studentToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
});
