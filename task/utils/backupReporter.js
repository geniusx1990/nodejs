const fs = require('fs').promises;
const path = require('path');

async function reportBackups(backupDir) {
    const files = await fs.readdir(backupDir);

    const backupFiles = files.filter((name) => name.endsWith('.backup.json'));

    if (backupFiles.length === 0) {
        console.log('No backup files found.');
        return;
    }

    const fileReadPromises = backupFiles.map(async (fileName) => {
        const fullPath = path.join(backupDir, fileName);
        const content = await fs.readFile(fullPath, 'utf8');

        let students = [];
        if (content.trim() !== '') {
            students = JSON.parse(content);
        }

        const match = fileName.match(/^students-(\d+)\.backup\.json$/);
        const timestamp = match ? Number(match[1]) : null;

        return {
            fileName,
            fullPath,
            students,
            timestamp,
        };
    });

    const fileData = await Promise.all(fileReadPromises);

    const totalFiles = fileData.length;

    const filesWithTimestamp = fileData.filter((f) => typeof f.timestamp === 'number');
    let latestFile = null;
    if (filesWithTimestamp.length > 0) {
        latestFile = filesWithTimestamp.reduce((latest, current) => {
            if (!latest || current.timestamp > latest.timestamp) return current;
            return latest;
        }, null);
    }

    const countsById = new Map();
    let totalStudentsEntries = 0;

    for (const file of fileData) {
        for (const student of file.students) {
            const prev = countsById.get(student.id) || 0;
            countsById.set(student.id, prev + 1);
            totalStudentsEntries += 1;
        }
    }

    const groupedStudents = Array.from(countsById.entries()).map(([id, amount]) => ({
        id,
        amount,
    }));

    const averageStudentsPerFile = fileData.reduce(
        (acc, f) => acc + f.students.length,
        0
    ) / totalFiles;

    console.log('=== Backup report ===');
    console.log('Total backup files:', totalFiles);

    if (latestFile) {
        const readableDate = new Date(latestFile.timestamp);
        console.log('Latest backup file:', latestFile.fileName);
        console.log('Latest backup time:', readableDate.toISOString());
    } else {
        console.log('Latest backup file: unknown (no timestamp parsed)');
    }

    console.log('Grouped students by id (amount of occurrences across backups):');
    console.log(JSON.stringify(groupedStudents, null, 2));

    console.log('Average amount of students in a backup file:', averageStudentsPerFile);
}

module.exports = {
    reportBackups,
};
