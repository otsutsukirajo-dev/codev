import { database } from '../config/database.js';

export async function listApprovedWorkers(category) {
  const result = await database.query(
    `SELECT u.id, u.full_name, w.category, w.biography, w.service_area, w.languages,
            w.vehicle_type, w.wheelchair_access, w.passenger_capacity, w.experience_years,
            w.is_demo
     FROM workers w
     JOIN users u ON u.id = w.user_id
     WHERE w.is_approved = TRUE
       AND w.is_available = TRUE
       AND u.is_active = TRUE
       AND ($1::worker_category IS NULL OR w.category = $1)
     ORDER BY u.full_name`,
    [category ?? null],
  );
  return result.rows;
}

export async function findWorkerProfile(userId) {
  const result = await database.query(
    `SELECT u.id, u.full_name, u.email, w.category, w.biography, w.service_area,
            w.languages, w.is_available, w.is_approved, w.vehicle_type,
            w.wheelchair_access, w.passenger_capacity, w.experience_years, w.is_demo
     FROM workers w
     JOIN users u ON u.id = w.user_id
     WHERE w.user_id = $1`,
    [userId],
  );
  return result.rows[0] ?? null;
}

export async function updateWorkerProfile(userId, input) {
  const result = await database.query(
    `UPDATE workers
     SET biography = $2,
         service_area = $3,
         languages = $4,
         is_available = $5,
         vehicle_type = CASE WHEN category = 'transport' THEN $6 ELSE NULL END,
         wheelchair_access = CASE WHEN category = 'transport' THEN $7 ELSE FALSE END,
         passenger_capacity = CASE WHEN category = 'transport' THEN $8 ELSE NULL END,
         experience_years = $9
     WHERE user_id = $1
     RETURNING user_id, category, biography, service_area, languages,
               is_available, is_approved, vehicle_type, wheelchair_access,
               passenger_capacity, experience_years, is_demo`,
    [
      userId,
      input.biography,
      input.serviceArea,
      input.languages,
      input.isAvailable,
      input.vehicleType,
      input.wheelchairAccess,
      input.passengerCapacity,
      input.experienceYears,
    ],
  );
  return result.rows[0] ?? null;
}
