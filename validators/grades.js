const Joi = require("joi");

const createGradeSchema = Joi.object({
    studentId: Joi.number().integer().positive().required(),
    subjectId: Joi.number().integer().positive().required(),
    grade: Joi.number().integer().min(0).max(100).required(),
}).required();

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

module.exports = { validate, createGradeSchema };
