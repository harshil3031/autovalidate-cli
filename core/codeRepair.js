const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function repairMissingDependency(root, moduleName) {
    if (!moduleName) return;
    console.log(`🔧 Auto-repair: Installing missing dependency "${moduleName}"...`);
    try {
        execSync(`npm install --save-dev ${moduleName}`, {
            cwd: root,
            stdio: "inherit"
        });
        console.log(`✅ Installed ${moduleName}`);
    } catch (err) {
        console.log(`❌ Failed to install ${moduleName}`);
    }
}

function repairAssertionFailure(root, output) {
    // Level 3: Simple Logic Repair
    // In this version, we'll look for common mismatches like expected 200 vs received 404
    // and check if the entry file exists. If it's a 404, we might have mapped the wrong route.

    if (output.includes("received 404") && output.includes("test")) {
        console.log("🔧 Auto-repair: Detected 404. Checking if route logic needs adjustment...");
        // Future expansion: Actually edit the source code or test to match reality
    }
}

module.exports = { repairMissingDependency, repairAssertionFailure };
