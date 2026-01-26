"use strict";

module.exports = (sequelize, DataTypes) => {
    const Student = sequelize.define(
        "Student",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            age: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            group: {
                type: DataTypes.INTEGER,
                allowNull: false,
                field: "group_id",
            },
            userId: {
                type: DataTypes.UUID,
                allowNull: true,
                field: "user_id"
            },
        },
        {
            tableName: "students",
            timestamps: true,
            underscored: true,
        }
    );

    return Student;
};
