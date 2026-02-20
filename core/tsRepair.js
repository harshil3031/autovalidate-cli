const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function repairTypeScriptJest(root) {
  const isReact = fs.existsSync(path.join(root, "src/App.tsx")) || fs.existsSync(path.join(root, "src/App.jsx"));

  console.log(`🔧 Installing ts-jest and ${isReact ? 'React' : 'TypeScript'} support...`);

  const packages = [
    "ts-jest",
    "@types/jest",
    "typescript",
    "jest"
  ];

  if (isReact) {
    packages.push("jest-environment-jsdom", "@testing-library/jest-dom");
  }

  execSync(`npm install --save-dev ${packages.join(" ")}`, {
    cwd: root,
    stdio: "inherit"
  });

  const pkgPath = path.join(root, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
  const isESM = pkg.type === "module";

  const jestConfigPath = path.join(root, "jest.config.js");

  const configContent = `
/** @type {import('ts-jest').JestConfigWithTsJest} */
${isESM ? 'export default' : 'module.exports ='} {
  preset: 'ts-jest',
  testEnvironment: '${isReact ? 'jsdom' : 'node'}',
  transform: {
    '^.+\\\\.tsx?$': ['ts-jest', {
      useESM: ${isESM},
    }],
  },
  extensionsToTreatAsEsm: ${isESM ? "['.ts', '.tsx']" : "[]"},
  moduleNameMapper: {
    '^(\\\\.{1,2}/.*)\\\\.js$': '$1',
  },
};
`;

  fs.writeFileSync(jestConfigPath, configContent);
  console.log(`✅ Configured Jest for TypeScript + ${isReact ? 'React (jsdom)' : 'Node'} (${isESM ? 'ESM' : 'CJS'})`);
}

module.exports = { repairTypeScriptJest };
