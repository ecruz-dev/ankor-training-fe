import * as React from 'react';
import {
  listLatestEvaluations,
  type LatestEvaluationRow,
} from '../../evaluations/api/evaluationsApi';
import type { EvaluationReportSummary } from '../types';

export type ReportListQuery = {
  readonly athleteId?: string;
  readonly userId?: string;
  readonly limit?: number;
  readonly offset?: number;
  readonly date?: string;
};

export type UseReportListParams = {
  readonly orgId: string | null;
  readonly authLoading: boolean;
  /** When false, skip the fetch and surface `blockedError` (if provided). Defaults to true. */
  readonly enabled?: boolean;
  /** Shown when `enabled` is false (e.g. missing athlete/user id). */
  readonly blockedError?: string | null;
  readonly query?: ReportListQuery;
};

export type UseReportListResult = {
  readonly rows: readonly LatestEvaluationRow[];
  readonly reports: readonly EvaluationReportSummary[];
  readonly loading: boolean;
  readonly error: string | null;
  readonly isLoading: boolean;
  readonly loadReports: () => void;
};

type ReportListState = {
  readonly rows: readonly LatestEvaluationRow[];
  readonly loading: boolean;
  readonly error: string | null;
};

const INITIAL_STATE: ReportListState = {
  rows: [],
  loading: false,
  error: null,
};

const mapLatestRowToSummary = (row: LatestEvaluationRow): EvaluationReportSummary => ({
  id: row.evaluation_id,
  evaluationId: row.evaluation_id,
  athleteId: row.athlete_id,
  athleteName: row.athlete_full_name || row.athletes_name || 'Unknown athlete',
  evaluatorName: row.coach_name || 'Administrator',
  scorecardTemplate: row.scorecard_name || 'Scorecard',
  evaluatedAt: row.date,
});

export const useReportList = ({
  orgId,
  authLoading,
  enabled = true,
  blockedError = null,
  query,
}: UseReportListParams): UseReportListResult => {
  const [state, setState] = React.useState<ReportListState>(INITIAL_STATE);

  const athleteId = query?.athleteId;
  const userId = query?.userId;
  const limit = query?.limit;
  const offset = query?.offset;
  const date = query?.date;

  const loadReports = React.useCallback(async (): Promise<void> => {
    if (!orgId) {
      setState({
        rows: [],
        loading: false,
        error: 'Missing org_id for this account.',
      });
      return;
    }

    if (!enabled) {
      setState({
        rows: [],
        loading: false,
        error: blockedError,
      });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const { rows: data } = await listLatestEvaluations({
        orgId,
        athleteId,
        userId,
        limit,
        offset,
        date,
      });
      setState({
        rows: data ?? [],
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error('Failed to load evaluation reports', err);
      setState({
        rows: [],
        loading: false,
        error: 'Failed to load evaluation reports',
      });
    }
  }, [athleteId, blockedError, date, enabled, limit, offset, orgId, userId]);

  React.useEffect(() => {
    if (authLoading) return;
    void loadReports();
  }, [authLoading, loadReports]);

  const reports = React.useMemo<readonly EvaluationReportSummary[]>(
    () => state.rows.map(mapLatestRowToSummary),
    [state.rows],
  );

  return {
    rows: state.rows,
    reports,
    loading: state.loading,
    error: state.error,
    isLoading: state.loading || authLoading,
    loadReports: () => {
      void loadReports();
    },
  };
};
