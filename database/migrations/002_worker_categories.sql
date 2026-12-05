DO $$ BEGIN
  CREATE TYPE worker_category AS ENUM ('transport', 'security', 'interpretation');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE request_status AS ENUM ('pending', 'accepted', 'declined', 'cancelled', 'completed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
