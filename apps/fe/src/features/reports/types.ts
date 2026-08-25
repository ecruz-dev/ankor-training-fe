export type EvaluationReportSummary = {
  readonly id: string;
  readonly evaluationId: string;
  readonly athleteId: string;
  readonly athleteName: string;
  readonly evaluatorName: string;
  readonly scorecardTemplate: string;
  readonly evaluatedAt: string;
};
