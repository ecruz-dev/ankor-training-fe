import type { Page } from '@playwright/test';

export const waitForPath = async (page: Page, pattern: RegExp): Promise<void> => {
  await page.waitForURL((url) => pattern.test(url.pathname), { timeout: 20_000 });
};
