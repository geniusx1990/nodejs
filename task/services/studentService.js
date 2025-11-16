const Student = require('../models/Student');

const students = [
    new Student("1", "John Doe", 20, 2),
    new Student("2", "Jane Smith", 23, 3),
    new Student("3", "Mike Johnson", 18, 2),
];

function addStudent(name, age, grade) {
    const newId = String(students.length + 1);

    const newStudent = new Student(newId, name, age, grade);

    students.push(newStudent);

    return newStudent;

}

function removeStudent(id) {

    for (let i = 0; i < students.length; i++) {
        const student = students[i];

        if (student.id === id) {

            const removedStudents = students.splice(i, 1);

            return removedStudents[0];
        }
    }

    return null;
}

function getStudentById(id) {
    for (let i = 0; i < students.length; i++) {
        const student = students[i];

        if (student.id === id) {
            return student;
        }
    }

    return null;
}

function getStudentsByGroup(group) {
    const result = [];

    for (let i = 0; i < students.length; i++) {
        const student = students[i];

        if (student.group === group) {
            result.push(student);
        }
    }

    return result;
}

function getAllStudents() {
    return students;
}

function calculateAverageAge() {

    if (students.length === 0) return 0;

    const sum = students.reduce((acc, student) => acc + student.age, 0);
    return sum / students.length;
}

module.exports = {
    students,
    addStudent,
    removeStudent,
    getStudentById,
    getStudentsByGroup,
    getAllStudents,
    calculateAverageAge,
};
