import * as React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import AppTheme from '../../auth/theme/AppTheme';
import ColorModeSelect from '../../auth/theme/ColorModeSelect';
import { termsDocument } from '../content/termsOfServiceContent';
import { TermsDocumentView } from '../components/TermsDocumentView';

export default function TermsOfServicePage(props: { disableCustomTheme?: boolean }) {
  React.useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Terms of Service | Ankor Athletics';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <AppTheme {...props}>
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
        <Container maxWidth="md">
          <TermsDocumentView document={termsDocument} />
        </Container>
      </Box>
    </AppTheme>
  );
}
