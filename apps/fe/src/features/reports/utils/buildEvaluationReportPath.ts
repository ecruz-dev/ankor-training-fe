import type { EvaluationReportSummary } from '../types';

export type BuildEvaluationReportPathOptions = {
  readonly returnTo?: 'coach';
};

export const buildEvaluationReportPath = (
  report: Pick<EvaluationReportSummary, 'id' | 'athleteId'>,
  options: BuildEvaluationReportPathOptions = {},
): string => {
  const params = new URLSearchParams();
  if (report.athleteId) params.set('athleteId', report.athleteId);
  if (options.returnTo) params.set('returnTo', options.returnTo);
  const query = params.toString();
  return `/reports/evaluation-reports/${report.id}${query ? `?${query}` : ''}`;
};
