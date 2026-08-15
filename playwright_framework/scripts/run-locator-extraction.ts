import { analyzePageLocators } from '@utils/locator.utils.js';

async function runExtraction() {
    await analyzePageLocators('https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index', true);
}

runExtraction();
