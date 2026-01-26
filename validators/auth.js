const Joi = require("joi");

const registerSchema = Joi.object({
    name: Joi.string().trim().min(1).required(),
    surname: Joi.string().trim().min(1).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid("student", "teacher", "admin").default("student"),

    age: Joi.number().integer().positive(),
    group: Joi.number().integer().positive(),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

function validate(schema) {
    return (req, res, next) => {
        const {error, value} = schema.validate(req.body, {abortEarly: false});
        if (error) {
            return res.status(400).json({
                error: "ValidationError",
                details: error.details.map((d) => d.message),
            });
        }
        req.body = value;
        next();
    };
}

module.exports = {validate, registerSchema, loginSchema};
