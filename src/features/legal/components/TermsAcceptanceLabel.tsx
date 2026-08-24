import type { MouseEvent } from 'react';
import Link from '@mui/material/Link';
import { PRIVACY_PATH, TERMS_PATH } from '../constants';

export const TermsAcceptanceLabel = () => {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
  };

  return (
    <>
      I agree to the{' '}
      <Link
        href={TERMS_PATH}
        target="_blank"
        rel="noopener noreferrer"
        underline="hover"
        onClick={handleClick}
        onMouseDown={handleClick}
      >
        Terms of Service
      </Link>{' '}
      and{' '}
      <Link
        href={PRIVACY_PATH}
        target="_blank"
        rel="noopener noreferrer"
        underline="hover"
        onClick={handleClick}
        onMouseDown={handleClick}
      >
        Privacy Policy
      </Link>
      .
    </>
  );
};
