/** Seeded evaluation report ids from apps/be/supabase/seeds/e2e.sql */
export const e2eEvaluationReport = {
  evaluationId: '0e2e0a00-0001-4000-8000-000000000090',
  athleteId: '0e2e0a00-0001-4000-8000-000000000070',
  scorecardName: 'E2E Offensive Scorecard',
  athleteName: 'E2E Athlete',
  evaluatorName: 'E2E Coach',
  skillName: 'Shot Speed',
  categoryName: 'Shooting',
  ratingLabel: '2.0',
  drillName: 'Wall Ball Stickwork',
  excludedDrillName: 'Box Out Shuffle GB',
  durationLabel: '10 min',
  drillNames: [
    'Wall Ball Stickwork',
    'Approach-Check-Recover',
    'Dodge-Shoot Entire WO From Behind',
    '2 Man + Wall Passing',
    'Backpedal Shuffle Footwork',
  ],
} as const;
