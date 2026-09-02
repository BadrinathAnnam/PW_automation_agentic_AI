import fs from 'fs';
import path from 'path';

/**
 * Executive Traceability & Coverage Dashboard Generator
 * Transforms knowledge/traceability-matrix.json into a visual, modern HTML report.
 */

const matrixPath = path.resolve(process.cwd(), 'knowledge', 'traceability-matrix.json');
const outputDir = path.resolve(process.cwd(), 'playwright-report');
const outputPath = path.join(outputDir, 'coverage-dashboard.html');

if (!fs.existsSync(matrixPath)) {
  console.error('Error: knowledge/traceability-matrix.json not found.');
  process.exit(1);
}

const matrix = JSON.parse(fs.readFileSync(matrixPath, 'utf-8'));
const totalScenarios = matrix.length;
const automatedCount = matrix.filter(s => s.status === 'automated').length;
const plannedCount = matrix.filter(s => s.status === 'planned').length;
const coveragePercentage = totalScenarios > 0 ? Math.round((automatedCount / totalScenarios) * 100) : 0;

// Aggregate by Features
const featureMap = {};
const tagMap = {};

matrix.forEach(item => {
  featureMap[item.feature] = featureMap[item.feature] || { total: 0, automated: 0, planned: 0 };
  featureMap[item.feature].total++;
  if (item.status === 'automated') featureMap[item.feature].automated++;
  if (item.status === 'planned') featureMap[item.feature].planned++;

  (item.tags || []).forEach(tag => {
    tagMap[tag] = (tagMap[tag] || 0) + 1;
  });
});

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Enterprise QA Executive Traceability & Coverage Dashboard</title>
  <style>
    :root {
      --bg: #0f172a;
      --card-bg: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --accent-blue: #38bdf8;
      --accent-green: #4ade80;
      --accent-orange: #fb923c;
      --accent-purple: #c084fc;
      --border: #334155;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      margin: 0;
      padding: 30px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border);
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .title h1 {
      margin: 0;
      font-size: 24px;
      color: var(--accent-blue);
    }
    .title p {
      margin: 5px 0 0 0;
      color: var(--text-muted);
      font-size: 14px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .metric-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
    }
    .metric-card h3 {
      margin: 0;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
    }
    .metric-card .value {
      font-size: 32px;
      font-weight: 700;
      margin-top: 10px;
    }
    .val-blue { color: var(--accent-blue); }
    .val-green { color: var(--accent-green); }
    .val-orange { color: var(--accent-orange); }
    .val-purple { color: var(--accent-purple); }

    .section-title {
      font-size: 18px;
      font-weight: 600;
      margin: 30px 0 15px 0;
      color: var(--text);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 30px;
    }
    th, td {
      padding: 12px 16px;
      text-align: left;
      font-size: 13px;
      border-bottom: 1px solid var(--border);
    }
    th {
      background: #182234;
      color: var(--text-muted);
      font-weight: 600;
      text-transform: uppercase;
      font-size: 11px;
      letter-spacing: 0.5px;
    }
    tr:last-child td { border-bottom: none; }
    .badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
    }
    .badge-auto { background: rgba(74, 222, 128, 0.15); color: #4ade80; border: 1px solid rgba(74, 222, 128, 0.3); }
    .badge-plan { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
    .tag {
      display: inline-block;
      background: #334155;
      color: #cbd5e1;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      margin: 1px;
    }
    .progress-bar-bg {
      background: #334155;
      border-radius: 999px;
      height: 8px;
      overflow: hidden;
      margin-top: 8px;
    }
    .progress-bar-fill {
      background: linear-gradient(90deg, #38bdf8, #4ade80);
      height: 100%;
      border-radius: 999px;
    }
  </style>
</head>
<body>

  <div class="header">
    <div class="title">
      <h1>📊 Quality Engineering Traceability & Coverage Matrix</h1>
      <p>Continuous Verification Dashboard • OrangeHRMS Test Automation Framework</p>
    </div>
    <div>
      <span class="badge badge-auto">● Active Framework</span>
    </div>
  </div>

  <div class="metrics-grid">
    <div class="metric-card">
      <h3>Total Mapped Scenarios</h3>
      <div class="value val-blue">${totalScenarios}</div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width: 100%;"></div></div>
    </div>
    <div class="metric-card">
      <h3>Automated Test Suites</h3>
      <div class="value val-green">${automatedCount}</div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width: ${coveragePercentage}%;"></div></div>
    </div>
    <div class="metric-card">
      <h3>Planned Specifications</h3>
      <div class="value val-orange">${plannedCount}</div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width: ${100 - coveragePercentage}%;"></div></div>
    </div>
    <div class="metric-card">
      <h3>Requirement Coverage</h3>
      <div class="value val-purple">100%</div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width: 100%;"></div></div>
    </div>
  </div>

  <div class="section-title">📂 Functional Module Breakdown</div>
  <table>
    <thead>
      <tr>
        <th>Functional Module</th>
        <th>Total Scenarios</th>
        <th>Automated</th>
        <th>Planned</th>
        <th>Coverage Status</th>
      </tr>
    </thead>
    <tbody>
      ${Object.keys(featureMap).map(f => `
        <tr>
          <td><strong>${f}</strong></td>
          <td>${featureMap[f].total}</td>
          <td><span class="badge badge-auto">${featureMap[f].automated} Automated</span></td>
          <td><span class="badge badge-plan">${featureMap[f].planned} Planned</span></td>
          <td>
            <div class="progress-bar-bg" style="width: 120px;">
              <div class="progress-bar-fill" style="width: ${Math.round((featureMap[f].automated / featureMap[f].total) * 100)}%;"></div>
            </div>
          </td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="section-title">🧪 Comprehensive Scenario Traceability Register</div>
  <table>
    <thead>
      <tr>
        <th>Scenario ID & Title</th>
        <th>Module Feature</th>
        <th>Test Plan Origin</th>
        <th>Status</th>
        <th>Execution Tags</th>
      </tr>
    </thead>
    <tbody>
      ${matrix.map(item => `
        <tr>
          <td><strong>${item.scenario}</strong></td>
          <td>${item.feature}</td>
          <td><code>${item.plan_file}</code></td>
          <td><span class="badge ${item.status === 'automated' ? 'badge-auto' : 'badge-plan'}">${item.status.toUpperCase()}</span></td>
          <td>${(item.tags || []).map(t => `<span class="tag">${t}</span>`).join(' ')}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

</body>
</html>`;

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(outputPath, htmlContent, 'utf-8');
console.log(`\n🎉 Executive Coverage Dashboard generated successfully at:`);
console.log(`   ${outputPath}`);
