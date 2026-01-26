/**
 * @openapi
 * tags:
 *   - name: Students
 *     description: Students management
 */

/**
 * @openapi
 * /api/students:
 *   get:
 *     summary: Get all students (teacher/admin)
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 */

const express = require("express");
const { validate, createStudentSchema, patchStudentSchema } = require("../validators/student");
const { authorizeRoles } = require("../middleware/authorize");

const router = express.Router();

module.exports = (db) => {
    const { Student, sequelize } = db;

    // GET /api/students/group/:id  (teacher/admin)
    router.get("/group/:id", authorizeRoles("teacher", "admin"), async (req, res, next) => {
        try {
            const groupId = Number(req.params.id);
            if (!Number.isInteger(groupId)) {
                return res.status(400).json({ error: "ValidationError", details: ["group id must be integer"] });
            }

            const rows = await Student.findAll({ where: { group: groupId }, order: [["id", "ASC"]] });
            res.json(rows);
        } catch (e) {
            next(e);
        }
    });

    // GET /api/students/average-age  (teacher/admin)
    router.get("/average-age", authorizeRoles("teacher", "admin"), async (req, res, next) => {
        try {
            const r = await Student.findAll({
                attributes: [[sequelize.fn("AVG", sequelize.col("age")), "avgAge"]],
                raw: true,
            });
            const avg = r[0]?.avgAge ? Number(r[0].avgAge) : 0;
            res.json({ averageAge: avg });
        } catch (e) {
            next(e);
        }
    });

    // GET /api/students  (teacher/admin)
    router.get("/", authorizeRoles("teacher", "admin"), async (req, res, next) => {
        try {
            const rows = await Student.findAll({ order: [["id", "ASC"]] });
            res.json(rows);
        } catch (e) {
            next(e);
        }
    });

    // POST /api/students  (admin)
    router.post("/", authorizeRoles("admin"), validate(createStudentSchema), async (req, res, next) => {
        try {
            const created = await Student.create(req.body);
            res.status(201).json(created);
        } catch (e) {
            next(e);
        }
    });

    // PUT /api/students (replace all)  (admin)
    router.put("/", authorizeRoles("admin"), async (req, res, next) => {
        const body = req.body;
        if (!Array.isArray(body)) {
            return res.status(400).json({ error: "ValidationError", details: ["Body must be an array"] });
        }

        const errors = [];
        for (let i = 0; i < body.length; i++) {
            const { error } = createStudentSchema.validate(body[i], { abortEarly: false });
            if (error) errors.push(...error.details.map((d) => `item[${i}]: ${d.message}`));
        }
        if (errors.length) {
            return res.status(400).json({ error: "ValidationError", details: errors });
        }

        const t = await sequelize.transaction();
        try {
            await Student.destroy({ where: {}, truncate: true, transaction: t });
            await Student.bulkCreate(body, { transaction: t });
            await t.commit();
            res.json({ ok: true });
        } catch (e) {
            await t.rollback();
            next(e);
        }
    });

    // GET /api/students/:id  (teacher/admin)
    router.get("/:id", authorizeRoles("teacher", "admin"), async (req, res, next) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ error: "ValidationError", details: ["id must be integer"] });
            }

            const student = await Student.findByPk(id);
            if (!student) return res.status(404).json({ error: "NotFound", message: "Student not found" });

            res.json(student);
        } catch (e) {
            next(e);
        }
    });

    // PATCH /api/students/:id  (admin)
    router.patch("/:id", authorizeRoles("admin"), validate(patchStudentSchema), async (req, res, next) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ error: "ValidationError", details: ["id must be integer"] });
            }

            const student = await Student.findByPk(id);
            if (!student) return res.status(404).json({ error: "NotFound", message: "Student not found" });

            await student.update(req.body);
            res.json(student);
        } catch (e) {
            next(e);
        }
    });

    // DELETE /api/students/:id  (admin)
    router.delete("/:id", authorizeRoles("admin"), async (req, res, next) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ error: "ValidationError", details: ["id must be integer"] });
            }

            const student = await Student.findByPk(id);
            if (!student) return res.status(404).json({ error: "NotFound", message: "Student not found" });

            await student.destroy();
            res.json(student);
        } catch (e) {
            next(e);
        }
    });

    return router;
};
