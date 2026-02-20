const fs = require("fs");
const path = require("path");

function repairESMConfig(root) {
  const jestConfigPath = path.join(root, "jest.config.js");

  if (!fs.existsSync(jestConfigPath)) {
    const configContent = `
export default {
  testEnvironment: "node",
  extensionsToTreatAsEsm: [".js"],
  transform: {},
};
`;
    fs.writeFileSync(jestConfigPath, configContent);
    console.log("✅ Created proper ESM jest.config.js");
  } else {
    console.log("⚠ jest.config.js already exists. Skipping creation.");
  }

  const pkgPath = path.join(root, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

  pkg.scripts = pkg.scripts || {};

  pkg.scripts.test =
    "node --experimental-vm-modules node_modules/jest/bin/jest.js";

  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

  console.log("✅ Updated test script for ESM support");
}

module.exports = { repairESMConfig };
