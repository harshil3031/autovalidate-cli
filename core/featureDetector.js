const fs = require("fs");
const path = require("path");

function detectFeature(root) {
  const packageJsonPath = path.join(root, "package.json");

  if (!fs.existsSync(packageJsonPath)) {
    return "unknown";
  }

  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));

  const deps = {
    ...pkg.dependencies,
    ...pkg.devDependencies
  };

  if (deps?.express) {
    return "api-validation";
  }

  if (deps?.jsonwebtoken || deps?.bcrypt) {
    return "authentication-validation";
  }

  if (deps?.react) {
    return "react-validation";
  }

  return "unknown";
}

module.exports = { detectFeature };
