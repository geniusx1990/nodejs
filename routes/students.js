const express = require("express");
const {validate, createStudentSchema, patchStudentSchema} = require("../validators/student");

const router = express.Router();

module.exports = (db) => {
    const {Student, sequelize} = db;


    // GET /api/students/group/:id
    router.get("/group/:id", async (req, res, next) => {
        try {
            const groupId = Number(req.params.id);
            if (!Number.isInteger(groupId)) {
                return res.status(400).json({error: "ValidationError", details: ["group id must be integer"]});
            }

            const rows = await Student.findAll({where: {group: groupId}, order: [["id", "ASC"]]});
            res.json(rows);
        } catch (e) {
            next(e);
        }
    });

    // GET /api/students/average-age
    router.get("/average-age", async (req, res, next) => {
        try {
            const r = await Student.findAll({
                attributes: [[sequelize.fn("AVG", sequelize.col("age")), "avgAge"]],
                raw: true,
            });
            const avg = r[0]?.avgAge ? Number(r[0].avgAge) : 0;
            res.json({averageAge: avg});
        } catch (e) {
            next(e);
        }
    });

    // GET /api/students
    router.get("/", async (req, res, next) => {
        try {
            const rows = await Student.findAll({order: [["id", "ASC"]]});
            res.json(rows);
        } catch (e) {
            next(e);
        }
    });

    // POST /api/students
    router.post("/", validate(createStudentSchema), async (req, res, next) => {
        try {
            const created = await Student.create(req.body);
            res.status(201).json(created);
        } catch (e) {
            next(e);
        }
    });

    // PUT /api/students (полная замена коллекции)
    router.put("/", async (req, res, next) => {
        const body = req.body;
        if (!Array.isArray(body)) {
            return res.status(400).json({error: "ValidationError", details: ["Body must be an array"]});
        }

        // простая валидация массива через createStudentSchema
        const errors = [];
        for (let i = 0; i < body.length; i++) {
            const {error} = createStudentSchema.validate(body[i], {abortEarly: false});
            if (error) errors.push(...error.details.map((d) => `item[${i}]: ${d.message}`));
        }
        if (errors.length) {
            return res.status(400).json({error: "ValidationError", details: errors});
        }

        const t = await sequelize.transaction();
        try {
            await Student.destroy({where: {}, truncate: true, transaction: t});
            await Student.bulkCreate(body, {transaction: t});
            await t.commit();
            res.json({ok: true});
        } catch (e) {
            await t.rollback();
            next(e);
        }
    });

    // GET /api/students/:id
    router.get("/:id", async (req, res, next) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({error: "ValidationError", details: ["id must be integer"]});
            }

            const student = await Student.findByPk(id);
            if (!student) return res.status(404).json({error: "NotFound", message: "Student not found"});

            res.json(student);
        } catch (e) {
            next(e);
        }
    });

    // PATCH /api/students/:id
    router.patch("/:id", validate(patchStudentSchema), async (req, res, next) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({error: "ValidationError", details: ["id must be integer"]});
            }

            const student = await Student.findByPk(id);
            if (!student) return res.status(404).json({error: "NotFound", message: "Student not found"});

            await student.update(req.body);
            res.json(student);
        } catch (e) {
            next(e);
        }
    });

    // DELETE /api/students/:id
    router.delete("/:id", async (req, res, next) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({error: "ValidationError", details: ["id must be integer"]});
            }

            const student = await Student.findByPk(id);
            if (!student) return res.status(404).json({error: "NotFound", message: "Student not found"});

            await student.destroy();
            res.json(student);
        } catch (e) {
            next(e);
        }
    });

    return router;
};
