const express = require("express");
const {authorizeRoles} = require("../middleware/authorize");
const {validate, createGradeSchema} = require("../validators/grades");

const router = express.Router();

module.exports = (db) => {
    const {Grade, Subject, Student} = db;

    // POST /api/grades  (teacher/admin)
    router.post(
        "/",
        authorizeRoles("teacher", "admin"),
        validate(createGradeSchema),
        async (req, res, next) => {
            try {
                const {studentId, subjectId, grade} = req.body;

                const student = await Student.findByPk(studentId);
                if (!student) return res.status(404).json({error: "NotFound", message: "Student not found"});

                const subject = await Subject.findByPk(subjectId);
                if (!subject) return res.status(404).json({error: "NotFound", message: "Subject not found"});

                const created = await Grade.create({
                    studentId,
                    subjectId,
                    teacherId: req.user.sub,
                    grade,
                    evaluatedAt: new Date(),
                });

                res.status(201).json(created);
            } catch (e) {
                next(e);
            }
        }
    );

    // GET /api/grades/my
    router.get("/my", async (req, res, next) => {
        try {
            const role = req.user.role;

            if (role === "student") {
                const student = await Student.findOne({where: {userId: req.user.sub}});
                if (!student) return res.status(404).json({error: "NotFound", message: "Student profile not found"});

                const rows = await Grade.findAll({where: {studentId: student.id}, order: [["id", "DESC"]]});
                return res.status(200).json(rows);
            }

            // teacher/admin:
            const studentId = req.query.studentId ? Number(req.query.studentId) : null;
            const where = studentId ? {studentId} : {};
            const rows = await Grade.findAll({where, order: [["id", "DESC"]]});
            res.status(200).json(rows);
        } catch (e) {
            next(e);
        }
    });

    return router;
};
