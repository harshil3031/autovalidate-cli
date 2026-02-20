#!/usr/bin/env node

const path = require("path");
const { loadSkills } = require("../core/skillLoader");
const { detectFeature } = require("../core/featureDetector");
const { verifyEnvironment } = require("../core/environmentVerifier");
const { generateApiTest, generateReactTest } = require("../core/testGenerator");
const { runTests } = require("../core/testExecutor");
const { analyzeFailure } = require("../core/failureAnalyzer");
const { createBackup, restoreBackup } = require("../core/backupManager");
const { generateHtmlReport } = require("../core/reportGenerator");

async function main() {
  console.log("🔍 AutoValidate CLI starting...\n");

  const root = process.cwd();
  const sessionBackup = createBackup(root);
  const sessionHistory = [];

  const skills = loadSkills();

  if (!skills.length) {
    console.log("❌ No skills found.");
    return;
  }

  console.log("📦 Loaded Skills:");
  skills.forEach(s => console.log(" -", s.name));
  console.log("");

  const detected = detectFeature(root);
  console.log("🧠 Detected Feature:", detected);

  const selectedSkill = skills.find(s => s.name === detected);

  if (!selectedSkill) {
    console.log("⚠ No matching skill found for this project.");
    return;
  }

  console.log("✅ Using Skill:", selectedSkill.name);
  console.log("📄 Description:", selectedSkill.description);

  const readline = require("readline-sync");
  const useProPattern = true; // Always professional by default now

  console.log("🛑 PRO DX MODE ACTIVE");
  const answer = readline.question("❓ Do you want to generate professional test cases in __tests__ folders now? (y/n): ");
  if (answer.toLowerCase() !== 'y') {
    console.log("✅ Understood. Skipping test generation.");
    return;
  }

  const MAX_ATTEMPTS = 5;
  let attempt = 0;
  let finalSuccess = false;
  let lastRepair = "Initial Run";

  while (attempt < MAX_ATTEMPTS) {
    console.log(`\n🚀 Test Attempt ${attempt + 1}`);

    if (detected === "api-validation" || useProPattern) {
      if (detected !== "react-validation") {
        generateApiTest(root, useProPattern);
      }
    }

    if (detected === "react-validation" || (useProPattern && attempt === 0)) {
      generateReactTest(root, useProPattern);
    }

    const result = runTests(root);

    sessionHistory.push({
      success: result.success,
      output: result.output,
      repair: lastRepair
    });

    if (result.success) {
      console.log("🎉 Validation successful.");
      finalSuccess = true;
      break;
    }

    console.log("\n===== RAW FAILURE OUTPUT =====\n");
    console.log(result.output);
    console.log("\n==============================\n");

    const failure = analyzeFailure(result.output);
    const failureType = typeof failure === "string" ? failure : failure.type;
    console.log("⚠ Failure Type Detected:", failureType);

    if (failureType === "TS_CONFIG_ERROR") {
      lastRepair = "TypeScript Support Installation";
      require("../core/tsRepair").repairTypeScriptJest(root);
    }
    else if (failureType === "ESM_CONFIG_ERROR" || failureType === "CJS_IN_ESM_ERROR") {
      lastRepair = "ESM/CJS Syntax Reconciliation";
      require("../core/tsRepair").repairTypeScriptJest(root);
    }
    else if (failureType === "MISSING_DEPENDENCY") {
      lastRepair = `Auto-installing ${failure.module}`;
      require("../core/codeRepair").repairMissingDependency(root, failure.module);
    }
    else if (failureType === "ASSERTION_FAILURE") {
      lastRepair = "Diagnostic Check for 404/Logic";
      require("../core/codeRepair").repairAssertionFailure(root, result.output);
    }
    else {
      console.log("❌ No repair strategy available.");
      restoreBackup(sessionBackup, root);
      break;
    }

    attempt++;
  }

  generateHtmlReport(root, { success: finalSuccess, attempts: sessionHistory });

  if (!finalSuccess) {
    console.log("\n🛑 Validation incomplete after repair attempts.");
  }
}


main();
