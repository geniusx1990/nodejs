const EventEmitter = require('events');
const Student = require('../models/Student');

const students = [
    new Student("1", "John Doe", 20, 2),
    new Student("2", "Jane Smith", 23, 3),
    new Student("3", "Mike Johnson", 18, 2),
];

const studentEvents = new EventEmitter();

function addStudent(name, age, grade) {
    const newId = String(students.length + 1);

    const newStudent = new Student(newId, name, age, grade);

    students.push(newStudent);

    studentEvents.emit('student:added', newStudent);

    return newStudent;

}

function removeStudent(id) {

    for (let i = 0; i < students.length; i++) {
        const student = students[i];

        if (student.id === id) {

            const removedStudents = students.splice(i, 1);
            const removed = removedStudents[0];
            studentEvents.emit('student:removed', removed);

            return removed;
        }
    }

    studentEvents.emit('student:remove:notFound', { id });
    return null;
}

function getStudentById(id) {
    const student = students.find((student) => student.id === id) || null;

    studentEvents.emit('student:getById', { id, found: !!student });

    return student;
}

function getStudentsByGroup(group) {
    const result = students.filter((student) => student.group === group);

    studentEvents.emit('student:getByGroup', { group, count: result.length });

    return result;
}


function getAllStudents() {
    studentEvents.emit('student:getAll', { count: students.length });
    return students;
}

function calculateAverageAge() {

    if (students.length === 0) return 0;

    const sum = students.reduce((acc, student) => acc + student.age, 0);
    const averageAge = sum / students.length;

    studentEvents.emit('student:averageAge', { averageAge: averageAge });

    return averageAge;
}

function replaceStudents(newStudents) {
    students.length = 0;
    students.push(...newStudents);
    studentEvents.emit("student:replaced", { count: students.length });
    return students;
}

function updateStudent(id, patch) {
    const student = students.find((s) => s.id === id);
    if (!student) {
        studentEvents.emit("student:update:notFound", { id });
        return null;
    }

    if (patch.name !== undefined) student.name = patch.name;
    if (patch.age !== undefined) student.age = patch.age;
    if (patch.group !== undefined) student.group = patch.group;

    studentEvents.emit("student:updated", { id });
    return student;
}


module.exports = {
    students,
    addStudent,
    removeStudent,
    getStudentById,
    getStudentsByGroup,
    getAllStudents,
    calculateAverageAge,
    replaceStudents,
    updateStudent,
    studentEvents,
};
