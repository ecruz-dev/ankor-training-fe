import {
  Button,
  InputAdornment,
  Paper,
  Stack,
  TextField,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

export type EvaluationReportListFiltersProps = {
  readonly athleteQuery: string;
  readonly dateQuery: string;
  readonly onAthleteQueryChange: (value: string) => void;
  readonly onDateQueryChange: (value: string) => void;
  readonly onClear: () => void;
};

export const EvaluationReportListFilters = ({
  athleteQuery,
  dateQuery,
  onAthleteQueryChange,
  onDateQueryChange,
  onClear,
}: EvaluationReportListFiltersProps) => {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack
        spacing={2}
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'stretch', md: 'center' }}
      >
        <TextField
          size="small"
          label="Athlete"
          value={athleteQuery}
          onChange={(event) => onAthleteQueryChange(event.target.value)}
          placeholder="Search by athlete name"
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          size="small"
          type="date"
          label="Date"
          value={dateQuery}
          onChange={(event) => onDateQueryChange(event.target.value)}
          fullWidth
          InputLabelProps={{ shrink: true }}
        />

        <Button variant="outlined" onClick={onClear}>
          Clear
        </Button>
      </Stack>
    </Paper>
  );
};
