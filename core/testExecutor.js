const { spawnSync } = require("child_process");

function runTests(root) {
  const result = spawnSync("npm", [
    "test",
    "--",
    "--runInBand",
    "--testPathIgnorePatterns", ".autovalidate_backups"
  ], {
    cwd: root,
    encoding: "utf-8"
  });

  const combinedOutput =
    (result.stdout || "") + "\n" + (result.stderr || "");

  if (result.status === 0) {
    console.log("✅ Tests Passed");
    return { success: true, output: combinedOutput };
  } else {
    console.log("❌ Tests Failed");
    return { success: false, output: combinedOutput };
  }
}

module.exports = { runTests };
