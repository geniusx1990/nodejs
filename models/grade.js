"use strict";

module.exports = (sequelize, DataTypes) => {
    const Grade = sequelize.define(
        "Grade",
        {
            id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            studentId: { type: DataTypes.INTEGER, allowNull: false, field: "student_id" },
            subjectId: { type: DataTypes.INTEGER, allowNull: false, field: "subject_id" },
            teacherId: { type: DataTypes.UUID, allowNull: false, field: "teacher_id" },
            grade: { type: DataTypes.INTEGER, allowNull: false },
            evaluatedAt: { type: DataTypes.DATE, allowNull: false, field: "evaluated_at" },
        },
        { tableName: "grades", underscored: true, timestamps: true }
    );

    return Grade;
};
