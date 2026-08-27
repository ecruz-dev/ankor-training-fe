import * as React from 'react';
import { getDrillMediaPlay } from '../../drills/services/drillsService';
import type { ReportVideo } from '../data/mockEvaluationReports';

export type DrillPlayState = {
  readonly open: boolean;
  readonly drill: ReportVideo | null;
  readonly url: string | null;
  readonly loading: boolean;
  readonly error: string | null;
};

export type UseDrillPlayResult = {
  readonly playState: DrillPlayState;
  readonly openDrillPlay: (drill: ReportVideo) => void;
  readonly closeDrillPlay: () => void;
};

const IDLE_PLAY_STATE: DrillPlayState = {
  open: false,
  drill: null,
  url: null,
  loading: false,
  error: null,
};

export const useDrillPlay = (orgId: string | null): UseDrillPlayResult => {
  const [playState, setPlayState] = React.useState<DrillPlayState>(IDLE_PLAY_STATE);
  const playRequestIdRef = React.useRef(0);

  const openDrillPlay = React.useCallback(
    (drill: ReportVideo): void => {
      const resolvedOrgId = orgId?.trim();
      if (!resolvedOrgId) {
        setPlayState({
          open: true,
          drill,
          url: null,
          loading: false,
          error: 'Missing org_id for this account.',
        });
        return;
      }
      if (!drill.id) {
        setPlayState({
          open: true,
          drill,
          url: null,
          loading: false,
          error: 'Missing drill id.',
        });
        return;
      }

      setPlayState({
        open: true,
        drill,
        url: null,
        loading: true,
        error: null,
      });

      const requestId = ++playRequestIdRef.current;
      void (async () => {
        try {
          const response = await getDrillMediaPlay(drill.id, { orgId: resolvedOrgId });
          if (playRequestIdRef.current !== requestId) return;
          if (!response.ok) {
            throw new Error(response.error);
          }
          setPlayState((prev) => ({
            ...prev,
            url: response.play_url,
            loading: false,
          }));
        } catch (err) {
          if (playRequestIdRef.current !== requestId) return;
          setPlayState((prev) => ({
            ...prev,
            error: err instanceof Error ? err.message : 'Failed to load drill video.',
            loading: false,
          }));
        }
      })();
    },
    [orgId],
  );

  const closeDrillPlay = React.useCallback((): void => {
    playRequestIdRef.current += 1;
    setPlayState(IDLE_PLAY_STATE);
  }, []);

  return { playState, openDrillPlay, closeDrillPlay };
};
