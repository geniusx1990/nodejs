const fs = require('fs').promises;
const path = require('path');
const Student = require('../models/Student');

async function saveToJSON(data, filePath) {
    const json = JSON.stringify(data, null, 2);

    const dir = path.dirname(filePath);

    try {
        await fs.mkdir(dir, {recursive: true});
        await fs.writeFile(filePath, json, 'utf8');
    } catch (error) {
        console.log(error);
        throw error
    }

}

async function loadJSON(filePath) {

    try {
        await fs.access(filePath);
    }
    catch {
        return [];
    }

    try {
        const content = await fs.readFile(filePath, 'utf8');

        if (content.trim() === '') {
            return [];
        }

        const rawArray = JSON.parse(content);

        const loadedStudents = rawArray.map(
            (obj) => new Student(obj.id, obj.name, obj.age, obj.group)
        );

        return loadedStudents;
    } catch (err) {
        console.error('Error while loading JSON:', err);
        throw err;
    }
}

module.exports = {
    saveToJSON,
    loadJSON,
};