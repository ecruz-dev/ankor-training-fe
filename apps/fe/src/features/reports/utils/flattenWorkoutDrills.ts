import type { EvaluationWorkoutDrillLevel } from '../../evaluations/api/types';
import type { ReportVideo } from '../data/mockEvaluationReports';

const MAX_WORKOUT_DRILLS = 5;

const durationLabel = (value: string | number | null): string => {
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return '';
};

const levelOrder = (level: number | null): number =>
  typeof level === 'number' && Number.isFinite(level) ? level : Number.POSITIVE_INFINITY;

export const flattenWorkoutDrills = (rows: readonly EvaluationWorkoutDrillLevel[]): readonly ReportVideo[] => {
  const seen = new Set<string>();
  const drills: ReportVideo[] = [];
  const orderedRows = [...rows].sort((a, b) => levelOrder(a.level) - levelOrder(b.level));

  for (const row of orderedRows) {
    const levelDrills = Array.isArray(row.drills) ? row.drills : [];
    for (const [drillIndex, drill] of levelDrills.entries()) {
      if (drills.length >= MAX_WORKOUT_DRILLS) {
        return drills;
      }

      const id = drill.id || `drill-${row.level ?? 'level'}-${drillIndex}`;
      if (seen.has(id)) {
        continue;
      }
      seen.add(id);

      drills.push({
        id,
        title: drill.title || 'Drill',
        duration: durationLabel(drill.duration),
        thumbnailUrl: drill.thumbnailUrl,
      });
    }
  }

  return drills;
};
