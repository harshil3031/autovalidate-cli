function analyzeFailure(output) {
  if (!output) return { type: "UNKNOWN" };

  const lower = output.toLowerCase();

  // 1. Environmental Issues (Highest Priority)
  if (lower.includes("cannot find module") || lower.includes("module not found")) {
    const match = output.match(/(?:cannot find module|module not found) ['"]([^'"]+)['"]/i);
    return { type: "MISSING_DEPENDENCY", module: match ? match[1] : null };
  }

  // 2. Specific Configuration Failures (Instead of matching filenames)
  if (lower.includes("jest-config") || lower.includes("ts-jest") || lower.includes("not found a transformer") || lower.includes("cannot find type definition")) {
    return { type: "TS_CONFIG_ERROR" };
  }

  if (lower.includes("cannot use import statement") || lower.includes("unexpected token")) {
    return { type: "ESM_CONFIG_ERROR" };
  }

  if (lower.includes("require is not defined") ||
    lower.includes("module is not defined") ||
    lower.includes("vitest cannot be imported")) {
    return { type: "CJS_IN_ESM_ERROR" };
  }

  // 3. Logic Failures
  if (lower.includes("expected") && (lower.includes("received") || lower.includes("tocontain"))) {
    return { type: "ASSERTION_FAILURE" };
  }

  return { type: "UNKNOWN" };
}


module.exports = { analyzeFailure };
