const path = require('path');

const { createLoggerFromCLIArgs } = require('./utils/logger');
const { saveToJSON, loadJSON } = require('./utils/storage');
const {
    students,
    addStudent,
    removeStudent,
    getStudentById,
    getStudentsByGroup,
    getAllStudents,
    calculateAverageAge,
} = require('./services/studentService');

const logger = createLoggerFromCLIArgs();

const DATA_FILE = path.join(__dirname, 'data', 'students.json');

const loadedStudents = loadJSON(DATA_FILE);

if (loadedStudents.length > 0) {
    students.length = 0;
    students.push(...loadedStudents);
    logger.log('Students loaded from JSON file:', DATA_FILE);
} else {
    logger.log('No saved students found. Using default in-memory list.');
}

logger.log('All students:', getAllStudents());
logger.log('Average age:', calculateAverageAge());

const newStudent = addStudent('Alice Brown', 21, 1);
logger.log('Added student:', newStudent);

const group2 = getStudentsByGroup(2);
logger.log('Students from group 2:', group2);

const student1 = getStudentById('1');
logger.log('Student with id=1:', student1);

const removed = removeStudent('2');
logger.log('Removed student with id=2:', removed);
logger.log('Students after removing:', getAllStudents());

saveToJSON(students, DATA_FILE);
logger.log('Students saved to JSON file:', DATA_FILE);
