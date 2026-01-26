"use strict";

module.exports = (sequelize, DataTypes) => {
    const Subject = sequelize.define(
        "Subject",
        {
            id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            subjectName: { type: DataTypes.STRING, allowNull: false, unique: true, field: "subject_name" },
        },
        { tableName: "subjects", underscored: true, timestamps: true }
    );

    return Subject;
};
