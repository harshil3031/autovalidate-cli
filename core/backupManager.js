const fs = require("fs");
const path = require("path");

const BACKUP_DIR = ".autovalidate_backups";

function createBackup(root) {
    if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(path.join(root, BACKUP_DIR));
    }

    const filesToBackup = ["package.json", "jest.config.js"];
    const timestamp = Date.now();
    const sessionDir = path.join(root, BACKUP_DIR, `session_${timestamp}`);

    fs.mkdirSync(sessionDir);

    filesToBackup.forEach(file => {
        const src = path.join(root, file);
        if (fs.existsSync(src)) {
            fs.copyFileSync(src, path.join(sessionDir, file));
        }
    });

    return sessionDir;
}

function restoreBackup(sessionDir, root) {
    const files = fs.readdirSync(sessionDir);
    files.forEach(file => {
        fs.copyFileSync(path.join(sessionDir, file), path.join(root, file));
    });
    console.log("⏪ Rollback complete. Files restored to original state.");
}

module.exports = { createBackup, restoreBackup };
