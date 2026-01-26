"use strict";

module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define(
        "User",
        {
            id: {type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4},
            name: {type: DataTypes.STRING, allowNull: false},
            surname: {type: DataTypes.STRING, allowNull: false},
            email: {type: DataTypes.STRING, allowNull: false, unique: true},
            passwordHash: {type: DataTypes.STRING, allowNull: false, field: "password_hash"},
            roleId: {type: DataTypes.INTEGER, allowNull: false, field: "role_id"},
        },
        {tableName: "users", underscored: true, timestamps: true}
    );

    return User;
};
