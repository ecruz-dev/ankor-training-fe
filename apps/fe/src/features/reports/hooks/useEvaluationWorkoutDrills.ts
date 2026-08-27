import * as React from 'react';
import { listEvaluationWorkoutDrills } from '../../evaluations/api/evaluationsApi';
import type { ReportVideo } from '../data/mockEvaluationReports';
import { flattenWorkoutDrills } from '../utils/flattenWorkoutDrills';

export type UseEvaluationWorkoutDrillsParams = {
  readonly orgId: string | null;
  readonly athleteId: string | null;
  readonly evaluationId: string;
};

export type UseEvaluationWorkoutDrillsResult = {
  readonly drills: readonly ReportVideo[];
  readonly loading: boolean;
  readonly error: string | null;
  readonly reload: () => void;
};

type WorkoutDrillsState = {
  readonly drills: readonly ReportVideo[];
  readonly loading: boolean;
  readonly error: string | null;
};

const INITIAL_STATE: WorkoutDrillsState = {
  drills: [],
  loading: true,
  error: null,
};

export const useEvaluationWorkoutDrills = ({
  orgId,
  athleteId,
  evaluationId,
}: UseEvaluationWorkoutDrillsParams): UseEvaluationWorkoutDrillsResult => {
  const [state, setState] = React.useState<WorkoutDrillsState>(INITIAL_STATE);

  const loadDrills = React.useCallback(async (): Promise<void> => {
    if (!orgId) {
      setState({
        drills: [],
        loading: false,
        error: 'Missing org_id for this account.',
      });
      return;
    }

    if (!athleteId) {
      setState({
        drills: [],
        loading: false,
        error: 'Missing athlete id for this report.',
      });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const { rows } = await listEvaluationWorkoutDrills({
        orgId,
        athleteId,
        evaluationId,
        limit: 200,
        offset: 0,
      });
      setState({
        drills: flattenWorkoutDrills(rows),
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error('Failed to load workout drills', err);
      setState({
        drills: [],
        loading: false,
        error: 'Failed to load workout drills.',
      });
    }
  }, [athleteId, evaluationId, orgId]);

  React.useEffect(() => {
    void loadDrills();
  }, [loadDrills]);

  return {
    drills: state.drills,
    loading: state.loading,
    error: state.error,
    reload: () => {
      void loadDrills();
    },
  };
};
