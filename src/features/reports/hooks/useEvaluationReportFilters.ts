import * as React from 'react';
import type { EvaluationReportSummary } from '../types';

export type UseEvaluationReportFiltersResult = {
  readonly athleteQuery: string;
  readonly dateQuery: string;
  readonly setAthleteQuery: (value: string) => void;
  readonly setDateQuery: (value: string) => void;
  readonly clearFilters: () => void;
  readonly filterReports: (
    reports: readonly EvaluationReportSummary[],
  ) => readonly EvaluationReportSummary[];
};

const filterEvaluationReports = (
  reports: readonly EvaluationReportSummary[],
  athleteQuery: string,
  dateQuery: string,
): readonly EvaluationReportSummary[] => {
  const nameFilter = athleteQuery.trim().toLowerCase();
  const dateFilter = dateQuery.trim();

  return reports.filter((report) => {
    if (nameFilter && !report.athleteName.toLowerCase().includes(nameFilter)) {
      return false;
    }

    if (dateFilter && !report.evaluatedAt.startsWith(dateFilter)) {
      return false;
    }

    return true;
  });
};

export const useEvaluationReportFilters = (): UseEvaluationReportFiltersResult => {
  const [athleteQuery, setAthleteQuery] = React.useState('');
  const [dateQuery, setDateQuery] = React.useState('');

  const filterReports = React.useCallback(
    (reports: readonly EvaluationReportSummary[]): readonly EvaluationReportSummary[] =>
      filterEvaluationReports(reports, athleteQuery, dateQuery),
    [athleteQuery, dateQuery],
  );

  const clearFilters = React.useCallback(() => {
    setAthleteQuery('');
    setDateQuery('');
  }, []);

  return {
    athleteQuery,
    dateQuery,
    setAthleteQuery,
    setDateQuery,
    clearFilters,
    filterReports,
  };
};
