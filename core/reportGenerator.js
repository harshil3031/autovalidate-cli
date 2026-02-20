const fs = require("fs");
const path = require("path");

function generateHtmlReport(root, results) {
  const reportPath = path.join(root, "autovalidate-report.html");

  const statusColor = results.success ? "#10b981" : "#ef4444";
  const statusText = results.success ? "PASSED" : "FAILED";

  // Calculate Security Score from the last attempt
  const lastAttempt = results.attempts[results.attempts.length - 1];
  const securityTests = (lastAttempt.output.match(/\[SECURITY\]/g) || []).length;
  const securityPasses = (lastAttempt.output.match(/✓.*\[SECURITY\]/g) || []).length;
  const securityScore = securityTests > 0 ? Math.round((securityPasses / securityTests) * 100) : 100;

  const rows = results.attempts.map((a, i) => `
    <div class="attempt ${a.success ? 'success' : 'failure'}">
      <h3>Attempt ${i + 1} - ${a.success ? 'Success' : 'Failure'}</h3>
      <p><strong>Repair Applied:</strong> ${a.repair || "None"}</p>
      <pre>${a.output || "No output"}</pre>
    </div>
  `).join("");

  const html = `
<!DOCTYPE html>
<html>
<head>
  <title>AutoValidate Report</title>
  <style>
    body { font-family: -apple-system, system-ui, sans-serif; line-height: 1.5; color: #374151; max-width: 900px; margin: 40px auto; padding: 0 20px; background: #f9fafb; }
    .header { background: white; padding: 32px; border-radius: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); margin-bottom: 24px; text-align: center; }
    .status { display: inline-block; padding: 6px 16px; border-radius: 9999px; color: white; font-weight: bold; font-size: 0.875rem; background: ${statusColor}; margin-bottom: 16px; }
    .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 24px; }
    .stat-card { background: #f3f4f6; padding: 16px; border-radius: 12px; }
    .stat-value { font-size: 1.5rem; font-weight: bold; color: #111827; }
    .stat-label { font-size: 0.75rem; text-transform: uppercase; color: #6b7280; }
    .attempt { background: white; padding: 24px; border-radius: 16px; border-left: 8px solid; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .attempt.success { border-color: #10b981; }
    .attempt.failure { border-color: #ef4444; }
    pre { background: #111827; color: #10b981; padding: 20px; border-radius: 12px; overflow-x: auto; font-size: 0.8rem; font-family: 'Fira Code', monospace; }
    h1 { margin: 0; color: #111827; }
  </style>
</head>
<body>
  <div class="header">
    <div class="status">${statusText}</div>
    <h1>AutoValidate Summary</h1>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${results.attempts.length}</div>
        <div class="stat-label">Total Attempts</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: ${securityScore > 80 ? '#10b981' : '#f59e0b'}">${securityScore}%</div>
        <div class="stat-label">Security Health Score</div>
      </div>
    </div>
  </div>
  ${rows}
</body>
</html>
  `;

  fs.writeFileSync(reportPath, html);
  console.log(`\n📊 Visual report generated: ${reportPath}`);
}

module.exports = { generateHtmlReport };
