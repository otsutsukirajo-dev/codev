CREATE TABLE IF NOT EXISTS service_requests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_id BIGINT NOT NULL REFERENCES users(id),
  worker_id BIGINT REFERENCES workers(user_id),
  category worker_category NOT NULL,
  description TEXT NOT NULL,
  requested_at TIMESTAMPTZ NOT NULL,
  location TEXT,
  status request_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS service_requests_client_created_idx
  ON service_requests (client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS service_requests_worker_status_idx
  ON service_requests (worker_id, status);
