import * as React from 'react';
import { LegalDocumentView } from '../components/LegalDocumentView';
import { LegalPageLayout } from '../components/LegalPageLayout';
import { privacyPolicyContent } from '../content/privacyPolicyContent';

export default function PrivacyPolicyPage(props: { disableCustomTheme?: boolean }) {
  React.useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Privacy Policy | Ankor Athletics';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <LegalPageLayout disableCustomTheme={props.disableCustomTheme}>
      <LegalDocumentView document={privacyPolicyContent} />
    </LegalPageLayout>
  );
}
