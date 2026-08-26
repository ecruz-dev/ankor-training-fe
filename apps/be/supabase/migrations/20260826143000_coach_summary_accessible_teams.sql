-- Team Snapshot: count teams the coach is assigned to or can access (head coach
-- or team_memberships), unique active roster athletes, completed evaluations,
-- and custom practice plans owned by the coach's auth user.
CREATE OR REPLACE FUNCTION public.get_coach_summary(p_org_id uuid, p_coach_id uuid)
RETURNS TABLE(
  total_teams bigint,
  total_athletes bigint,
  total_evaluations bigint,
  total_plans_share bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  with coach_teams as (
    select t.id
    from public.teams t
    where t.org_id = p_org_id
      and t.is_active = true
      and (
        t.coach_id = p_coach_id
        or exists (
          select 1
          from public.team_memberships tm
          where tm.team_id = t.id
            and tm.coach_id = p_coach_id
        )
      )
  )
  select
    coalesce((
      select count(*)
      from coach_teams
    ), 0)::bigint as total_teams,
    coalesce((
      select count(distinct ta.athlete_id)
      from public.team_athletes ta
      inner join public.athletes a
        on a.id = ta.athlete_id
      where ta.team_id in (select id from coach_teams)
        and ta.status = 'active'
        and a.status = 'active'
        and a.org_id = p_org_id
    ), 0)::bigint as total_athletes,
    coalesce((
      select count(*)
      from public.evaluations e
      where e.coach_id = p_coach_id
        and e.org_id = p_org_id
        and e.status = 'completed'
    ), 0)::bigint as total_evaluations,
    coalesce((
      select count(*)
      from public.practice_plans pp
      inner join public.coaches c
        on c.user_id = pp.owner_user_id
      where c.id = p_coach_id
        and c.org_id = p_org_id
        and pp.org_id = p_org_id
        and pp.type = 'custom'
    ), 0)::bigint as total_plans_share;
$function$;
