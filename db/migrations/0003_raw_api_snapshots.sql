CREATE TABLE raw_api_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE RESTRICT,
  platform text NOT NULL CHECK (platform IN ('youtube', 'facebook', 'tiktok')),
  source_operation text NOT NULL,
  external_resource_id text,
  payload jsonb NOT NULL,
  fetched_at timestamptz NOT NULL,
  checksum text NOT NULL CHECK (checksum ~ '^[0-9a-f]{64}$'),
  payload_schema_version integer NOT NULL DEFAULT 1 CHECK (
    payload_schema_version > 0
  ),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX raw_api_snapshots_history_idx
  ON raw_api_snapshots (
    workspace_id,
    platform,
    external_resource_id,
    fetched_at,
    created_at,
    id
  );
