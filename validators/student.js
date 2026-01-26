const Joi = require("joi");

const createStudentSchema = Joi.object({
    name: Joi.string().trim().min(1).required(),
    age: Joi.number().integer().positive().required(),
    group: Joi.number().integer().positive().required(),
});

const patchStudentSchema = Joi.object({
    name: Joi.string().trim().min(1),
    age: Joi.number().integer().positive(),
    group: Joi.number().integer().positive(),
}).min(1);

function validate(schema) {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, { abortEarly: false });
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

module.exports = { validate, createStudentSchema, patchStudentSchema };
