import * as React from 'react';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import OutlinedInput from '@mui/material/OutlinedInput';
import { styled } from '@mui/material/styles';

const FormGrid = styled(Grid)(() => ({
  display: 'flex',
  flexDirection: 'column',
}));

type FormState = {
  values: Record<string, string>;
  errors: Record<string, string>;
  handleChange: (name: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleBlur: (name: string) => () => void;
};

type Props = {
  form: FormState;
};

export default function OrganizationForm({ form }: Props) {
  return (
    <Grid container spacing={3}>
      <FormGrid size={{ xs: 12 }}>
        <FormLabel htmlFor="organizationName" required>Organization Name</FormLabel>
        <OutlinedInput
          id="organizationName"
          name="organizationName"
          value={form.values.organizationName}
          onChange={form.handleChange('organizationName')}
          onBlur={form.handleBlur('organizationName')}
          error={!!form.errors.organizationName}
          type="text"
          placeholder="Ankor Lacrosse Academy"
          autoComplete="organization"
          required
          size="small"
        />
      </FormGrid>

      <FormGrid size={{ xs: 12 }}>
        <FormLabel htmlFor="logo">Logo</FormLabel>
        <OutlinedInput
          id="logo"
          name="logo"
          type="file"
          inputProps={{ accept: 'image/*' }}
          size="small"
        />
      </FormGrid>
    </Grid>
  );
}
