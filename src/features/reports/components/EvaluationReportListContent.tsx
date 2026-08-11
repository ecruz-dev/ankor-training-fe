import { Button, Paper, Stack, Typography } from '@mui/material';
import type { EvaluationReportSummary } from '../types';
import { EvaluationReportListItem } from './EvaluationReportListItem';

export type EvaluationReportListContentProps = {
  readonly reports: readonly EvaluationReportSummary[];
  readonly error: string | null;
  readonly isLoading: boolean;
  readonly onRetry: () => void;
  readonly onViewReport: (report: EvaluationReportSummary) => void;
  readonly showAthleteLine?: boolean;
};

export const EvaluationReportListContent = ({
  reports,
  error,
  isLoading,
  onRetry,
  onViewReport,
  showAthleteLine = false,
}: EvaluationReportListContentProps) => {
  return (
    <Stack spacing={2}>
      {error ? (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
          >
            <Typography variant="body2" color="error">
              {error}
            </Typography>
            <Button size="small" variant="outlined" onClick={onRetry}>
              Retry
            </Button>
          </Stack>
        </Paper>
      ) : null}

      {isLoading ? (
        <Typography variant="body2" color="text.secondary">
          Loading evaluation reports...
        </Typography>
      ) : null}

      {!isLoading && !error && reports.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary">
            No evaluation reports found.
          </Typography>
        </Paper>
      ) : null}

      {!isLoading && !error
        ? reports.map((report) => (
            <EvaluationReportListItem
              key={`${report.evaluationId}:${report.athleteId}`}
              report={report}
              onViewReport={onViewReport}
              showAthleteLine={showAthleteLine}
            />
          ))
        : null}
    </Stack>
  );
};
