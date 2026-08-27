import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export type EvaluationWorkoutDrillVideo = {
  readonly id: string;
  readonly title: string;
  readonly duration: string;
  readonly thumbnailUrl: string | null;
};

export type EvaluationWorkoutDrillLevel = {
  readonly level: number;
  readonly title: string;
  readonly targetReps: number | null;
  readonly drills: EvaluationWorkoutDrillVideo[];
};

export type EvaluationWorkoutDrillsQuery = {
  readonly org_id: string;
  readonly athlete_id: string;
  readonly evaluation_id: string;
};

export type EvaluationWorkoutDrillsResult = {
  readonly data: EvaluationWorkoutDrillLevel[];
  readonly count: number;
  readonly error: unknown;
};

type WorkoutDrillMapRow = {
  readonly skill_id: string | null;
  readonly drill_id: string;
  readonly level: number | null;
};

type DrillMediaPreview = {
  readonly title: string;
  readonly thumbnailUrl: string | null;
};

type DrillMeta = {
  readonly name: string;
  readonly durationMin: number | null;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asNonEmptyString = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null;

const asFiniteNumber = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const emptyResult = (error: unknown = null): EvaluationWorkoutDrillsResult => ({
  data: [],
  count: 0,
  error,
});

const parseWorkoutDrillMapRow = (value: unknown): WorkoutDrillMapRow | null => {
  if (!isRecord(value)) return null;
  const drill_id = asNonEmptyString(value.drill_id);
  if (!drill_id) return null;
  const skill_id = asNonEmptyString(value.skill_id);
  return {
    skill_id,
    drill_id,
    level: asFiniteNumber(value.level),
  };
};

const skillKey = (row: WorkoutDrillMapRow): string => row.skill_id ?? `drill:${row.drill_id}`;

const levelOrder = (level: number | null): number => (level === null ? Number.POSITIVE_INFINITY : level);

const pickFirstMappedDrillPerSkill = (rows: readonly WorkoutDrillMapRow[]): readonly WorkoutDrillMapRow[] => {
  const picked = new Map<string, WorkoutDrillMapRow>();
  for (const row of rows) {
    const key = skillKey(row);
    const existing = picked.get(key);
    if (!existing || levelOrder(row.level) < levelOrder(existing.level)) {
      picked.set(key, row);
    }
  }
  return [...picked.values()];
};

const durationLabel = (durationMin: number | null): string => {
  if (durationMin === null || durationMin <= 0) return '';
  return `${durationMin} min`;
};

const parseMediaPreview = (
  value: unknown,
): { readonly drillId: string; readonly preview: DrillMediaPreview } | null => {
  if (!isRecord(value)) return null;
  const drillId = asNonEmptyString(value.drill_id);
  if (!drillId) return null;
  const thumbnailRaw = value.thumbnail_url;
  return {
    drillId,
    preview: {
      title: typeof value.title === 'string' ? value.title : '',
      thumbnailUrl: typeof thumbnailRaw === 'string' ? thumbnailRaw : null,
    },
  };
};

const parseDrillMeta = (value: unknown): { readonly id: string; readonly meta: DrillMeta } | null => {
  if (!isRecord(value)) return null;
  const id = asNonEmptyString(value.id);
  if (!id) return null;
  return {
    id,
    meta: {
      name: typeof value.name === 'string' ? value.name : '',
      durationMin: asFiniteNumber(value.duration_min),
    },
  };
};

const toVideo = (
  row: WorkoutDrillMapRow,
  mediaByDrill: ReadonlyMap<string, DrillMediaPreview>,
  metaByDrill: ReadonlyMap<string, DrillMeta>,
): EvaluationWorkoutDrillVideo => {
  const media = mediaByDrill.get(row.drill_id);
  const meta = metaByDrill.get(row.drill_id);
  const mediaTitle = media?.title.trim() ?? '';
  const drillName = meta?.name.trim() ?? '';
  return {
    id: row.drill_id,
    title: mediaTitle || drillName,
    duration: durationLabel(meta?.durationMin ?? null),
    thumbnailUrl: media?.thumbnailUrl ?? null,
  };
};

export const loadEvaluationWorkoutDrills = async (
  client: SupabaseClient,
  query: EvaluationWorkoutDrillsQuery,
): Promise<EvaluationWorkoutDrillsResult> => {
  const { org_id, athlete_id, evaluation_id } = query;

  const { data: drillRows, error: drillsError } = await client
    .from('evaluation_workout_drills')
    .select('skill_id, drill_id, level')
    .eq('org_id', org_id)
    .eq('athlete_id', athlete_id)
    .eq('evaluation_id', evaluation_id);

  if (drillsError) {
    return emptyResult(drillsError);
  }

  const mappedRows = (Array.isArray(drillRows) ? drillRows : [])
    .map(parseWorkoutDrillMapRow)
    .filter((row): row is WorkoutDrillMapRow => row !== null);
  const selectedRows = pickFirstMappedDrillPerSkill(mappedRows);
  if (selectedRows.length === 0) {
    return emptyResult();
  }

  const drillIds = [...new Set(selectedRows.map((row) => row.drill_id))];

  const [mediaResult, drillMetaResult] = await Promise.all([
    client
      .from('drill_media')
      .select('drill_id, title, thumbnail_url, sort_order')
      .in('drill_id', drillIds)
      .order('sort_order', { ascending: true }),
    client.from('drills').select('id, name, duration_min').eq('org_id', org_id).in('id', drillIds),
  ]);

  if (mediaResult.error) {
    return emptyResult(mediaResult.error);
  }
  if (drillMetaResult.error) {
    return emptyResult(drillMetaResult.error);
  }

  const mediaByDrill = new Map<string, DrillMediaPreview>();
  for (const row of mediaResult.data ?? []) {
    const parsed = parseMediaPreview(row);
    if (!parsed || mediaByDrill.has(parsed.drillId)) continue;
    mediaByDrill.set(parsed.drillId, parsed.preview);
  }

  const metaByDrill = new Map<string, DrillMeta>();
  for (const row of drillMetaResult.data ?? []) {
    const parsed = parseDrillMeta(row);
    if (!parsed) continue;
    metaByDrill.set(parsed.id, parsed.meta);
  }

  const drills = selectedRows.map((row) => toVideo(row, mediaByDrill, metaByDrill));

  return {
    data: [
      {
        level: 1,
        title: '',
        targetReps: null,
        drills,
      },
    ],
    count: 1,
    error: null,
  };
};
