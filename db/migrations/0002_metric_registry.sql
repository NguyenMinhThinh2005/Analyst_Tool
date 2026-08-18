CREATE TABLE metric_definitions (
  id text PRIMARY KEY,
  platform text NOT NULL CHECK (platform IN ('youtube', 'facebook', 'tiktok')),
  metric_key text NOT NULL,
  display_name text NOT NULL,
  description text NOT NULL,
  unit text NOT NULL,
  value_type text NOT NULL CHECK (
    value_type IN ('integer', 'decimal', 'rate', 'duration', 'currency')
  ),
  source text NOT NULL,
  formula text,
  timezone_behavior text NOT NULL,
  version integer NOT NULL CHECK (version > 0),
  caveat text,
  availability text NOT NULL CHECK (
    availability IN ('available', 'not_available', 'permission_dependent')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (platform, metric_key, version)
);

INSERT INTO metric_definitions (
  id,
  platform,
  metric_key,
  display_name,
  description,
  unit,
  value_type,
  source,
  formula,
  timezone_behavior,
  version,
  caveat,
  availability
)
VALUES
  (
    'youtube.views.v1',
    'youtube',
    'views',
    'YouTube views',
    'Mock view count used to exercise the registry contract.',
    'count',
    'integer',
    'mock_fixture',
    NULL,
    'Store observations in UTC and retain the channel timezone as metadata.',
    1,
    'Mock only; actual API semantics and availability are not verified.',
    'available'
  ),
  (
    'facebook.reach.v1',
    'facebook',
    'reach',
    'Facebook reach',
    'Mock reach count used to exercise permission-dependent metadata.',
    'count',
    'integer',
    'mock_fixture',
    NULL,
    'Store observations in UTC and retain the Page timezone as metadata.',
    1,
    'Mock only; permissions, endpoint and actual API semantics are not verified.',
    'permission_dependent'
  ),
  (
    'tiktok.views.v1',
    'tiktok',
    'views',
    'TikTok views',
    'Mock view count used to exercise unavailable metadata.',
    'count',
    'integer',
    'mock_fixture',
    NULL,
    'Store observations in UTC and retain the account timezone as metadata.',
    1,
    'Mock only; this status is a fixture scenario, not an API capability claim.',
    'not_available'
  );
