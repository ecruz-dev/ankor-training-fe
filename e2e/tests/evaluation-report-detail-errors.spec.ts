import { expect, test } from '@playwright/test';
import { e2eCoach } from '../fixtures/e2eCoach.ts';
import { e2eEvaluationReport } from '../fixtures/e2eEvaluationReport.ts';
import { signIn } from '../helpers/signIn.ts';
import { waitForPath } from '../helpers/waitForPath.ts';

const unknownEvaluationId = '0e2e0a00-0001-4000-8000-00000000dead';

test.describe('Evaluation report detail errors', () => {
  test.describe.configure({ mode: 'serial', timeout: 90_000 });

  test('unauthenticated deep link redirects to sign-in', async ({ page }) => {
    await page.goto(
      `/reports/evaluation-reports/${e2eEvaluationReport.evaluationId}?athleteId=${e2eEvaluationReport.athleteId}`,
    );
    await waitForPath(page, /^\/sign-in$/);
    await expect(page.getByRole('button', { name: 'Log In', exact: true })).toBeVisible();
  });

  test.describe('signed-in coach', () => {
    test.beforeEach(async ({ page }) => {
      await signIn(page, e2eCoach);
      await expect(page.getByText('Team Snapshot')).toBeVisible({ timeout: 30_000 });
    });

    test('missing athleteId shows error and Back to reports', async ({ page }) => {
      await page.goto(`/reports/evaluation-reports/${e2eEvaluationReport.evaluationId}`);

      await expect(page.getByText('Missing athlete id for this report.')).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
      await page.getByRole('button', { name: 'Back to reports' }).click();
      await waitForPath(page, /^\/reports\/evaluation-reports$/);
    });

    test('missing athleteId with returnTo=coach backs to coach list', async ({ page }) => {
      await page.goto(
        `/reports/evaluation-reports/${e2eEvaluationReport.evaluationId}?returnTo=coach`,
      );

      await expect(page.getByText('Missing athlete id for this report.')).toBeVisible({
        timeout: 15_000,
      });
      await page.getByRole('button', { name: 'Back to reports' }).click();
      await waitForPath(page, /^\/reports\/coach-evaluation-reports$/);
      await expect(page.getByRole('heading', { name: 'Evaluation Reports' })).toBeVisible();
    });

    test('unknown evaluation id shows not found or failed load', async ({ page }) => {
      await page.goto(
        `/reports/evaluation-reports/${unknownEvaluationId}?athleteId=${e2eEvaluationReport.athleteId}`,
      );

      await expect(
        page.getByText(/Report not found|Failed to load evaluation report/),
      ).toBeVisible({ timeout: 15_000 });
      await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Back to reports' })).toBeVisible();
    });

    test('Retry after unknown id then opens valid report', async ({ page }) => {
      await page.goto(
        `/reports/evaluation-reports/${unknownEvaluationId}?athleteId=${e2eEvaluationReport.athleteId}`,
      );
      await expect(
        page.getByText(/Report not found|Failed to load evaluation report/),
      ).toBeVisible({ timeout: 15_000 });

      await page.getByRole('button', { name: 'Retry' }).click();
      await expect(
        page.getByText(/Report not found|Failed to load evaluation report/),
      ).toBeVisible({ timeout: 15_000 });

      await page.goto(
        `/reports/evaluation-reports/${e2eEvaluationReport.evaluationId}?athleteId=${e2eEvaluationReport.athleteId}`,
      );
      await expect(
        page.getByRole('heading', { name: e2eEvaluationReport.scorecardName }),
      ).toBeVisible({ timeout: 15_000 });
    });
  });
});
