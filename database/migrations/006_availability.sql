CREATE TABLE IF NOT EXISTS availability (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  worker_id BIGINT NOT NULL REFERENCES workers(user_id) ON DELETE CASCADE,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT availability_valid_range CHECK (ends_at > starts_at)
);

CREATE INDEX IF NOT EXISTS availability_worker_range_idx
  ON availability (worker_id, starts_at, ends_at);
