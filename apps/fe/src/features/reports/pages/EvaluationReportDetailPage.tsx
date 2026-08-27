import * as React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  listEvaluationImprovementSkills,
  listEvaluationSkillVideos,
  listEvaluationSubskillRatings,
  listLatestEvaluationsByEvaluation,
  type LatestEvaluationRow,
} from '../../evaluations/api/evaluationsApi';
import SkillsPlayDialog from '../../skills/components/list/SkillsPlayDialog';
import { getSkillMediaPlay } from '../../skills/services/skillsService';
import { useAuth } from '../../../app/providers/AuthProvider';
import { ReportVideoGallery } from '../components/ReportVideoGallery';
import { WorkoutsTab } from '../components/WorkoutsTab';
import { type EvaluationReport, type ReportVideo } from '../data/mockEvaluationReports';
import { formatEvaluationReportDate } from '../utils/formatEvaluationReportDate';

function buildReportFromLatestRow(row: LatestEvaluationRow, evaluationId: string): EvaluationReport {
  return {
    id: row.evaluation_id || evaluationId,
    evaluationId: row.evaluation_id || evaluationId,
    athleteName: row.athlete_full_name || row.athletes_name || 'Unknown athlete',
    evaluatorName: row.coach_name || 'Administrator',
    scorecardTemplate: row.scorecard_name || 'Scorecard',
    evaluatedAt: row.date,
    focusAreas: [],
    skills: [],
    skillVideos: [],
    workouts: [],
    dataByCategory: [],
  };
}

export default function EvaluationReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { orgId, athleteId, loading: authLoading } = useAuth();
  const athleteIdParam = searchParams.get('athleteId');
  const returnTo = searchParams.get('returnTo') ?? '';
  const resolvedAthleteId = athleteId ?? athleteIdParam;
  const backPath = returnTo === 'coach' ? '/reports/coach-evaluation-reports' : '/reports/evaluation-reports';
  const [tabIndex, setTabIndex] = React.useState(0);
  const [report, setReport] = React.useState<EvaluationReport | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [skillPlayState, setSkillPlayState] = React.useState<{
    open: boolean;
    video: ReportVideo | null;
    url: string | null;
    loading: boolean;
    error: string | null;
  }>({
    open: false,
    video: null,
    url: null,
    loading: false,
    error: null,
  });
  const skillPlayRequestIdRef = React.useRef(0);

  const loadReport = React.useCallback(async () => {
    if (!id) {
      setReport(null);
      setError('Missing evaluation id.');
      setLoading(false);
      return;
    }

    if (!orgId) {
      setReport(null);
      setError('Missing org_id for this account.');
      setLoading(false);
      return;
    }

    if (!resolvedAthleteId) {
      setReport(null);
      setError('Missing athlete id for this report.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const [{ rows }, { rows: improvementRows }, { rows: skillVideoRows }, { rows: subskillRatingsRows }] =
        await Promise.all([
          listLatestEvaluationsByEvaluation({
            orgId,
            athleteId: resolvedAthleteId,
            evaluationId: id,
            limit: 200,
            offset: 0,
          }),
          listEvaluationImprovementSkills({
            orgId,
            athleteId: resolvedAthleteId,
            evaluationId: id,
            limit: 200,
            offset: 0,
          }),
          listEvaluationSkillVideos({
            orgId,
            athleteId: resolvedAthleteId,
            evaluationId: id,
            limit: 200,
            offset: 0,
          }),
          listEvaluationSubskillRatings({
            orgId,
            athleteId: resolvedAthleteId,
            evaluationId: id,
            limit: 200,
            offset: 0,
          }),
        ]);
      const row = rows[0];

      if (!row) {
        setReport(null);
        setError('Report not found');
        return;
      }

      const focusAreas = improvementRows.map((item, index) => {
        const rating = typeof item.rating === 'number' ? item.rating : Number(item.rating);
        const score = Number.isFinite(rating) ? rating : 0;

        return {
          id: item.skill_id || item.skill_name || item.evaluation_id || `focus-${index}`,
          name: item.skill_name || 'Unknown skill',
          score,
        };
      });

      const skillVideos = skillVideoRows.map((item, index) => {
        const skillId = typeof item.skill_id === 'string' && item.skill_id.trim() ? item.skill_id.trim() : null;
        const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Skill video';
        const objectPath = typeof item.object_path === 'string' ? item.object_path.trim() : '';
        const playUrl = typeof item.url === 'string' && item.url.trim() ? item.url.trim() : null;
        const thumbnailUrl = objectPath.startsWith('http') ? objectPath : null;
        const rating = typeof item.rating === 'number' ? item.rating : Number(item.rating);
        const tag = Number.isFinite(rating) ? `Rating ${rating}` : null;

        return {
          id: skillId || item.object_path || item.evaluation_id || `skill-video-${index}`,
          skillId,
          title,
          duration: '',
          thumbnailUrl,
          playUrl,
          tag,
        };
      });

      const dataByCategory = subskillRatingsRows.map((category, index) => {
        const categoryId = category.id || `category-${index}`;
        const name = category.name || 'Category';
        const rawSubskills = Array.isArray(category.subskills) ? category.subskills : [];
        const subskills = rawSubskills.map((subskill, subIndex) => {
          const score = typeof subskill.score === 'number' ? subskill.score : Number(subskill.score);
          return {
            id: subskill.id || `${categoryId}-sub-${subIndex}`,
            name: subskill.name || 'Subskill',
            score: Number.isFinite(score) ? score : 0,
          };
        });

        return { id: categoryId, name, subskills };
      });

      setReport({
        ...buildReportFromLatestRow(row, id),
        focusAreas,
        skillVideos,
        dataByCategory,
      });
    } catch (err) {
      console.error('Failed to load evaluation report', err);
      setReport(null);
      setError('Failed to load evaluation report');
    } finally {
      setLoading(false);
    }
  }, [id, orgId, resolvedAthleteId]);

  React.useEffect(() => {
    if (authLoading) return;
    void loadReport();
  }, [authLoading, loadReport]);

  const isLoading = loading || authLoading;

  const openSkillPlay = React.useCallback(
    (video: ReportVideo) => {
      const directPlayUrl = video.playUrl?.trim() || null;
      const skillId = video.skillId?.trim() || null;
      const resolvedOrgId = orgId?.trim();

      if (!resolvedOrgId) {
        setSkillPlayState({
          open: true,
          video,
          url: directPlayUrl,
          loading: false,
          error: directPlayUrl ? null : 'Missing org_id for this account.',
        });
        return;
      }

      if (!skillId) {
        setSkillPlayState({
          open: true,
          video,
          url: directPlayUrl,
          loading: false,
          error: directPlayUrl ? null : 'Missing skill id for this video.',
        });
        return;
      }

      setSkillPlayState({
        open: true,
        video,
        url: null,
        loading: true,
        error: null,
      });

      const requestId = ++skillPlayRequestIdRef.current;
      void (async () => {
        try {
          const response = await getSkillMediaPlay(skillId, {
            orgId: resolvedOrgId,
          });
          if (skillPlayRequestIdRef.current !== requestId) return;
          setSkillPlayState((prev) => ({
            ...prev,
            url: response.play_url,
            loading: false,
          }));
        } catch (err) {
          if (skillPlayRequestIdRef.current !== requestId) return;
          setSkillPlayState((prev) => ({
            ...prev,
            url: directPlayUrl,
            error: directPlayUrl ? null : err instanceof Error ? err.message : 'Failed to load skill video.',
            loading: false,
          }));
        }
      })();
    },
    [orgId],
  );

  const closeSkillPlay = React.useCallback(() => {
    skillPlayRequestIdRef.current += 1;
    setSkillPlayState({
      open: false,
      video: null,
      url: null,
      loading: false,
      error: null,
    });
  }, []);

  if (isLoading) {
    return (
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Loading evaluation report...
          </Typography>
          <Button variant="outlined" onClick={() => navigate(backPath)}>
            Back to reports
          </Button>
        </Stack>
      </Box>
    );
  }

  if (!report) {
    return (
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        <Stack spacing={2}>
          <Typography variant="h6" color={error ? 'error' : undefined}>
            {error ?? 'Report not found'}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            {error ? (
              <Button size="small" variant="outlined" onClick={loadReport}>
                Retry
              </Button>
            ) : null}
            <Button variant="text" onClick={() => navigate(backPath)}>
              Back to reports
            </Button>
          </Stack>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {report.scorecardTemplate}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatEvaluationReportDate(report.evaluatedAt)}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Button variant="outlined" onClick={() => navigate(`/evaluations/${report.evaluationId}`)}>
              See full evaluation
            </Button>
            <Button variant="text" onClick={() => navigate(backPath)}>
              Back to reports
            </Button>
          </Stack>
        </Stack>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <LabelValue label="Name" value={report.athleteName} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <LabelValue label="Date" value={formatEvaluationReportDate(report.evaluatedAt)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <LabelValue label="Evaluator" value={report.evaluatorName} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <LabelValue label="Evaluation ID" value={String(report.evaluationId)} />
            </Grid>
          </Grid>
        </Paper>

        <Paper variant="outlined">
          <Tabs value={tabIndex} onChange={(_, value) => setTabIndex(value)} variant="scrollable" scrollButtons="auto">
            <Tab label="Skills" />
            <Tab label="Data" />
            <Tab label="Workouts" />
          </Tabs>
          <Divider />
          <Box sx={{ p: { xs: 2, md: 3 } }}>
            {tabIndex === 0 && <SkillsTab report={report} onPlaySkillVideo={openSkillPlay} />}
            {tabIndex === 1 && <DataTab report={report} />}
            {tabIndex === 2 && (
              <WorkoutsTab orgId={orgId} athleteId={resolvedAthleteId} evaluationId={report.evaluationId} />
            )}
          </Box>
        </Paper>
      </Stack>

      <SkillsPlayDialog
        open={skillPlayState.open}
        skillName={skillPlayState.video?.title ?? null}
        loading={skillPlayState.loading}
        error={skillPlayState.error}
        playUrl={skillPlayState.url}
        onClose={closeSkillPlay}
      />
    </Box>
  );
}

function LabelValue({ label, value }: { label: string; value: string }) {
  return (
    <Stack spacing={0.5}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="subtitle1" fontWeight={600}>
        {value}
      </Typography>
    </Stack>
  );
}

function SkillsTab({
  report,
  onPlaySkillVideo,
}: {
  report: EvaluationReport;
  onPlaySkillVideo: (video: ReportVideo) => void;
}) {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
          Areas of Focus/Improvement (0-5)
        </Typography>
        <Grid container spacing={2}>
          {report.focusAreas.map((area) => (
            <Grid item xs={12} sm={6} md={4} key={area.id}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Stack spacing={1}>
                  <Typography fontWeight={600}>{area.name}</Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <LinearProgress
                      variant="determinate"
                      value={(area.score / 5) * 100}
                      sx={{ flex: 1, height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="body2" fontWeight={600}>
                      {area.score.toFixed(1)}
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
          Skills
        </Typography>
        <Grid container spacing={2}>
          {report.skills.map((skill) => (
            <Grid item xs={12} sm={6} md={4} key={skill.id}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip size="small" label={skill.category} />
                    <Chip size="small" color="primary" label={`Score ${skill.score.toFixed(1)}`} />
                  </Stack>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {skill.name}
                  </Typography>
                  {skill.notes ? (
                    <Typography variant="body2" color="text.secondary">
                      {skill.notes}
                    </Typography>
                  ) : null}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
          Skill videos
        </Typography>
        <ReportVideoGallery
          videos={report.skillVideos}
          emptyLabel="No skill videos yet."
          onVideoClick={onPlaySkillVideo}
        />
      </Box>
    </Stack>
  );
}

function DataTab({ report }: { report: EvaluationReport }) {
  return (
    <Stack spacing={2}>
      {report.dataByCategory.map((category) => (
        <Paper key={category.id} variant="outlined" sx={{ p: 2 }}>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            {category.name}
          </Typography>
          <Stack spacing={1}>
            {category.subskills.map((subskill) => (
              <Stack key={subskill.id} direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                <Typography variant="body2">{subskill.name}</Typography>
                <Chip size="small" label={subskill.score.toFixed(1)} color="primary" variant="outlined" />
              </Stack>
            ))}
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
}
