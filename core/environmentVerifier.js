const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

function addTestScript(root) {
  const packagePath = path.join(root, "package.json");
  const pkg = JSON.parse(fs.readFileSync(packagePath, "utf-8"));

  if (!pkg.scripts) {
    pkg.scripts = {};
  }

  if (!pkg.scripts.test || pkg.scripts.test === "echo \"Error: no test specified\" && exit 1") {
    pkg.scripts.test = "jest";
    fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2));
    console.log("✅ Added test script to package.json");
  } else {
    console.log("✅ Test script already exists.");
  }
}

function verifyEnvironment(root) {
  const packagePath = path.join(root, "package.json");

  if (!fs.existsSync(packagePath)) {
    console.log("❌ No package.json found. Not a Node project.");
    process.exit(1);
  }

  const pkg = JSON.parse(fs.readFileSync(packagePath, "utf-8"));

  const hasJest =
    pkg.devDependencies?.jest ||
    pkg.dependencies?.jest;

  if (hasJest) {
    console.log("✅ Test runner detected (Jest).");
    addTestScript(root);   // 🔥 CALL HERE
    return;
  }

  console.log("⚠ No test runner found.");
  console.log("Installing Jest...");

  try {
    execSync("npm install --save-dev jest supertest", {
      stdio: "inherit",
      cwd: root
    });

    console.log("✅ Jest installed.");

    addTestScript(root);   // 🔥 CALL HERE

  } catch (err) {
    console.log("❌ Failed to install Jest.");
    process.exit(1);
  }
}

module.exports = { verifyEnvironment };
