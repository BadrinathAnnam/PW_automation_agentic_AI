import fs from 'fs';
import path from 'path';

/**
 * Deterministic Test Plan Schema Validator
 * Enforces the strict 4-part schema defined in TestPlanAgent.md:
 * 1. Category & Tags
 * 2. Pre-Conditions
 * 3. Scenario (Gherkin)
 * 4. Expected Outcome
 */

const testPlansDir = path.resolve(process.cwd(), 'test-plans');
if (!fs.existsSync(testPlansDir)) {
  console.log('No test-plans directory found.');
  process.exit(0);
}

const files = fs.readdirSync(testPlansDir).filter(f => f.endsWith('.md'));
let totalScenarios = 0;
let failedScenarios = 0;

for (const file of files) {
  const filePath = path.join(testPlansDir, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // Split by testcase header
  const tcBlocks = content.split(/^### `TC-/m).slice(1);
  
  console.log(`\n📄 Validating ${file} (${tcBlocks.length} scenarios found)...`);

  tcBlocks.forEach((block, idx) => {
    totalScenarios++;
    const fullBlock = '### `TC-' + block;
    const tcIdMatch = fullBlock.match(/### `(TC-[A-Z0-9-]+)`/);
    const tcId = tcIdMatch ? tcIdMatch[1] : `Scenario #${idx + 1}`;

    const hasCategory = /- \*\*1\. Category & Tags:\*\*/.test(fullBlock);
    const hasPreconditions = /- \*\*2\. Pre-Conditions:\*\*/.test(fullBlock);
    const hasGherkin = /- \*\*3\. Scenario \(Gherkin\):\*\*/.test(fullBlock);
    const hasExpectedOutcome = /- \*\*4\. Expected Outcome:\*\*/.test(fullBlock);

    if (!hasCategory || !hasPreconditions || !hasGherkin || !hasExpectedOutcome) {
      failedScenarios++;
      console.error(`❌ [SCHEMA VIOLATION] ${tcId} in ${file} is missing required fields:`);
      if (!hasCategory) console.error(`   - Missing: - **1. Category & Tags:**`);
      if (!hasPreconditions) console.error(`   - Missing: - **2. Pre-Conditions:**`);
      if (!hasGherkin) console.error(`   - Missing: - **3. Scenario (Gherkin):**`);
      if (!hasExpectedOutcome) console.error(`   - Missing: - **4. Expected Outcome:**`);
    }
  });
}

console.log(`\n==================================================`);
console.log(`📊 Total Scenarios Scanned: ${totalScenarios}`);
console.log(`✅ Valid Scenarios:         ${totalScenarios - failedScenarios}`);
console.log(`❌ Failed Scenarios:        ${failedScenarios}`);
console.log(`==================================================`);

if (failedScenarios > 0) {
  console.error(`\n🚨 Test Plan Schema Validation FAILED with ${failedScenarios} violations.`);
  process.exit(1);
} else {
  console.log(`\n🎉 100% of Test Scenarios strictly follow the 4-part enterprise schema!`);
  process.exit(0);
}
