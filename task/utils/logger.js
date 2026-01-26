const os = require("os");

class Logger {
    #isVerboseModeEnabled = false;
    #isQuietModeEnabled = false;

    constructor(verbose = false, quiet = false) {
        this.#isVerboseModeEnabled = verbose;
        this.#isQuietModeEnabled = quiet;
    }

    log(...data) {
        if (this.#isQuietModeEnabled) {
            return;
        }

        if (this.#isVerboseModeEnabled) {
            const timestamp = new Date().toISOString();
            const platform = os.platform();
            const totalMem = os.totalmem();
            const freeMem = os.freemem();
            const cpuInfo = os.cpus();
            const cpuModel = cpuInfo && cpuInfo.length > 0 ? cpuInfo[0].model : "Unknown";

            console.log(`[${timestamp}]`, ...data);
            console.log("System info:");
            console.log("  Platform:", platform);
            console.log("  Total memory:", totalMem);
            console.log("  Free memory:", freeMem);
            console.log("  CPU:", cpuModel);
            return;
        }

        console.log(...data);
    }
}

function createLoggerFromCLIArgs() {
    const args = process.argv.slice(2);

    const verbose = args.includes("--verbose");
    const quiet = args.includes("--quiet");

    return new Logger(verbose, quiet);
}

module.exports = {
    Logger,
    createLoggerFromCLIArgs
};
