/**
 * Automated PR Test Summary Bot.
 * Calculates execution statistics from test results and updates a sticky comment on the active Pull Request.
 */

import fs from 'fs';
import path from 'path';

const BOT_SIGNATURE = '<!-- PLAYWRIGHT_ENTERPRISE_REPORT_BOT -->';

async function postPRComment() {
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  const prNumber = process.env.PR_NUMBER || process.env.GITHUB_REF?.match(/refs\/pull\/(\d+)\/merge/)?.[1];

  if (!token || !repository || !prNumber) {
    console.log('ℹ️  PR Comment Bot: Skipping (Not a Pull Request or GITHUB_TOKEN missing).');
    return;
  }

  const [owner, repo] = repository.split('/');
  const resultsPath = path.resolve('test-results/results.json');
  let stats = { total: 0, passed: 0, failed: 0, flaky: 0, skipped: 0, durationMs: 0 };

  if (fs.existsSync(resultsPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
      const countTests = (suite) => {
        for (const spec of suite.specs || []) {
          for (const test of spec.tests || []) {
            stats.total++;
            const results = test.results || [];
            if (results.length > 1 && results.some((r) => r.status === 'passed')) {
              stats.flaky++;
              stats.passed++;
            } else if (results.some((r) => r.status === 'passed')) {
              stats.passed++;
            } else if (results.some((r) => r.status === 'failed' || r.status === 'timedOut')) {
              stats.failed++;
            } else {
              stats.skipped++;
            }
          }
        }
        for (const sub of suite.suites || []) countTests(sub);
      };
      (raw.suites || []).forEach(countTests);
      stats.durationMs = raw.stats?.duration || 0;
    } catch (e) {
      console.warn('⚠️ Could not parse results.json:', e.message);
    }
  }

  const durationSec = Math.round(stats.durationMs / 1000);
  const statusBadge = stats.failed > 0 ? '❌ **FAILED**' : '✅ **PASSED**';
  const passRate = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 100;
  const ghPagesUrl = `https://${owner}.github.io/${repo}/`;

  const body = `${BOT_SIGNATURE}
## 🎭 Playwright Enterprise CI/CD Test Results

| Metric | Value |
| :--- | :--- |
| **Pipeline Status** | ${statusBadge} |
| **Total Test Cases** | \`${stats.total}\` |
| **Passed Tests** | ✅ \`${stats.passed}\` (${passRate}%) |
| **Failed Tests** | ❌ \`${stats.failed}\` |
| **Flaky Tests** | ⚠️ \`${stats.flaky}\` |
| **Execution Duration** | ⏱️ \`${durationSec}s\` |
| **Target Commit** | \`${process.env.GITHUB_SHA?.slice(0, 7) || 'HEAD'}\` |

---

### 📊 Interactive Visual Reports
* 🌐 **[View Live Allure Dashboard Report](${ghPagesUrl})**
* 📁 **Download Artifacts:** Traces, screenshots, and videos are available in the **GitHub Actions Artifacts** tab.

*Automated Quality Gate by AutonomousQAOrchestrator*`;

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Playwright-PR-Summary-Bot',
  };

  try {
    // 1. Fetch existing PR comments to check for an existing bot comment
    const listUrl = `https://api.github.com/repos/${owner}/${repo}/issues/${prNumber}/comments`;
    const listRes = await fetch(listUrl, { headers });
    const comments = await listRes.json();

    const existingBotComment = Array.isArray(comments)
      ? comments.find((c) => c.body && c.body.includes(BOT_SIGNATURE))
      : null;

    if (existingBotComment) {
      // Update existing comment
      const updateUrl = `https://api.github.com/repos/${owner}/${repo}/issues/comments/${existingBotComment.id}`;
      await fetch(updateUrl, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ body }),
      });
      console.log(`✅ Updated existing PR test summary comment #${existingBotComment.id}`);
    } else {
      // Create new comment
      await fetch(listUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ body }),
      });
      console.log('✅ Created new PR test summary comment.');
    }
  } catch (err) {
    console.error('❌ Failed to publish PR comment:', err.message);
  }
}

postPRComment();
