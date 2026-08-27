-- Tracked seed for Playwright and agent sessions.
-- Credentials must match e2e/fixtures/e2eOwner.ts and e2e/fixtures/e2eCoach.ts. Password is e2e-password-1!
-- Applied only via `pnpm e2e:reset` / Playwright global setup (`--sql-paths`), not daily local dumps.
--
-- Thin happy-path club: owner, coach, one team, one athlete, a small lacrosse library.
-- Do not dump prod_clean.sql.

INSERT INTO public.sports (id, code, name)
VALUES
  ('e252ebdf-a9f5-4f99-8e08-48d7afbabd9c', 'lacrosse', 'Lacrosse'),
  ('d4db1bea-5df9-4d15-9a5a-ac2fe8d24b2c', 'soccer', 'Soccer'),
  ('c059b081-a9b5-4e1d-a0f4-01e8ae70a508', 'basketball', 'Basketball');

INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  phone_change,
  phone_change_token,
  email_change_token_current,
  email_change_confirm_status,
  reauthentication_token,
  is_sso_user,
  is_anonymous
)
VALUES
  (
    '00000000-0000-0000-0000-000000000000',
    '0e2e0a00-0001-4000-8000-000000000002',
    'authenticated',
    'authenticated',
    'admin@e2e.local',
    extensions.crypt('e2e-password-1!', extensions.gen_salt('bf')),
    now(),
    '',
    '',
    '',
    '',
    '{"provider":"email","providers":["email"]}',
    '{"role":"owner","first_name":"E2E","last_name":"Owner","email_verified":true}',
    now(),
    now(),
    '',
    '',
    '',
    0,
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '0e2e0a00-0001-4000-8000-000000000010',
    'authenticated',
    'authenticated',
    'coach@e2e.local',
    extensions.crypt('e2e-password-1!', extensions.gen_salt('bf')),
    now(),
    '',
    '',
    '',
    '',
    '{"provider":"email","providers":["email"]}',
    '{"role":"coach","first_name":"E2E","last_name":"Coach","full_name":"E2E Coach","email_verified":true}',
    now(),
    now(),
    '',
    '',
    '',
    0,
    '',
    false,
    false
  );

INSERT INTO auth.identities (
  provider_id,
  user_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at,
  id
)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000002',
    '0e2e0a00-0001-4000-8000-000000000002',
    '{"sub":"0e2e0a00-0001-4000-8000-000000000002","email":"admin@e2e.local","email_verified":true,"phone_verified":false}',
    'email',
    now(),
    now(),
    now(),
    '0e2e0a00-0001-4000-8000-000000000003'
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000010',
    '0e2e0a00-0001-4000-8000-000000000010',
    '{"sub":"0e2e0a00-0001-4000-8000-000000000010","email":"coach@e2e.local","email_verified":true,"phone_verified":false}',
    'email',
    now(),
    now(),
    now(),
    '0e2e0a00-0001-4000-8000-000000000011'
  );

INSERT INTO public.organizations (id, name, slug, program_gender, sport_id)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000001',
  'E2E Club',
  'e2e-club',
  'coed',
  'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c'
);

INSERT INTO public.profiles (
  id,
  user_id,
  full_name,
  first_name,
  last_name,
  email,
  role,
  default_org_id,
  terms_accepted,
  terms_accepted_at
)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000002',
    '0e2e0a00-0001-4000-8000-000000000002',
    'E2E Owner',
    'E2E',
    'Owner',
    'admin@e2e.local',
    'owner',
    '0e2e0a00-0001-4000-8000-000000000001',
    true,
    now()
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000010',
    '0e2e0a00-0001-4000-8000-000000000010',
    'E2E Coach',
    'E2E',
    'Coach',
    'coach@e2e.local',
    'coach',
    '0e2e0a00-0001-4000-8000-000000000001',
    true,
    now()
  );

INSERT INTO public.org_memberships (org_id, user_id, role, is_active)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000002',
    'owner',
    true
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000010',
    'coach',
    true
  );

INSERT INTO public.coaches (id, org_id, user_id, sport_id, full_name, email)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000012',
  '0e2e0a00-0001-4000-8000-000000000001',
  '0e2e0a00-0001-4000-8000-000000000010',
  'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
  'E2E Coach',
  'coach@e2e.local'
);

INSERT INTO public.positions (id, sport_id, code, name)
VALUES
  ('7782da84-3141-401e-916a-66524dacbfcf', 'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c', 'A', 'Attack'),
  ('64669c53-44c3-48fc-8fbf-cb2c157675d0', 'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c', 'M', 'Midfield'),
  ('0eea483b-3700-4517-875c-8fecb6f7fbeb', 'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c', 'D', 'Defense'),
  ('c409fe1d-b876-4009-b7a6-b432759991ea', 'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c', 'G', 'Goalie');

INSERT INTO public.teams (id, org_id, sport_id, name, is_active, coach_id)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000004',
  '0e2e0a00-0001-4000-8000-000000000001',
  'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
  'E2E Team',
  true,
  '0e2e0a00-0001-4000-8000-000000000012'
);

INSERT INTO public.segments (id, org_id, name, position, created_by)
VALUES
  ('0e2e0a00-0001-4000-8000-000000000020', '0e2e0a00-0001-4000-8000-000000000001', 'Stickwork', 1, '0e2e0a00-0001-4000-8000-000000000002'),
  ('0e2e0a00-0001-4000-8000-000000000022', '0e2e0a00-0001-4000-8000-000000000001', 'GBs', 2, '0e2e0a00-0001-4000-8000-000000000002');

INSERT INTO public.skills (
  id,
  org_id,
  sport_id,
  category,
  title,
  description,
  level,
  visibility,
  status,
  created_by
)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000030',
    '0e2e0a00-0001-4000-8000-000000000001',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    'Shooting',
    'Shot Speed',
    'The ability to shoot the ball with high velocity.',
    'all',
    'org',
    'active',
    '0e2e0a00-0001-4000-8000-000000000002'
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000031',
    '0e2e0a00-0001-4000-8000-000000000001',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    'Shooting',
    'Shot Accuracy',
    'The ability to hit targeted spots with consistency.',
    'all',
    'org',
    'active',
    '0e2e0a00-0001-4000-8000-000000000002'
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000032',
    '0e2e0a00-0001-4000-8000-000000000001',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    'Stickwork',
    '2-Handedness',
    'The ability to operate confidently with either hand in game situations.',
    'all',
    'org',
    'active',
    '0e2e0a00-0001-4000-8000-000000000002'
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000033',
    '0e2e0a00-0001-4000-8000-000000000001',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    'Shooting',
    'Bounce Shooting',
    'The ability to place effective bounce shots at varying angles.',
    'all',
    'org',
    'active',
    '0e2e0a00-0001-4000-8000-000000000002'
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000034',
    '0e2e0a00-0001-4000-8000-000000000001',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    'Dodging',
    'Attacking Closeouts',
    'The ability to recognize and attack poor or off-balance closeouts.',
    'all',
    'org',
    'active',
    '0e2e0a00-0001-4000-8000-000000000002'
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000035',
    '0e2e0a00-0001-4000-8000-000000000001',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    'Dodging',
    'Change of Speed and Direction',
    'The ability to combine speed changes with sharp directional cuts.',
    'intermediate',
    'org',
    'active',
    '0e2e0a00-0001-4000-8000-000000000002'
  );

INSERT INTO public.drills (
  id,
  org_id,
  segment_id,
  sport_id,
  created_by,
  name,
  description,
  min_players,
  max_players,
  duration_min,
  level,
  visibility,
  is_archived,
  min_age,
  max_age
)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000040',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000020',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    '0e2e0a00-0001-4000-8000-000000000002',
    'Wall Ball Stickwork',
    'Wall ball feeding from Stickwork segment.',
    1,
    20,
    10,
    'beginner',
    'org',
    false,
    13,
    25
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000041',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000022',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    '0e2e0a00-0001-4000-8000-000000000002',
    'Box Out Shuffle GB',
    'Ground-ball box-out from GBs segment.',
    1,
    10,
    8,
    'beginner',
    'org',
    false,
    7,
    28
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000042',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000020',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    '0e2e0a00-0001-4000-8000-000000000002',
    'Approach-Check-Recover',
    'Approach, check, and recover footwork.',
    1,
    12,
    8,
    'beginner',
    'org',
    false,
    10,
    25
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000043',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000020',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    '0e2e0a00-0001-4000-8000-000000000002',
    'Dodge-Shoot Entire WO From Behind',
    'Dodge-and-shoot workout from behind.',
    1,
    12,
    12,
    'beginner',
    'org',
    false,
    10,
    25
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000044',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000020',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    '0e2e0a00-0001-4000-8000-000000000002',
    '2 Man + Wall Passing',
    'Two-man wall passing.',
    2,
    8,
    15,
    'beginner',
    'org',
    false,
    10,
    25
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000045',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000022',
    'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
    '0e2e0a00-0001-4000-8000-000000000002',
    'Backpedal Shuffle Footwork',
    'Defensive backpedal shuffle.',
    1,
    12,
    6,
    'beginner',
    'org',
    false,
    10,
    25
  );

INSERT INTO public.scorecard_templates (
  id,
  org_id,
  sport_id,
  name,
  description,
  is_active,
  created_by
)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000050',
  '0e2e0a00-0001-4000-8000-000000000001',
  'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
  'E2E Offensive Scorecard',
  'Minimal scorecard so evaluations can be created in e2e.',
  true,
  '0e2e0a00-0001-4000-8000-000000000002'
);

INSERT INTO public.scorecard_categories (id, template_id, name, position)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000051',
    '0e2e0a00-0001-4000-8000-000000000050',
    'Shooting',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000058',
    '0e2e0a00-0001-4000-8000-000000000050',
    'Fundamentals',
    2
  );

INSERT INTO public.scorecard_subskills (
  id,
  category_id,
  name,
  position,
  rating_min,
  rating_max,
  skill_id,
  priority
)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000052',
    '0e2e0a00-0001-4000-8000-000000000051',
    'Shot Speed',
    1,
    1,
    5,
    '0e2e0a00-0001-4000-8000-000000000030',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000053',
    '0e2e0a00-0001-4000-8000-000000000051',
    'Shot Accuracy',
    2,
    1,
    5,
    '0e2e0a00-0001-4000-8000-000000000031',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000054',
    '0e2e0a00-0001-4000-8000-000000000058',
    '2-Handedness',
    1,
    1,
    5,
    '0e2e0a00-0001-4000-8000-000000000032',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000055',
    '0e2e0a00-0001-4000-8000-000000000058',
    'Bounce Shooting',
    2,
    1,
    5,
    '0e2e0a00-0001-4000-8000-000000000033',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000056',
    '0e2e0a00-0001-4000-8000-000000000058',
    'Attacking Closeouts',
    3,
    1,
    5,
    '0e2e0a00-0001-4000-8000-000000000034',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000057',
    '0e2e0a00-0001-4000-8000-000000000058',
    'Change of Speed and Direction',
    4,
    1,
    5,
    '0e2e0a00-0001-4000-8000-000000000035',
    1
  );

INSERT INTO public.athletes (
  id,
  org_id,
  sport_id,
  first_name,
  last_name,
  full_name,
  email,
  gender,
  status,
  primary_position_id
)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000070',
  '0e2e0a00-0001-4000-8000-000000000001',
  'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
  'E2E',
  'Athlete',
  'E2E Athlete',
  'athlete@e2e.local',
  'male',
  'active',
  '7782da84-3141-401e-916a-66524dacbfcf'
);

INSERT INTO public.athlete_positions (athlete_id, position_id)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000070',
  '7782da84-3141-401e-916a-66524dacbfcf'
);

INSERT INTO public.team_athletes (team_id, athlete_id, status)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000004',
  '0e2e0a00-0001-4000-8000-000000000070',
  'active'
);

INSERT INTO public.team_memberships (id, team_id, athlete_id, coach_id)
VALUES (
  '0e2e0a00-0001-4000-8000-0000000000a1',
  '0e2e0a00-0001-4000-8000-000000000004',
  '0e2e0a00-0001-4000-8000-000000000070',
  null
);

INSERT INTO public.practice_plans (
  id,
  org_id,
  owner_user_id,
  name,
  description,
  visibility,
  status,
  type,
  estimated_minutes
)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000080',
  '0e2e0a00-0001-4000-8000-000000000001',
  '0e2e0a00-0001-4000-8000-000000000010',
  'E2E Practice Plan',
  'Created by the e2e coach.',
  'private',
  'draft',
  'custom',
  10
);

INSERT INTO public.practice_plan_items (
  id,
  plan_id,
  section_title,
  section_order,
  position,
  item_type,
  drill_id,
  title,
  duration_min
)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000083',
  '0e2e0a00-0001-4000-8000-000000000080',
  'Stickwork',
  1,
  1,
  'drill',
  '0e2e0a00-0001-4000-8000-000000000040',
  'Wall Ball Stickwork',
  10
);

INSERT INTO public.evaluations (
  id,
  org_id,
  sport_id,
  template_id,
  teams_id,
  coach_id,
  notes,
  status
)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000090',
  '0e2e0a00-0001-4000-8000-000000000001',
  'e252ebdf-a9f5-4f99-8e08-48d7afbabd9c',
  '0e2e0a00-0001-4000-8000-000000000050',
  '0e2e0a00-0001-4000-8000-000000000004',
  '0e2e0a00-0001-4000-8000-000000000012',
  'Seeded completed evaluation.',
  'completed'
);

INSERT INTO public.evaluation_items (id, evaluation_id, athlete_id, subskill_id, rating)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000092',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000030',
    2
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000097',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000031',
    4
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000098',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000032',
    2
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000099',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000033',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-00000000009a',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000034',
    2
  ),
  (
    '0e2e0a00-0001-4000-8000-00000000009b',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000035',
    2
  );

-- Dummy skill video so evaluation report detail can exercise open/close player (non-playable URL).
INSERT INTO public.skill_media (
  id,
  skill_id,
  media_type,
  title,
  url,
  storage_path,
  thumbnail_url,
  sort_order
)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000093',
  '0e2e0a00-0001-4000-8000-000000000030',
  'video',
  'E2E Shot Speed Video',
  'https://example.com/e2e-shot-speed.mp4',
  null,
  null,
  1
);

-- Public prod bucket URLs so Workouts tab can play videos on the local stack.
INSERT INTO public.skill_drill_map (org_id, skill_id, drill_id, level)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000030',
    '0e2e0a00-0001-4000-8000-000000000040',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000032',
    '0e2e0a00-0001-4000-8000-000000000044',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000033',
    '0e2e0a00-0001-4000-8000-000000000043',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000034',
    '0e2e0a00-0001-4000-8000-000000000042',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000035',
    '0e2e0a00-0001-4000-8000-000000000045',
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000030',
    '0e2e0a00-0001-4000-8000-000000000041',
    2
  );

INSERT INTO public.drill_media (
  id,
  drill_id,
  media_type,
  title,
  url,
  storage_path,
  thumbnail_url,
  sort_order
)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000096',
    '0e2e0a00-0001-4000-8000-000000000040',
    'video',
    'Wall Ball Stickwork',
    'https://uxktwhflcaknyqvjzgdi.supabase.co/storage/v1/object/public/DRILLS_MEDIA_BUCKET/orgs/7498990d-aa4c-401d-92a7-67152514858a/drills/0477565f-6670-4d2a-aa69-131750d02d4b/769459dd-86a9-40ca-b03d-806d384af172.mp4',
    null,
    null,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000a2',
    '0e2e0a00-0001-4000-8000-000000000042',
    'video',
    'Approach-Check-Recover',
    'https://uxktwhflcaknyqvjzgdi.supabase.co/storage/v1/object/public/DRILLS_MEDIA_BUCKET/orgs/7498990d-aa4c-401d-92a7-67152514858a/drills/e2bb9cad-0a41-4444-8391-c27ddd0efaeb/7842631e-d91f-4e4f-9aa4-fb5ae1100864.mp4',
    null,
    null,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000a3',
    '0e2e0a00-0001-4000-8000-000000000043',
    'video',
    'Dodge-Shoot Entire WO From Behind',
    'https://uxktwhflcaknyqvjzgdi.supabase.co/storage/v1/object/public/DRILLS_MEDIA_BUCKET/orgs/7498990d-aa4c-401d-92a7-67152514858a/drills/626aff2d-8dd6-4208-b010-3c3ba4ab9ec7/0e74dad9-2cd5-48a1-8d8b-d1302db0a4c9.mp4',
    null,
    null,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000a4',
    '0e2e0a00-0001-4000-8000-000000000044',
    'video',
    '2 Man + Wall Passing',
    'https://uxktwhflcaknyqvjzgdi.supabase.co/storage/v1/object/public/DRILLS_MEDIA_BUCKET/orgs/7498990d-aa4c-401d-92a7-67152514858a/drills/ba69c72b-e891-41e0-a459-caaa739bf93a/2962bdbe-c3fe-45d2-ae3a-b9a4837b40c1.mp4',
    null,
    null,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000a5',
    '0e2e0a00-0001-4000-8000-000000000045',
    'video',
    'Backpedal Shuffle Footwork',
    'https://uxktwhflcaknyqvjzgdi.supabase.co/storage/v1/object/public/DRILLS_MEDIA_BUCKET/orgs/7498990d-aa4c-401d-92a7-67152514858a/drills/a26d9513-83b3-40ed-910b-18e183ade2ac/898dfbb9-bbfe-4310-9175-5d6d93189699.mp4',
    null,
    null,
    1
  );

INSERT INTO public.evaluation_workout_progress (
  id,
  org_id,
  evaluation_id,
  athlete_id,
  progress,
  level
)
VALUES (
  '0e2e0a00-0001-4000-8000-000000000094',
  '0e2e0a00-0001-4000-8000-000000000001',
  '0e2e0a00-0001-4000-8000-000000000090',
  '0e2e0a00-0001-4000-8000-000000000070',
  0,
  1
);

INSERT INTO public.evaluation_workout_drills (
  id,
  org_id,
  evaluation_id,
  athlete_id,
  skill_id,
  drill_id,
  rate,
  level
)
VALUES
  (
    '0e2e0a00-0001-4000-8000-000000000095',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000030',
    '0e2e0a00-0001-4000-8000-000000000040',
    2,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000a7',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000032',
    '0e2e0a00-0001-4000-8000-000000000044',
    2,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000a8',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000033',
    '0e2e0a00-0001-4000-8000-000000000043',
    1,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000a9',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000034',
    '0e2e0a00-0001-4000-8000-000000000042',
    2,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000aa',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000035',
    '0e2e0a00-0001-4000-8000-000000000045',
    2,
    1
  ),
  (
    '0e2e0a00-0001-4000-8000-0000000000ab',
    '0e2e0a00-0001-4000-8000-000000000001',
    '0e2e0a00-0001-4000-8000-000000000090',
    '0e2e0a00-0001-4000-8000-000000000070',
    '0e2e0a00-0001-4000-8000-000000000030',
    '0e2e0a00-0001-4000-8000-000000000041',
    2,
    2
  );
