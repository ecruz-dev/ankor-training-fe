import { expect, test } from '@playwright/test';
import { e2eCoach } from '../fixtures/e2eCoach.ts';
import { e2eEvaluationReport } from '../fixtures/e2eEvaluationReport.ts';
import { e2eOwner } from '../fixtures/e2eOwner.ts';
import {
  expectEvaluationReportHeader,
  openCoachEvaluationReportFromList,
  openOwnerEvaluationReportFromList,
} from '../helpers/openEvaluationReport.ts';
import { signIn } from '../helpers/signIn.ts';
import { waitForPath } from '../helpers/waitForPath.ts';

test.describe('Evaluation report detail', () => {
  test.describe.configure({ mode: 'serial', timeout: 90_000 });

  test.describe('coach entry', () => {
    test.beforeEach(async ({ page }) => {
      await signIn(page, e2eCoach);
      await expect(page.getByText('Team Snapshot')).toBeVisible({ timeout: 30_000 });
    });

    test('opens report from coach list with athleteId and returnTo=coach', async ({ page }) => {
      await openCoachEvaluationReportFromList(page);

      await expect(page).toHaveURL((url) => {
        const params = url.searchParams;
        return (
          url.pathname === `/reports/evaluation-reports/${e2eEvaluationReport.evaluationId}` &&
          params.get('athleteId') === e2eEvaluationReport.athleteId &&
          params.get('returnTo') === 'coach'
        );
      });
      await expectEvaluationReportHeader(page);
      await expect(page.getByRole('tab', { name: 'Skills', selected: true })).toBeVisible();
    });

    test('Back to reports returns to coach list', async ({ page }) => {
      await openCoachEvaluationReportFromList(page);
      await page.getByRole('button', { name: 'Back to reports' }).click();
      await waitForPath(page, /^\/reports\/coach-evaluation-reports$/);
      await expect(page.getByRole('heading', { name: 'Evaluation Reports' })).toBeVisible();
    });

    test('See full evaluation opens evaluation detail', async ({ page }) => {
      await openCoachEvaluationReportFromList(page);
      await page.getByRole('button', { name: 'See full evaluation' }).click();
      await waitForPath(page, new RegExp(`^/evaluations/${e2eEvaluationReport.evaluationId}$`));
      await expect(page.getByRole('heading', { name: 'Evaluation Detail' })).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByRole('heading', { name: e2eEvaluationReport.scorecardName })).toBeVisible();
    });

    test('Skills tab shows focus area and skill video; player opens and closes', async ({ page }) => {
      await openCoachEvaluationReportFromList(page);

      await expect(page.getByText('Areas of Focus/Improvement (0-5)')).toBeVisible();
      await expect(page.getByText(e2eEvaluationReport.skillName).first()).toBeVisible();
      await expect(page.getByText(e2eEvaluationReport.ratingLabel).first()).toBeVisible();

      const videoCard = page.getByRole('button', { name: new RegExp(e2eEvaluationReport.skillName) });
      await expect(videoCard).toBeVisible();
      await videoCard.click();

      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible({ timeout: 15_000 });
      await expect(dialog.getByText(e2eEvaluationReport.skillName)).toBeVisible();
      await expect(dialog.locator('video').or(dialog.getByText(/No playable media|Failed to load/i))).toBeVisible({
        timeout: 15_000,
      });

      await dialog.getByRole('button', { name: 'Close' }).click();
      await expect(dialog).toBeHidden();
      await expectEvaluationReportHeader(page);
    });

    test('Data tab shows category and subskill score', async ({ page }) => {
      await openCoachEvaluationReportFromList(page);
      await page.getByRole('tab', { name: 'Data' }).click();

      await expect(page.getByText(e2eEvaluationReport.categoryName)).toBeVisible();
      await expect(page.getByText(e2eEvaluationReport.skillName)).toBeVisible();
      await expect(page.getByText(e2eEvaluationReport.ratingLabel)).toBeVisible();
    });

    test('Workouts tab shows seeded drill video; player opens and closes', async ({ page }) => {
      await openCoachEvaluationReportFromList(page);
      await page.getByRole('tab', { name: 'Workouts' }).click();

      const drillNamePattern = e2eEvaluationReport.drillNames
        .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('|');
      const drillCards = page.getByRole('button', { name: new RegExp(drillNamePattern) });
      await expect(drillCards).toHaveCount(5, { timeout: 15_000 });
      await expect(page.getByRole('button', { name: e2eEvaluationReport.drillName })).toBeVisible();
      await expect(page.getByRole('button', { name: e2eEvaluationReport.drillName })).toContainText(
        e2eEvaluationReport.durationLabel,
      );
      await expect(page.getByRole('button', { name: e2eEvaluationReport.excludedDrillName })).toHaveCount(0);

      const drillCard = drillCards.first();
      await expect(drillCard).toBeVisible();
      await drillCard.click();

      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible({ timeout: 15_000 });
      await expect(dialog.getByText(new RegExp(drillNamePattern))).toBeVisible();
      await expect(dialog.locator('video')).toBeVisible({ timeout: 15_000 });

      await dialog.getByRole('button', { name: 'Close' }).click();
      await expect(dialog).toBeHidden();
      await expectEvaluationReportHeader(page);
    });

    test('tab round-trip keeps report identity and Skills content', async ({ page }) => {
      await openCoachEvaluationReportFromList(page);
      await page.getByRole('tab', { name: 'Data' }).click();
      await expect(page.getByText(e2eEvaluationReport.categoryName)).toBeVisible();

      await page.getByRole('tab', { name: 'Skills' }).click();
      await expect(page.getByText('Areas of Focus/Improvement (0-5)')).toBeVisible();
      await expect(page.getByRole('button', { name: new RegExp(e2eEvaluationReport.skillName) })).toBeVisible();
      await expectEvaluationReportHeader(page);
    });

    test('direct URL with athleteId loads seeded report content', async ({ page }) => {
      const path =
        `/reports/evaluation-reports/${e2eEvaluationReport.evaluationId}` +
        `?athleteId=${e2eEvaluationReport.athleteId}`;
      await page.goto(path);

      await expectEvaluationReportHeader(page);
      await expect(page.getByText('Areas of Focus/Improvement (0-5)')).toBeVisible();
      await expect(page.getByRole('button', { name: new RegExp(e2eEvaluationReport.skillName) })).toBeVisible();
    });
  });

  test.describe('owner entry', () => {
    test.beforeEach(async ({ page }) => {
      await signIn(page, e2eOwner);
      await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible({ timeout: 30_000 });
    });

    test('opens report from evaluation-reports list with athleteId and no returnTo', async ({ page }) => {
      await openOwnerEvaluationReportFromList(page);

      await expect(page).toHaveURL((url) => {
        const params = url.searchParams;
        return (
          url.pathname === `/reports/evaluation-reports/${e2eEvaluationReport.evaluationId}` &&
          params.get('athleteId') === e2eEvaluationReport.athleteId &&
          !params.has('returnTo')
        );
      });
      await expectEvaluationReportHeader(page);
    });

    test('Back to reports returns to evaluation-reports list', async ({ page }) => {
      await openOwnerEvaluationReportFromList(page);
      await page.getByRole('button', { name: 'Back to reports' }).click();
      await waitForPath(page, /^\/reports\/evaluation-reports$/);
      await expect(page.getByRole('heading', { name: 'Evaluation Reports' })).toBeVisible();
    });
  });
});
