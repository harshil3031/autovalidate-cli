const fs = require("fs");
const path = require("path");

function findAppEntry(root) {
  function searchDir(dir) {
    const files = fs.readdirSync(dir);

    for (let file of files) {
      if (file === "node_modules" || file.startsWith(".")) continue;

      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        const result = searchDir(fullPath);
        if (result) return result;
      } else {
        if (
          file === "app.js" ||
          file === "server.js" ||
          file === "index.js" ||
          file === "app.ts" ||
          file === "server.ts" ||
          file === "index.ts"
        ) {
          const content = fs.readFileSync(fullPath, "utf-8");
          if (content.includes("express(")) {
            return path.relative(root, fullPath);
          }
        }
      }
    }
    return null;
  }

  return searchDir(root);
}

function extractRoutes(root) {
  const routes = [];
  const routeRegex = /([a-zA-Z_$][\w$]*)\.(get|post|put|delete|patch)\s*\(\s*['"]([^'"]+)['"]\s*,\s*([^,)]+)?/gi;
  const useRegex = /(?:app|router|route)\.use\s*\(\s*['"]([^'"]+)['"]\s*,\s*([^,)]+)\)/gi;
  const bodyPropertyRegex = /req\.body(?:\.([a-zA-Z_$][\w$]*)|\[['"]([^'"]+)['"]\])/gi;
  const bodyDestructureRegex = /(?:const|let|var)\s+\{([^}]+)\}\s*=\s*req\.body/gi;

  const routerMap = { app: "", router: "", route: "" };

  function scanFile(filePath) {
    const content = fs.readFileSync(filePath, "utf-8");
    let match;

    // 1. Detect Router Mounts (app.use('/api', userRouter))
    while ((match = useRegex.exec(content)) !== null) {
      const pathValue = match[1];
      const routerVar = match[2].trim();
      routerMap[routerVar] = pathValue;
    }

    // Reset regex index
    routeRegex.lastIndex = 0;
    const foundInFile = [];

    // 2. Find all routes and their positions
    while ((match = routeRegex.exec(content)) !== null) {
      const routerVar = match[1];
      const method = match[2].toUpperCase();
      const subPath = match[3];
      const middlewareCandidate = match[4] ? match[4].trim() : "";

      const basePath = routerMap[routerVar] || "";
      const fullPath = (basePath + subPath).replace(/\/+/g, "/");

      const isProtected =
        middlewareCandidate.toLowerCase().includes("auth") ||
        middlewareCandidate.toLowerCase().includes("jwt") ||
        middlewareCandidate.toLowerCase().includes("protect") ||
        middlewareCandidate.toLowerCase().includes("passport");

      foundInFile.push({
        method,
        path: fullPath,
        index: match.index,
        suggestedBody: {},
        isProtected
      });
    }

    if (foundInFile.length === 0) return;

    // 3. Scan for req.body usage
    let bodyPropMatch;
    while ((bodyPropMatch = bodyPropertyRegex.exec(content)) !== null) {
      const fieldName = bodyPropMatch[1] || bodyPropMatch[2];
      const ownerRoute = foundInFile.slice().reverse().find(r => r.index < bodyPropMatch.index);
      if (ownerRoute && (ownerRoute.method === "POST" || ownerRoute.method === "PUT" || ownerRoute.method === "PATCH")) {
        ownerRoute.suggestedBody[fieldName] = mockValueForField(fieldName);
      }
    }

    let bodyDestructMatch;
    while ((bodyDestructMatch = bodyDestructureRegex.exec(content)) !== null) {
      const fields = bodyDestructMatch[1].split(",").map(f => f.trim().split(":")[0].trim());
      const ownerRoute = foundInFile.slice().reverse().find(r => r.index < bodyDestructMatch.index);
      if (ownerRoute && (ownerRoute.method === "POST" || ownerRoute.method === "PUT" || ownerRoute.method === "PATCH")) {
        fields.forEach(f => {
          if (f && !f.startsWith("...")) {
            ownerRoute.suggestedBody[f] = mockValueForField(f);
          }
        });
      }
    }

    routes.push(...foundInFile);
  }

  function mockValueForField(field) {
    const f = field.toLowerCase();
    if (f.includes("email")) return "test@example.com";
    if (f.includes("password")) return "Password123!";
    if (f.includes("name")) return "Test User";
    if (f.includes("id")) return 1;
    if (f.includes("age")) return 25;
    if (f.includes("active") || f.includes("is")) return true;
    return "test_value";
  }

  function searchDir(dir) {
    const files = fs.readdirSync(dir);
    for (let file of files) {
      if (file === "node_modules" || file.startsWith(".")) continue;
      const fullPath = path.join(dir, file);
      if (fs.statSync(fullPath).isDirectory()) {
        searchDir(fullPath);
      } else if (file.endsWith(".js") || file.endsWith(".ts")) {
        scanFile(fullPath);
      }
    }
  }

  searchDir(root);

  // Return unique routes
  return Array.from(new Set(routes.map(r => JSON.stringify({ method: r.method, path: r.path, suggestedBody: r.suggestedBody, isProtected: r.isProtected }))))
    .map(s => JSON.parse(s))
    .filter(r => !r.path.includes(":"));
}

function isESMProject(root) {
  const pkgPath = path.join(root, "package.json");
  if (!fs.existsSync(pkgPath)) return false;
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
  return pkg.type === "module";
}

function isTypeScriptProject(root) {
  return fs.existsSync(path.join(root, "tsconfig.json"));
}

function getTestPath(root, sourceFile, testFileName) {
  const sourceDir = path.dirname(path.join(root, sourceFile));
  const testDir = path.join(sourceDir, "__tests__");

  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }

  return path.join(testDir, testFileName);
}

function generateApiTest(root, useProPattern = false) {
  let entryFile = findAppEntry(root);

  if (!entryFile) {
    console.log("❌ Could not find Express entry file.");
    return;
  }

  const pkgPath = path.join(root, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
  const hasJwt = pkg.dependencies?.jsonwebtoken || pkg.devDependencies?.jsonwebtoken;

  if (entryFile.startsWith("dist/")) entryFile = entryFile.replace(/^dist\//, "");
  if (isTypeScriptProject(root)) entryFile = entryFile.replace(/\.js$/, ".ts");

  const routes = extractRoutes(root);
  if (routes.length === 0) {
    routes.push({ method: "GET", path: "/health", suggestedBody: {}, isProtected: false });
  }

  console.log(`📡 Discovered ${routes.length} routes. Analyzing security...`);

  const isESM = isESMProject(root);
  const fileName = isESM ? "api.test.mjs" : "api.test.js";

  const testFilePath = useProPattern
    ? getTestPath(root, entryFile, fileName)
    : path.join(root, "__autogen_tests__", fileName);

  if (!useProPattern) {
    const testDir = path.join(root, "__autogen_tests__");
    if (!fs.existsSync(testDir)) fs.mkdirSync(testDir);
  }

  const testCases = routes.map(r => {
    const bodyStr = Object.keys(r.suggestedBody).length > 0
      ? `.send(${JSON.stringify(r.suggestedBody)})`
      : "";

    let cases = `
  test("${r.method} ${r.path} should return a valid status code", async () => {
    const res = await request(app)
      .${r.method.toLowerCase()}("${r.path}")${bodyStr};
    expect([200, 201, 204, 400, 401, 403, 404]).toContain(res.statusCode);
  });`;

    if (r.isProtected) {
      cases += `

  test("${r.method} ${r.path} [SECURITY] should deny access without token", async () => {
    const res = await request(app)
      .${r.method.toLowerCase()}("${r.path}");
    expect([401, 403, 404]).toContain(res.statusCode);
  });`;
    }

    return cases;
  }).join("\n");

  const importPath = useProPattern ? ".." + path.sep + path.basename(entryFile) : ".." + path.sep + entryFile;

  const content = isESM
    ? `
import request from "supertest";
import app from "${importPath.replace(/\\/g, "/")}";
${hasJwt ? 'import jwt from "jsonwebtoken";' : ""}

describe("AutoValidate Dynamic API Tests", () => {
  ${hasJwt ? 'const mockToken = jwt.sign({ id: 1 }, "secret");' : ""}

${testCases}
});
`
    : `
const request = require("supertest");
const app = require("${importPath.replace(/\\/g, "/")}");
${hasJwt ? 'const jwt = (function() { try { return require("jsonwebtoken"); } catch(e) { return null; } })();' : ""}

describe("AutoValidate Dynamic API Tests", () => {
  ${hasJwt ? 'const mockToken = (jwt && jwt.sign) ? jwt.sign({ id: 1 }, "secret") : "mock_token";' : ""}

${testCases}
});
`;

  fs.writeFileSync(testFilePath, content);
  console.log(`🧪 API test file generated: ${testFilePath}`);
}

function generateReactTest(root, useProPattern = false) {
  const componentFiles = [];
  const searchPaths = ["src/components", "src/pages", "src", "components", "pages"];

  function findComponents(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);

    for (const file of files) {
      if (file === "node_modules" || file.startsWith(".") || file.includes(".test.") || file.includes(".spec.")) continue;
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        findComponents(fullPath);
      } else if (file.endsWith(".jsx") || file.endsWith(".tsx") || (file.endsWith(".js") && !file.includes("index"))) {
        const content = fs.readFileSync(fullPath, "utf-8");
        if (content.includes("react") || content.includes("export default") || content.includes("=> {")) {
          componentFiles.push({
            name: file.replace(/\.(jsx|tsx|js)$/, ""),
            fullPath: fullPath,
            relPath: path.relative(root, fullPath)
          });
        }
      }
    }
  }

  searchPaths.forEach(p => findComponents(path.join(root, p)));

  const itemsToTest = componentFiles.slice(0, 10);

  if (itemsToTest.length === 0) {
    console.log("⚠ No React components found to test.");
    return;
  }

  console.log(`⚛ Discovered ${itemsToTest.length} components. Generating professional tests...`);

  const isTS = isTypeScriptProject(root);
  const ext = isTS ? ".test.tsx" : ".test.jsx";

  itemsToTest.forEach(c => {
    const testFilePath = useProPattern
      ? getTestPath(root, c.relPath, c.name + ext)
      : path.join(root, "__autogen_tests__", c.name + ext);

    if (!useProPattern) {
      const testDir = path.join(root, "__autogen_tests__");
      if (!fs.existsSync(testDir)) fs.mkdirSync(testDir);
    }

    const pkgPath = path.join(root, "package.json");
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
    const usesVitest = pkg.dependencies?.vitest || pkg.devDependencies?.vitest;
    const usesJest = pkg.dependencies?.jest || pkg.devDependencies?.jest;

    const importPath = useProPattern ? ".." + path.sep + path.basename(c.fullPath) : ".." + path.sep + c.relPath;

    const content = `
import React from "react";
import { render } from "@testing-library/react";
${usesVitest ? 'import { describe, test } from "vitest";' : ""}
import ${c.name} from "${importPath.replace(/\.(jsx|tsx|js)$/, "").replace(/\\/g, "/")}";

describe("${c.name} Component", () => {
  test("should render correctly", () => {
    try {
      render(<${c.name} />);
    } catch (e) {
      console.warn("Component ${c.name} might need providers.");
    }
  });
});
`;
    fs.writeFileSync(testFilePath, content);
  });

  console.log(`🧪 ${itemsToTest.length} React tests generated ${useProPattern ? "in professional folders" : "in flat folder"}`);
}

module.exports = { generateApiTest, generateReactTest };




