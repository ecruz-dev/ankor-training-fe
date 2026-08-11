import { useMemo } from 'react';
import { useRole } from '../../../shared/auth/roles';
import { AuthLoginUser } from '../../settings/services/usersService';

export type RoleBucket = 'admin' | 'coach' | 'athlete' | 'unknown';

export const useRoleBucket = (profile?: AuthLoginUser | null): RoleBucket => {
  const { isAnyAdmin, isCoach, isAthlete, isParent } = useRole(profile);

  const bucket = useMemo((): RoleBucket => {
    if (isAnyAdmin) return 'admin';
    if (isCoach) return 'coach';
    if (isAthlete || isParent) return 'athlete';

    return 'unknown';
  }, [isAnyAdmin, isCoach, isAthlete, isParent]);

  return bucket;
};
