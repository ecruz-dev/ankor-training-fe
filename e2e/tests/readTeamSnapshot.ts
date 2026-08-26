import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export type TeamSnapshotCounts = {
  readonly teams: number;
  readonly athletes: number;
  readonly evaluations: number;
  readonly plans: number;
};

const snapshotCard = (page: Page) => page.locator('.MuiCard-root').filter({ hasText: 'Team Snapshot' }).first();

const readCount = async (page: Page, label: string): Promise<number> => {
  const labelNode = snapshotCard(page).getByText(label, { exact: true });
  await expect(labelNode).toBeVisible({ timeout: 15_000 });
  const value = labelNode.locator('..').locator('..').getByText(/^\d+$/);
  await expect(value).toHaveText(/^\d+$/);
  return Number(await value.innerText());
};

export const readTeamSnapshot = async (page: Page): Promise<TeamSnapshotCounts> => {
  await expect(snapshotCard(page)).toBeVisible({ timeout: 15_000 });
  const [teams, athletes, evaluations, plans] = await Promise.all([
    readCount(page, 'Teams'),
    readCount(page, 'Athletes'),
    readCount(page, 'Evaluations'),
    readCount(page, 'Practice Plans'),
  ]);
  return { teams, athletes, evaluations, plans };
};
