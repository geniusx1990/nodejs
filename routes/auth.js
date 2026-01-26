/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, surname, email, password]
 *             properties:
 *               name: { type: string }
 *               surname: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               role: { type: string, enum: [student, teacher, admin] }
 *               age: { type: integer }
 *               group: { type: integer }
 *     responses:
 *       201: { description: Created }
 *       400: { description: Validation error }
 *       409: { description: Email exists }
 */

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Login and get JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: OK }
 *       401: { description: Invalid credentials }
 */

const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {validate, registerSchema, loginSchema} = require("../validators/auth");

const router = express.Router();

module.exports = (db) => {
    const {User, Role, Student} = db;

    // POST /api/auth/register
    router.post("/register", validate(registerSchema), async (req, res, next) => {
        try {
            const {name, surname, email, password, role, age, group} = req.body;

            const exists = await User.findOne({where: {email}});
            if (exists) return res.status(409).json({error: "Conflict", message: "Email already exists"});

            const roleRow = await Role.findOne({where: {name: role}});
            if (!roleRow) return res.status(500).json({error: "InternalError", message: "Role not found in DB"});

            const passwordHash = await bcrypt.hash(password, 10);

            const user = await User.create({
                name,
                surname,
                email,
                passwordHash,
                roleId: roleRow.id,
            });

            if (role === "student" && Number.isInteger(age) && Number.isInteger(group)) {
                await Student.create({name: `${name} ${surname}`, age, group, userId: user.id});
            }

            res.status(201).json({ok: true, id: user.id, email: user.email, role});
        } catch (e) {
            next(e);
        }
    });

    // POST /api/auth/login
    router.post("/login", validate(loginSchema), async (req, res, next) => {
        try {
            const {email, password} = req.body;

            const user = await User.findOne({where: {email}});
            if (!user) return res.status(401).json({error: "Unauthorized", message: "Invalid credentials"});

            const ok = await bcrypt.compare(password, user.passwordHash);
            if (!ok) return res.status(401).json({error: "Unauthorized", message: "Invalid credentials"});

            const roleRow = await Role.findByPk(user.roleId);
            const roleName = roleRow ? roleRow.name : "student";

            const token = jwt.sign(
                {sub: user.id, role: roleName, name: user.name, surname: user.surname, email: user.email},
                process.env.JWT_SECRET,
                {expiresIn: process.env.JWT_EXPIRES_IN || "1h"}
            );

            res.status(200).json({token});
        } catch (e) {
            next(e);
        }
    });

    return router;
};
