import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { e2eCoach } from '../fixtures/e2eCoach.ts';
import { fillTextbox } from '../helpers/fillTextbox.ts';
import { selectOption } from '../helpers/selectOption.ts';
import { signIn } from '../helpers/signIn.ts';
import { waitForPath } from '../helpers/waitForPath.ts';
import { readTeamSnapshot, type TeamSnapshotCounts } from './readTeamSnapshot.ts';

const seededTeam = 'E2E Team';

const increment = (counts: TeamSnapshotCounts, key: keyof TeamSnapshotCounts): TeamSnapshotCounts => ({
  teams: counts.teams + (key === 'teams' ? 1 : 0),
  athletes: counts.athletes + (key === 'athletes' ? 1 : 0),
  evaluations: counts.evaluations + (key === 'evaluations' ? 1 : 0),
  plans: counts.plans + (key === 'plans' ? 1 : 0),
});

const openSnapshot = async (page: Page): Promise<TeamSnapshotCounts> => {
  await page.goto('/');
  return readTeamSnapshot(page);
};

const createAthleteOnSeededTeam = async (page: Page): Promise<void> => {
  const suffix = String(Date.now());
  await page.goto('/athletes/new');
  await expect(page.getByRole('heading', { name: 'New Athlete' })).toBeVisible({ timeout: 10_000 });
  await fillTextbox(page, 'First name', 'UI');
  await fillTextbox(page, 'Last name', `Athlete${suffix}`);
  await fillTextbox(page, 'Email', `ui-athlete-${suffix}@e2e.local`);
  await fillTextbox(page, 'Username', `uiathlete${suffix}`);
  await fillTextbox(page, 'Password (required)', e2eCoach.password);
  await fillTextbox(page, 'Confirm password (required)', e2eCoach.password);
  await selectOption(page, 'Gender', 'Male');
  await selectOption(page, 'Position', 'Attack');
  await selectOption(page, 'Team', seededTeam);
  await page.getByRole('button', { name: 'Save' }).click();
  await waitForPath(page, /^\/athletes(\/[^/]+\/edit)?$/);
};

const submitEvaluationOnSeededTeam = async (page: Page): Promise<void> => {
  await page.goto('/evaluations/create');
  await expect(page.getByRole('heading', { name: 'New evaluation' })).toBeVisible({ timeout: 10_000 });
  await selectOption(page, 'Scorecard template', 'E2E Offensive Scorecard');
  await selectOption(page, 'Filter by team', seededTeam);
  await expect(page.getByRole('grid')).toBeVisible({ timeout: 15_000 });
  const athleteColumn = page.getByRole('columnheader', { name: 'E2E Athlete' });
  await expect(athleteColumn).toBeVisible();
  const colIndex = await athleteColumn.getAttribute('aria-colindex');
  if (!colIndex) {
    throw new Error('E2E Athlete column is missing aria-colindex');
  }
  const shootingRow = page.getByRole('row').filter({ hasText: 'Shooting' });
  await shootingRow.locator(`[aria-colindex="${colIndex}"]`).click();
  await page.keyboard.type('4');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Save evaluations' }).click();
  await waitForPath(page, /^\/evaluations\/[^/]+\/edit$/);
  await page.getByRole('button', { name: 'Submit evaluation' }).click();
  await waitForPath(page, /^\/evaluations$/);
};

const createPracticePlanWithDrill = async (page: Page): Promise<void> => {
  await page.goto('/practice-plans/new');
  await page.getByRole('textbox').first().fill(`UI Plan ${Date.now()}`);
  await page.getByRole('button', { name: 'add drill' }).click();
  await page.getByPlaceholder('Search drills').fill('Wall Ball');
  await expect(page.getByText('Wall Ball Stickwork')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.keyboard.press('Escape');
  const savePlan = page.getByRole('button', { name: 'Save Plan' });
  await expect(savePlan).toBeEnabled({ timeout: 10_000 });
  await savePlan.click();
  await waitForPath(page, /^\/practice-plans\/[^/]+\/edit$/);
};

test.describe('Team Snapshot actions', () => {
  test.describe.configure({ mode: 'serial', timeout: 120_000 });

  test.beforeEach(async ({ page }) => {
    await signIn(page, e2eCoach);
    await expect(page.getByText('Team Snapshot')).toBeVisible({ timeout: 30_000 });
  });

  test('creating an athlete on a coached team increases Athletes', async ({ page }) => {
    const before = await openSnapshot(page);
    await createAthleteOnSeededTeam(page);
    const after = await openSnapshot(page);
    expect(after).toEqual(increment(before, 'athletes'));
  });

  test('submitting an evaluation increases Evaluations', async ({ page }) => {
    const before = await openSnapshot(page);
    await submitEvaluationOnSeededTeam(page);
    const after = await openSnapshot(page);
    expect(after).toEqual(increment(before, 'evaluations'));
  });

  test('creating a custom practice plan increases Practice Plans', async ({ page }) => {
    const before = await openSnapshot(page);
    await createPracticePlanWithDrill(page);
    const after = await openSnapshot(page);
    expect(after).toEqual(increment(before, 'plans'));
  });
});
