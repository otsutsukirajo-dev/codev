CREATE TABLE IF NOT EXISTS workers (
  user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  category worker_category NOT NULL,
  biography TEXT,
  service_area TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
