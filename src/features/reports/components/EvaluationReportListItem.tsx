import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import { formatEvaluationReportDate } from '../utils/formatEvaluationReportDate';
import type { EvaluationReportSummary } from '../types';

export type EvaluationReportListItemProps = {
  readonly report: EvaluationReportSummary;
  readonly onViewReport: (report: EvaluationReportSummary) => void;
  /** When true, shows an "Athlete: …" line under the scorecard title (coach list). */
  readonly showAthleteLine?: boolean;
};

export const EvaluationReportListItem = ({
  report,
  onViewReport,
  showAthleteLine = false,
}: EvaluationReportListItemProps) => {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
      >
        <Box>
          <Typography
            variant="overline"
            sx={{
              display: 'block',
              letterSpacing: 0.8,
              color: 'primary.main',
              fontWeight: 700,
            }}
          >
            {formatEvaluationReportDate(report.evaluatedAt)}
          </Typography>
          <Typography variant="h6" fontWeight={700}>
            {report.scorecardTemplate}
          </Typography>
          {showAthleteLine ? (
            <Typography variant="body2" color="text.secondary">
              Athlete: {report.athleteName}
            </Typography>
          ) : null}
          <Typography variant="body2" color="text.secondary">
            Evaluator: {report.evaluatorName}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Chip size="small" label={report.athleteName} />
          <Button variant="contained" size="small" onClick={() => onViewReport(report)}>
            View report
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};
