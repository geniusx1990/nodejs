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
    studentEvents,
} = require('./services/studentService');

const BackupManager = require('./utils/backupManager');
const { reportBackups } = require('./utils/backupReporter');

const logger = createLoggerFromCLIArgs();

const DATA_FILE = path.join(__dirname, 'data', 'students.json');
const BACKUP_DIR = path.join(__dirname, 'data', 'backups');

async function main() {
    const loadedStudents = await loadJSON(DATA_FILE);

    if (loadedStudents.length > 0) {
        students.length = 0;
        students.push(...loadedStudents);
        logger.log('Students loaded from JSON file:', DATA_FILE);
    } else {
        logger.log('No saved students found. Using default in-memory list.');
    }

    studentEvents.on('student:added', (student) => {
        logger.log('[EVENT] student:added', student);
    });

    studentEvents.on('student:removed', (student) => {
        logger.log('[EVENT] student:removed', student);
    });

    studentEvents.on('student:remove:notFound', (payload) => {
        logger.log('[EVENT] student:remove:notFound', payload);
    });

    studentEvents.on('student:getById', (payload) => {
        logger.log('[EVENT] student:getById', payload);
    });

    studentEvents.on('student:getByGroup', (payload) => {
        logger.log('[EVENT] student:getByGroup', payload);
    });

    studentEvents.on('student:getAll', (payload) => {
        logger.log('[EVENT] student:getAll', payload);
    });

    studentEvents.on('student:averageAge', (payload) => {
        logger.log('[EVENT] student:averageAge', payload);
    });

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

    await saveToJSON(students, DATA_FILE);
    logger.log('Students saved to JSON file:', DATA_FILE);

    const backupManager = new BackupManager({
        getStudents: () => students,
        backupDir: BACKUP_DIR,
        intervalMs: 5000,
    });

    backupManager.on('backup:started', (payload) => {
        logger.log('[EVENT] backup:started', payload);
    });

    backupManager.on('backup:stopped', () => {
        logger.log('[EVENT] backup:stopped');
    });

    backupManager.on('backup:success', ({ filePath, timestamp }) => {
        logger.log('[EVENT] backup:success', { filePath, timestamp });
    });

    backupManager.on('backup:error', (err) => {
        logger.log('[EVENT] backup:error', err.message || err);
    });

    backupManager.start();

    setTimeout(async () => {
        backupManager.stop();

        try {
            await reportBackups(BACKUP_DIR);
        } catch (err) {
            logger.log('Error while generating backup report:', err.message);
        }

        process.exit(0);
    }, 15000);
}

main().catch((err) => {
    console.error('Fatal error in main():', err);
    process.exit(1);
});
