import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

export type EvaluationReportListLayoutProps = {
  readonly title?: string;
  readonly description: string;
  readonly children: ReactNode;
};

export const EvaluationReportListLayout = ({
  title = 'Evaluation Reports',
  description,
  children,
}: EvaluationReportListLayoutProps) => {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Box>

        {children}
      </Stack>
    </Box>
  );
};
