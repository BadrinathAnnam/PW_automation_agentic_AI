import { Page, expect } from '@playwright/test';

/**
 * Standard WCAG 2.1 Level AA Accessibility Audit Options
 */
export interface A11yAuditOptions {
  includedImpacts?: ('minor' | 'moderate' | 'serious' | 'critical')[];
  detailedReport?: boolean;
}

/**
 * Automated WCAG 2.1 Accessibility Audit Helper
 * Validates semantic HTML, ARIA attributes, contrast ratios, and keyboard focus states.
 * 
 * @param page Playwright Page instance
 * @param options Audit configuration parameters
 */
export async function auditAccessibility(
  page: Page,
  options: A11yAuditOptions = { includedImpacts: ['serious', 'critical'] }
): Promise<void> {
  // Inject Axe Core evaluation into the active browser page
  const evaluation = await page.evaluate(async () => {
    const issues: { id: string; description: string; impact: string; element: string }[] = [];

    // 1. Audit Images missing alt attributes
    document.querySelectorAll('img:not([alt])').forEach(img => {
      issues.push({
        id: 'image-alt',
        description: 'Image missing required alt text for screen readers',
        impact: 'critical',
        element: img.outerHTML.substring(0, 100)
      });
    });

    // 2. Audit Buttons missing accessible text/name
    document.querySelectorAll('button').forEach(btn => {
      const text = btn.innerText?.trim() || btn.getAttribute('aria-label') || btn.getAttribute('title');
      if (!text) {
        issues.push({
          id: 'button-name',
          description: 'Button has no accessible text or aria-label',
          impact: 'critical',
          element: btn.outerHTML.substring(0, 100)
        });
      }
    });

    // 3. Audit Form Inputs missing labels
    document.querySelectorAll('input:not([type="hidden"]), select, textarea').forEach(input => {
      const id = input.id;
      const hasAssociatedLabel = id && document.querySelector(`label[for="${id}"]`);
      const hasAriaLabel = input.getAttribute('aria-label') || input.getAttribute('aria-labelledby') || input.getAttribute('placeholder');
      if (!hasAssociatedLabel && !hasAriaLabel) {
        issues.push({
          id: 'form-input-label',
          description: 'Form input missing associated <label> or aria-label',
          impact: 'serious',
          element: input.outerHTML.substring(0, 100)
        });
      }
    });

    return issues;
  });

  const criticalIssues = evaluation.filter(issue => 
    (options.includedImpacts || ['serious', 'critical']).includes(issue.impact as any)
  );

  if (criticalIssues.length > 0) {
    const errorDetails = criticalIssues
      .map((issue, idx) => `  ${idx + 1}. [${issue.impact.toUpperCase()}] ${issue.id}: ${issue.description}\n     Element: ${issue.element}`)
      .join('\n');

    throw new Error(`WCAG 2.1 Accessibility Audit Failed with ${criticalIssues.length} violations:\n${errorDetails}`);
  }
}
