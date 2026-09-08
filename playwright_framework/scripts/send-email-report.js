/**
 * Enterprise Email Report & Test Alert Dispatcher.
 * Formats a rich HTML email with KPI metrics, status cards, and links, then delivers via SMTP.
 */

import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';

async function sendEmailReport() {
  const smtpHost = process.env.MAIL_SERVER || process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.MAIL_PORT || process.env.SMTP_PORT) || 465;
  const smtpUser = process.env.MAIL_USERNAME || process.env.SMTP_USER || 'srnbadri@gmail.com';
  const smtpPass = process.env.MAIL_PASSWORD || process.env.SMTP_PASS;
  const recipients = process.env.MAIL_RECIPIENTS || process.env.MAIL_TO || 'srnbadri@gmail.com';

  if (!smtpHost || !smtpUser || !smtpPass || !recipients) {
    console.log('ℹ️  Email Alert Dispatcher: Skipping (SMTP password not provided in environment).');
    return;
  }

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
  const isSuccess = stats.failed === 0;
  const statusColor = isSuccess ? '#10B981' : '#EF4444';
  const statusText = isSuccess ? 'PASSED' : 'FAILED';
  const passRate = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 100;
  const repoName = process.env.GITHUB_REPOSITORY || 'OrangeHRMS-Playwright-Framework';
  const branchName = process.env.GITHUB_REF_NAME || 'main';
  const commitSha = process.env.GITHUB_SHA?.slice(0, 7) || 'HEAD';
  const ghPagesUrl = process.env.GITHUB_REPOSITORY 
    ? `https://${process.env.GITHUB_REPOSITORY.split('/')[0]}.github.io/${process.env.GITHUB_REPOSITORY.split('/')[1]}/`
    : 'http://localhost:8080';

  const htmlContent = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f3f4f6; margin: 0; padding: 20px; }
      .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
      .header { background: linear-gradient(135deg, #1E293B 0%, #0F172A 100%); color: #ffffff; padding: 24px; text-align: center; }
      .header h1 { margin: 0 0 8px 0; font-size: 22px; }
      .status-badge { display: inline-block; padding: 6px 16px; border-radius: 9999px; font-weight: bold; font-size: 14px; background: ${statusColor}; color: white; margin-top: 8px; }
      .content { padding: 24px; }
      .metrics-grid { display: table; width: 100%; margin-bottom: 24px; }
      .metric-box { display: table-cell; width: 25%; text-align: center; padding: 12px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; }
      .metric-num { font-size: 20px; font-weight: bold; color: #1e293b; }
      .metric-label { font-size: 11px; text-transform: uppercase; color: #64748b; margin-top: 4px; }
      .details-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
      .details-table td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
      .details-table td:first-child { color: #64748b; font-weight: 500; }
      .details-table td:last-child { text-align: right; color: #1e293b; font-weight: 600; }
      .cta-button { display: block; text-align: center; background: #3B82F6; color: #ffffff; text-decoration: none; padding: 14px 20px; border-radius: 8px; font-weight: bold; margin-top: 20px; }
      .footer { text-align: center; padding: 16px; font-size: 12px; color: #94a3b8; background: #f8fafc; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>🎭 Playwright Automated Test Report</h1>
        <div>Daily Automated Regression Run (9:00 AM IST)</div>
        <div class="status-badge">${statusText} (${passRate}% Pass Rate)</div>
      </div>
      <div class="content">
        <div class="metrics-grid">
          <div class="metric-box">
            <div class="metric-num">${stats.total}</div>
            <div class="metric-label">Total Tests</div>
          </div>
          <div class="metric-box" style="margin-left: 8px;">
            <div class="metric-num" style="color: #10b981;">${stats.passed}</div>
            <div class="metric-label">Passed</div>
          </div>
          <div class="metric-box" style="margin-left: 8px;">
            <div class="metric-num" style="color: #ef4444;">${stats.failed}</div>
            <div class="metric-label">Failed</div>
          </div>
          <div class="metric-box" style="margin-left: 8px;">
            <div class="metric-num" style="color: #f59e0b;">${stats.flaky}</div>
            <div class="metric-label">Flaky</div>
          </div>
        </div>

        <table class="details-table">
          <tr>
            <td>Repository</td>
            <td>${repoName}</td>
          </tr>
          <tr>
            <td>Branch</td>
            <td><code>${branchName}</code></td>
          </tr>
          <tr>
            <td>Commit SHA</td>
            <td><code>${commitSha}</code></td>
          </tr>
          <tr>
            <td>Execution Duration</td>
            <td>${durationSec}s</td>
          </tr>
          <tr>
            <td>Trigger Time</td>
            <td>${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</td>
          </tr>
        </table>

        <a href="${ghPagesUrl}" class="cta-button" target="_blank">🌐 View Interactive Allure Report</a>
      </div>
      <div class="footer">
        Automated Enterprise QA Pipeline by AutonomousQAOrchestrator
      </div>
    </div>
  </body>
  </html>
  `;

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465, // true for 465, false for other ports (587, etc.)
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const mailOptions = {
    from: `"Playwright Enterprise QA" <${smtpUser}>`,
    to: recipients,
    subject: `🎭 [Test Automation ${statusText}] ${repoName} (${branchName}) - ${passRate}% Passed`,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email report successfully delivered to ${recipients}. MessageId: ${info.messageId}`);
  } catch (error) {
    console.error('❌ Failed to send email report:', error.message);
  }
}

sendEmailReport();
