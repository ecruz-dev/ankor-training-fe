import Typography from '@mui/material/Typography';
import type { TermsInlineRun } from '../content/termsDocument.types';

type Props = {
  readonly runs: readonly TermsInlineRun[];
};

const shouldInsertSpace = (previous: string, next: string): boolean => {
  if (/[(["']$/.test(previous)) return false;
  if (/^[,.);:'"]/.test(next)) return false;
  return true;
};

export const TermsInlineText = ({ runs }: Props) => {
  return (
    <>
      {runs.map((run, index) => {
        const previous = index > 0 ? runs[index - 1]?.text ?? '' : '';
        const prefix = index > 0 && shouldInsertSpace(previous, run.text) ? ' ' : '';
        return (
          <Typography key={`${index}-${run.text.slice(0, 24)}`} component="span" fontWeight={run.bold ? 700 : 400}>
            {prefix}
            {run.text}
          </Typography>
        );
      })}
    </>
  );
};
