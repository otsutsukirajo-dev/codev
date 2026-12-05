CREATE TYPE user_role AS ENUM ('admin', 'worker', 'client');
CREATE TYPE worker_category AS ENUM ('transport', 'security', 'interpretation');
CREATE TYPE request_status AS ENUM ('pending', 'accepted', 'declined', 'cancelled', 'completed');
CREATE TYPE invitation_status AS ENUM ('pending', 'accepted', 'declined', 'cancelled');

CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE clients (
  user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  accessibility_needs TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE workers (
  user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  category worker_category NOT NULL,
  biography TEXT,
  service_area TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  languages TEXT[] NOT NULL DEFAULT '{}',
  vehicle_type TEXT,
  wheelchair_access BOOLEAN NOT NULL DEFAULT FALSE,
  passenger_capacity INTEGER CHECK (passenger_capacity IS NULL OR passenger_capacity BETWEEN 1 AND 50),
  experience_years INTEGER CHECK (experience_years IS NULL OR experience_years BETWEEN 0 AND 60),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE availability (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  worker_id BIGINT NOT NULL REFERENCES workers(user_id) ON DELETE CASCADE,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT availability_valid_range CHECK (ends_at > starts_at)
);

CREATE TABLE service_requests (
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

CREATE TABLE invitations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  client_id BIGINT NOT NULL REFERENCES users(id),
  worker_id BIGINT NOT NULL REFERENCES workers(user_id),
  status invitation_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (request_id, worker_id)
);

CREATE TABLE conversations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL UNIQUE REFERENCES service_requests(id) ON DELETE CASCADE,
  client_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  worker_id BIGINT NOT NULL REFERENCES workers(user_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT conversations_distinct_participants CHECK (client_id <> worker_id)
);

CREATE TABLE messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conversation_id BIGINT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 4000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX service_requests_client_created_idx ON service_requests (client_id, created_at DESC);
CREATE INDEX service_requests_worker_status_idx ON service_requests (worker_id, status);
CREATE INDEX invitations_worker_status_idx ON invitations (worker_id, status, created_at DESC);
CREATE INDEX conversations_client_created_idx ON conversations (client_id, created_at DESC);
CREATE INDEX conversations_worker_created_idx ON conversations (worker_id, created_at DESC);
CREATE INDEX messages_conversation_created_idx ON messages (conversation_id, id DESC);
