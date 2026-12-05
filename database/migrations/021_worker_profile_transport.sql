ALTER TABLE workers
  ADD COLUMN IF NOT EXISTS vehicle_type TEXT,
  ADD COLUMN IF NOT EXISTS wheelchair_access BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS passenger_capacity INTEGER,
  ADD COLUMN IF NOT EXISTS experience_years INTEGER;

ALTER TABLE workers
  ADD CONSTRAINT workers_passenger_capacity_range
    CHECK (passenger_capacity IS NULL OR passenger_capacity BETWEEN 1 AND 50),
  ADD CONSTRAINT workers_experience_years_range
    CHECK (experience_years IS NULL OR experience_years BETWEEN 0 AND 60);
