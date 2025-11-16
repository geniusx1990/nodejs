const fs = require('fs');
const path = require('path');
const Student = require('../models/Student');

function saveToJSON(data, filePath) {
    const json = JSON.stringify(data, null, 2);

    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, {recursive: true});
    }

    fs.writeFileSync(filePath, json, 'utf8');
}

function loadJSON(filePath) {
    if (!fs.existsSync(filePath)) {
        return [];
    }

    const content = fs.readFileSync(filePath, 'utf8');

    if (content.trim() === '') {
        return [];
    }

    const rawArray = JSON.parse(content);

    const loadedStudents = rawArray.map(obj => {
        return new Student(obj.id, obj.name, obj.age, obj.group);
    });

    return loadedStudents;
}

module.exports = {
    saveToJSON,
    loadJSON,
};