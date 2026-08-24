import * as React from 'react';
import { LegalDocumentView } from '../components/LegalDocumentView';
import { LegalPageLayout } from '../components/LegalPageLayout';
import { termsOfServiceContent } from '../content/termsOfServiceContent';

export default function TermsOfServicePage(props: { disableCustomTheme?: boolean }) {
  React.useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Terms of Service | Ankor Athletics';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <LegalPageLayout disableCustomTheme={props.disableCustomTheme}>
      <LegalDocumentView document={termsOfServiceContent} />
    </LegalPageLayout>
  );
}
