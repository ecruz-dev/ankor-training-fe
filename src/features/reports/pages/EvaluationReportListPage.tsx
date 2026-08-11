import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useRole } from '../../../shared/auth/roles';
import { EvaluationReportListContent } from '../components/EvaluationReportListContent';
import { EvaluationReportListLayout } from '../components/EvaluationReportListLayout';
import { useReportList } from '../hooks/useReportList';
import type { EvaluationReportSummary } from '../types';

export default function EvaluationReportListPage() {
  const navigate = useNavigate();
  const { orgId, athleteId, user, profile, loading: authLoading } = useAuth();
  const { isParent, isAnyAdmin } = useRole(profile);
  const userId = profile?.id ?? user?.id ?? null;

  const requiredId = isParent ? userId : athleteId;
  const enabled = isAnyAdmin || Boolean(requiredId);

  const listQuery = React.useMemo(() => {
    if (isAnyAdmin) return undefined;
    if (isParent) {
      return {
        userId: requiredId!,
        limit: 10,
        offset: 0,
      };
    }
    return {
      athleteId: requiredId!,
      limit: 10,
      offset: 0,
    };
  }, [isAnyAdmin, isParent, requiredId]);

  const { reports, error, isLoading, loadReports } = useReportList({
    orgId,
    authLoading,
    enabled,
    blockedError: enabled
      ? null
      : `Missing ${isParent ? 'user' : 'athlete'} id for this account.`,
    query: listQuery,
  });

  const handleViewReport = (report: EvaluationReportSummary) => {
    if (isParent && report.athleteId) {
      const params = new URLSearchParams();
      params.set('athleteId', report.athleteId);
      const query = params.toString();
      navigate(`/reports/evaluation-reports/${report.id}${query ? `?${query}` : ''}`);
      return;
    }
    navigate(`/reports/evaluation-reports/${report.id}`);
  };

  return (
    <EvaluationReportListLayout description="Review your latest evaluations and open any report for details.">
      <EvaluationReportListContent
        reports={reports}
        error={error}
        isLoading={isLoading}
        onRetry={loadReports}
        onViewReport={handleViewReport}
      />
    </EvaluationReportListLayout>
  );
}
