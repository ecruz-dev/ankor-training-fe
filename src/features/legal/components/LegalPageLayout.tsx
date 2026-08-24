import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import AppTheme from '../../auth/theme/AppTheme';
import ColorModeSelect from '../../auth/theme/ColorModeSelect';

type Props = {
  readonly children: ReactNode;
  readonly disableCustomTheme?: boolean;
};

export const LegalPageLayout = ({ children, disableCustomTheme }: Props) => {
  return (
    <AppTheme disableCustomTheme={disableCustomTheme}>
      <CssBaseline enableColorScheme />
      <ColorModeSelect sx={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 1 }} />
      <Box
        component="main"
        sx={{
          minHeight: '100dvh',
          py: { xs: 6, sm: 8 },
          px: 2,
          backgroundColor: 'background.default',
        }}
      >
        <Container maxWidth="md">{children}</Container>
      </Box>
    </AppTheme>
  );
};
