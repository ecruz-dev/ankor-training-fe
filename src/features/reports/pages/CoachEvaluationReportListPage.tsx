import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { EvaluationReportListContent } from '../components/EvaluationReportListContent';
import { EvaluationReportListFilters } from '../components/EvaluationReportListFilters';
import { EvaluationReportListLayout } from '../components/EvaluationReportListLayout';
import { useEvaluationReportFilters } from '../hooks/useEvaluationReportFilters';
import { useReportList } from '../hooks/useReportList';
import type { EvaluationReportSummary } from '../types';

export default function CoachEvaluationReportListPage() {
  const navigate = useNavigate();
  const { orgId, loading: authLoading } = useAuth();
  const {
    athleteQuery,
    dateQuery,
    setAthleteQuery,
    setDateQuery,
    clearFilters,
    filterReports,
  } = useEvaluationReportFilters();

  const { reports, error, isLoading, loadReports } = useReportList({
    orgId,
    authLoading,
    query: {
      limit: 50,
      offset: 0,
      date: dateQuery || undefined,
    },
  });

  const filteredReports = React.useMemo(
    () => filterReports(reports),
    [filterReports, reports],
  );

  const handleViewReport = (report: EvaluationReportSummary) => {
    const params = new URLSearchParams();
    if (report.athleteId) params.set('athleteId', report.athleteId);
    params.set('returnTo', 'coach');
    const query = params.toString();
    navigate(`/reports/evaluation-reports/${report.id}${query ? `?${query}` : ''}`);
  };

  return (
    <EvaluationReportListLayout description="Review recent evaluations and open any report for details.">
      <EvaluationReportListFilters
        athleteQuery={athleteQuery}
        dateQuery={dateQuery}
        onAthleteQueryChange={setAthleteQuery}
        onDateQueryChange={setDateQuery}
        onClear={clearFilters}
      />
      <EvaluationReportListContent
        reports={filteredReports}
        error={error}
        isLoading={isLoading}
        onRetry={loadReports}
        onViewReport={handleViewReport}
        showAthleteLine
      />
    </EvaluationReportListLayout>
  );
}
