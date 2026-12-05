import { HttpError } from '../utils/HttpError.js';
import { normalizeEmail } from './auth.validation.js';

const categories = new Set(['transport', 'security', 'interpretation']);

export function validateWorkerInput(body = {}) {
  const email = normalizeEmail(body.email);
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const category = body.category;
  const password = body.password;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'INVALID_EMAIL', 'Saisissez une adresse courriel valide.');
  }
  if (fullName.length < 2 || fullName.length > 120) {
    throw new HttpError(400, 'INVALID_NAME', 'Le nom doit contenir entre 2 et 120 caractères.');
  }
  if (!categories.has(category)) {
    throw new HttpError(400, 'INVALID_CATEGORY', 'Choisissez une spécialité valide.');
  }
  if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'INVALID_PASSWORD', 'Le mot de passe temporaire doit contenir au moins 12 caractères.');
  }
  return { email, fullName, category, password };
}

export function validateApprovalInput(body = {}) {
  if (typeof body.approved !== 'boolean') {
    throw new HttpError(400, 'INVALID_APPROVAL', 'Le statut d’autorisation doit être booléen.');
  }
  return body.approved;
}

export function validateWorkerProfileInput(body = {}) {
  const biography = typeof body.biography === 'string' ? body.biography.trim() : '';
  const serviceArea = typeof body.serviceArea === 'string' ? body.serviceArea.trim() : '';
  const vehicleType = typeof body.vehicleType === 'string' ? body.vehicleType.trim() : '';
  const languages = body.languages;
  const passengerCapacity = body.passengerCapacity === '' || body.passengerCapacity === undefined
    ? null
    : body.passengerCapacity;
  const experienceYears = body.experienceYears === '' || body.experienceYears === undefined
    ? null
    : body.experienceYears;

  if (biography.length > 1000) {
    throw new HttpError(400, 'INVALID_BIOGRAPHY', 'La présentation ne peut pas dépasser 1 000 caractères.');
  }
  if (serviceArea.length > 160) {
    throw new HttpError(400, 'INVALID_SERVICE_AREA', 'La zone desservie ne peut pas dépasser 160 caractères.');
  }
  if (vehicleType.length > 100) {
    throw new HttpError(400, 'INVALID_VEHICLE_TYPE', 'Le type de véhicule ne peut pas dépasser 100 caractères.');
  }
  if (!Array.isArray(languages) || languages.length > 10
    || languages.some((language) => typeof language !== 'string' || !language.trim() || language.trim().length > 60)) {
    throw new HttpError(400, 'INVALID_LANGUAGES', 'Indiquez jusqu’à 10 langues valides (60 caractères maximum chacune).');
  }
  if (typeof body.isAvailable !== 'boolean' || typeof body.wheelchairAccess !== 'boolean') {
    throw new HttpError(400, 'INVALID_PROFILE_STATUS', 'La disponibilité et l’accès fauteuil doivent être renseignés.');
  }
  if (passengerCapacity !== null
    && (!Number.isInteger(passengerCapacity) || passengerCapacity < 1 || passengerCapacity > 50)) {
    throw new HttpError(400, 'INVALID_PASSENGER_CAPACITY', 'Le nombre de passagers doit être compris entre 1 et 50.');
  }
  if (experienceYears !== null
    && (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60)) {
    throw new HttpError(400, 'INVALID_EXPERIENCE', 'L’expérience doit être comprise entre 0 et 60 ans.');
  }

  return {
    biography: biography || null,
    serviceArea: serviceArea || null,
    languages: [...new Set(languages.map((language) => language.trim()))],
    isAvailable: body.isAvailable,
    vehicleType: vehicleType || null,
    wheelchairAccess: body.wheelchairAccess,
    passengerCapacity,
    experienceYears,
  };
}
