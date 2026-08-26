import type { Page } from '@playwright/test';

export const fillTextbox = async (page: Page, name: string, value: string): Promise<void> => {
  await page.getByRole('textbox', { name, exact: true }).fill(value);
};
