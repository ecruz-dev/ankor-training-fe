import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';
import type { LegalInlineRun } from '../content/legalDocument.types';

type Props = {
  readonly runs: readonly LegalInlineRun[];
};

const shouldInsertSpace = (previous: string, next: string): boolean => {
  if (/\s$/.test(previous) || /^\s/.test(next)) return false;
  if (/[(["']$/.test(previous)) return false;
  if (/^[,.);:'"]/.test(next)) return false;
  return true;
};

export const LegalInlineText = ({ runs }: Props) => {
  return (
    <>
      {runs.map((run, index) => {
        const previous = index > 0 ? runs[index - 1]?.text ?? '' : '';
        const prefix = index > 0 && shouldInsertSpace(previous, run.text) ? ' ' : '';
        const key = `${index}-${run.text.slice(0, 24)}`;
        const fontWeight = run.bold ? 700 : 400;

        if (run.href) {
          return (
            <Link
              key={key}
              component={RouterLink}
              to={run.href}
              underline="hover"
              fontWeight={fontWeight}
            >
              {prefix}
              {run.text}
            </Link>
          );
        }

        return (
          <Typography key={key} component="span" fontWeight={fontWeight}>
            {prefix}
            {run.text}
          </Typography>
        );
      })}
    </>
  );
};
