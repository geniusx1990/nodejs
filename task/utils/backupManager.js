const fs = require('fs').promises;
const path = require('path');
const EventEmitter = require('events');

class BackupManager extends EventEmitter {

    constructor({getStudents, backupDir, intervalMs = 5000}) {
        super();
        this.getStudents = getStudents;
        this.backupDir = backupDir;
        this.intervalMs = intervalMs;

        this._intervalId = null;
        this._pending = false;
        this._pendingIntervals = 0;
    }

    start() {
        if (this._intervalId) {
            return;
        }

        this._intervalId = setInterval(() => {
            this._onInterval();
        }, this.intervalMs);

        this.emit('backup:started', {intervalMs: this.intervalMs});
    }

    stop() {
        if (this._intervalId) {
            clearInterval(this._intervalId);
            this._intervalId = null;
            this.emit('backup:stopped');
        }
    }

    async _onInterval() {
        if (this._pending) {
            this._pendingIntervals += 1;

            if (this._pendingIntervals >= 3) {
                const err = new Error('Backup I/O is stuck for 3 intervals in a row');
                this.emit('backup:error', err);

                this.stop();
            }
            return;
        }

        this._pending = true;
        this._pendingIntervals = 0;

        const students = this.getStudents();
        const timestamp = Date.now();
        const fileName = `students-${timestamp}.backup.json`;
        const filePath = path.join(this.backupDir, fileName);

        try {
            await fs.mkdir(this.backupDir, {recursive: true});
            await fs.writeFile(filePath, JSON.stringify(students, null, 2), 'utf8');

            this.emit('backup:success', {filePath, timestamp});
        } catch (err) {
            this.emit('backup:error', err);
        } finally {
            this._pending = false;
        }
    }
}

module.exports = BackupManager;
