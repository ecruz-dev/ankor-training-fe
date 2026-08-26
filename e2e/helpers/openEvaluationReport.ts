import { expect, type Page } from '@playwright/test';
import { e2eEvaluationReport } from '../fixtures/e2eEvaluationReport.ts';
import { waitForPath } from './waitForPath.ts';

const reportDetailPath = new RegExp(
  `^/reports/evaluation-reports/${e2eEvaluationReport.evaluationId}$`,
);

export const openCoachEvaluationReportFromList = async (page: Page): Promise<void> => {
  await page.goto('/reports/coach-evaluation-reports');
  await expect(page.getByRole('heading', { name: 'Evaluation Reports' })).toBeVisible({
    timeout: 15_000,
  });
  await page.getByRole('button', { name: 'View report' }).first().click();
  await waitForPath(page, reportDetailPath);
};

export const openOwnerEvaluationReportFromList = async (page: Page): Promise<void> => {
  await page.goto('/reports/evaluation-reports');
  await expect(page.getByRole('heading', { name: 'Evaluation Reports' })).toBeVisible({
    timeout: 15_000,
  });
  await page.getByRole('button', { name: 'View report' }).first().click();
  await waitForPath(page, reportDetailPath);
};

export const expectEvaluationReportHeader = async (page: Page): Promise<void> => {
  await expect(page.getByRole('heading', { name: e2eEvaluationReport.scorecardName })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText(e2eEvaluationReport.athleteName, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(e2eEvaluationReport.evaluatorName, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(e2eEvaluationReport.evaluationId)).toBeVisible();
};
