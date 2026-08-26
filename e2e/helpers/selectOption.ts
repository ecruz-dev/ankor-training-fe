import type { Page } from '@playwright/test';

export const selectOption = async (page: Page, label: string, option: string): Promise<void> => {
  await page.getByRole('combobox', { name: label, exact: true }).click({ timeout: 15_000 });
  const choice = page.getByRole('option', { name: option, exact: true });
  if (await choice.count()) {
    await choice.click();
    return;
  }
  await page.getByRole('menuitem', { name: option, exact: true }).click({ timeout: 15_000 });
};
