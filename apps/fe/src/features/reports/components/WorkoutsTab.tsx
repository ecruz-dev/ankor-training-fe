import type { ReactElement } from 'react';
import { Button, Stack, Typography } from '@mui/material';
import DrillsPlayDialog from '../../drills/components/list/DrillsPlayDialog';
import { useDrillPlay } from '../hooks/useDrillPlay';
import { useEvaluationWorkoutDrills } from '../hooks/useEvaluationWorkoutDrills';
import { ReportVideoGallery } from './ReportVideoGallery';

export type WorkoutsTabProps = {
  readonly orgId: string | null;
  readonly athleteId: string | null;
  readonly evaluationId: string;
};

export const WorkoutsTab = ({ orgId, athleteId, evaluationId }: WorkoutsTabProps): ReactElement => {
  const { drills, loading, error, reload } = useEvaluationWorkoutDrills({
    orgId,
    athleteId,
    evaluationId,
  });
  const { playState, openDrillPlay, closeDrillPlay } = useDrillPlay(orgId);

  if (loading) {
    return (
      <Typography variant="body2" color="text.secondary">
        Loading workouts...
      </Typography>
    );
  }

  if (error) {
    return (
      <Stack spacing={1.5} alignItems="flex-start">
        <Typography variant="body2" color="error">
          {error}
        </Typography>
        <Button size="small" variant="outlined" onClick={reload}>
          Retry
        </Button>
      </Stack>
    );
  }

  if (drills.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No workouts available for this report.
      </Typography>
    );
  }

  return (
    <>
      <ReportVideoGallery
        videos={drills}
        emptyLabel="No workouts available for this report."
        onVideoClick={openDrillPlay}
      />
      <DrillsPlayDialog
        open={playState.open}
        drillName={playState.drill?.title ?? null}
        loading={playState.loading}
        error={playState.error}
        playUrl={playState.url}
        onClose={closeDrillPlay}
      />
    </>
  );
};
