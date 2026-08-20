import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import type { FormData, FormFieldConfig, FormState } from '../../../../lib/common/form/types';

type TextFieldProps = React.ComponentProps<typeof TextField>;

type Props<TData extends FormData> = {
  field: keyof TData;
  config: FormFieldConfig<TData>;
  state: FormState<TData>;
  infoTooltip?: string;
} & Omit<TextFieldProps, 'name' | 'id' | 'value' | 'error'>;

export const TextFormField = <TData extends FormData>({
  field,
  config,
  state,
  infoTooltip,
  ...props
}: Props<TData>) => {
  const fieldName = field.toString();
  const label = config[field].label;

  return (
    <FormControl>
      <Stack direction="row" alignItems="center" spacing={0.25}>
        <FormLabel htmlFor={fieldName}>{label}</FormLabel>
        {infoTooltip ? (
          <Tooltip
            title={infoTooltip}
            arrow
            enterTouchDelay={0}
            slotProps={{
              tooltip: {
                sx: { maxWidth: 320, fontSize: 12 },
              },
            }}
          >
            <IconButton
              type="button"
              size="small"
              aria-label={`${label} info`}
              sx={{ p: 0.25, color: 'text.secondary' }}
            >
              <InfoOutlinedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        ) : null}
      </Stack>
      <TextField
        name={fieldName}
        id={fieldName}
        value={state.values[field]}
        error={!!state.errors[field]}
        helperText={state.errors[field] || props.helperText}
        fullWidth
        {...props}
      />
    </FormControl>
  );
};
