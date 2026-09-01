
import { test } from '@playwright/test';
import { loginData } from '@utils/testData/login.js';

test.use({ storageState: { cookies: [], origins: [] } });

test('extract elements', async ({ page }) => {
  await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login', { waitUntil: 'networkidle' });
  
  // Wait for the login form to be visible
  await page.waitForSelector('input[name="username"]', { timeout: 15000 });
  
  const elements = await page.evaluate(() => {
    const interactive = document.querySelectorAll('button, input, select, textarea, a, [role], [data-testid], [data-test]');
    return Array.from(interactive).map((el, index) => {
      return {
        id: index,
        tagName: el.tagName.toLowerCase(),
        type: el.getAttribute('type'),
        role: el.getAttribute('role'),
        text: (el as HTMLElement).innerText?.trim().substring(0, 100) || null,
        placeholder: el.getAttribute('placeholder'),
        alt: el.getAttribute('alt'),
        title: el.getAttribute('title'),
        testId: el.getAttribute('data-testid') || el.getAttribute('data-test'),
        name: el.getAttribute('name'),
        idAttr: el.id || null,
        ariaLabel: el.getAttribute('aria-label')
      };
    }).filter(item => 
      item.text || item.placeholder || item.testId || item.idAttr || item.role || item.name || item.ariaLabel
    );
  });

  console.log('EXTRACTED_ELEMENTS_START');
  console.log(JSON.stringify(elements, null, 2));
  console.log('EXTRACTED_ELEMENTS_END');
});
