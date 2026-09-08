/**
 * Enterprise CI/CD Real-Time Notification Dispatcher.
 * Automatically publishes execution summaries to Slack, Discord, or Microsoft Teams webhooks.
 */

import fs from 'fs';
import path from 'path';

async function sendNotification() {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL || process.env.DISCORD_WEBHOOK_URL || process.env.TEAMS_WEBHOOK_URL;
  if (!webhookUrl) {
    console.log('ℹ️  No CI Webhook URL provided (SLACK_WEBHOOK_URL / DISCORD_WEBHOOK_URL / TEAMS_WEBHOOK_URL). Skipping notification.');
    return;
  }

  const resultsPath = path.resolve('test-results/results.json');
  let summary = { total: 0, passed: 0, failed: 0, skipped: 0, durationMs: 0 };

  if (fs.existsSync(resultsPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
      const suites = raw.suites || [];
      const countTests = (suite) => {
        for (const spec of suite.specs || []) {
          for (const test of spec.tests || []) {
            summary.total++;
            const status = test.status || (test.results && test.results[0] && test.results[0].status);
            if (status === 'expected' || status === 'passed') summary.passed++;
            else if (status === 'unexpected' || status === 'failed') summary.failed++;
            else summary.skipped++;
          }
        }
        for (const sub of suite.suites || []) countTests(sub);
      };
      suites.forEach(countTests);
      summary.durationMs = raw.stats?.duration || 0;
    } catch (e) {
      console.warn('⚠️ Could not parse results.json:', e.message);
    }
  }

  const statusEmoji = summary.failed > 0 ? '❌' : '✅';
  const statusText = summary.failed > 0 ? 'FAILED' : 'PASSED';
  const durationSec = Math.round(summary.durationMs / 1000);

  const payload = {
    text: `${statusEmoji} *Playwright CI/CD Pipeline ${statusText}* on branch \`${process.env.GITHUB_REF_NAME || 'local'}\``,
    attachments: [
      {
        color: summary.failed > 0 ? '#ff0000' : '#36a64f',
        fields: [
          { title: 'Total Tests', value: `${summary.total}`, short: true },
          { title: 'Passed', value: `✅ ${summary.passed}`, short: true },
          { title: 'Failed', value: `❌ ${summary.failed}`, short: true },
          { title: 'Duration', value: `${durationSec}s`, short: true },
          { title: 'Commit', value: `${process.env.GITHUB_SHA?.slice(0, 7) || 'N/A'}`, short: true },
          { title: 'Triggered By', value: `${process.env.GITHUB_ACTOR || 'Developer'}`, short: true },
        ],
        footer: 'Playwright Enterprise QA Orchestrator',
        ts: Math.floor(Date.now() / 1000),
      },
    ],
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    console.log(`✅ Notification dispatched successfully. HTTP Status: ${response.status}`);
  } catch (err) {
    console.error('❌ Failed to dispatch notification webhook:', err.message);
  }
}

sendNotification();
