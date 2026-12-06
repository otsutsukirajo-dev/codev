CREATE TABLE IF NOT EXISTS conversations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL UNIQUE REFERENCES service_requests(id) ON DELETE CASCADE,
  client_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  worker_id BIGINT NOT NULL REFERENCES workers(user_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT conversations_distinct_participants CHECK (client_id <> worker_id)
);

CREATE INDEX IF NOT EXISTS conversations_client_created_idx
  ON conversations (client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS conversations_worker_created_idx
  ON conversations (worker_id, created_at DESC);

INSERT INTO conversations (request_id, client_id, worker_id)
SELECT id, client_id, worker_id
FROM service_requests
WHERE status = 'accepted' AND worker_id IS NOT NULL
ON CONFLICT (request_id) DO NOTHING;
