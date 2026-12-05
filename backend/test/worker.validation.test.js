import assert from 'node:assert/strict';
import test from 'node:test';
import { validateWorkerProfileInput } from '../src/validations/worker.validation.js';

const validProfile = {
  biography: '  Transport adapté et accompagnement  ',
  serviceArea: '  Montréal  ',
  languages: [' Français ', 'Anglais', 'Français'],
  isAvailable: true,
  vehicleType: ' Minibus adapté ',
  wheelchairAccess: true,
  passengerCapacity: 4,
  experienceYears: 5,
};

test('worker profile trims fields and removes duplicate languages', () => {
  assert.deepEqual(validateWorkerProfileInput(validProfile), {
    biography: 'Transport adapté et accompagnement',
    serviceArea: 'Montréal',
    languages: ['Français', 'Anglais'],
    isAvailable: true,
    vehicleType: 'Minibus adapté',
    wheelchairAccess: true,
    passengerCapacity: 4,
    experienceYears: 5,
  });
});

test('worker profile accepts empty optional vehicle details', () => {
  const profile = validateWorkerProfileInput({
    ...validProfile,
    vehicleType: '',
    passengerCapacity: null,
    experienceYears: null,
    wheelchairAccess: false,
  });
  assert.equal(profile.vehicleType, null);
  assert.equal(profile.passengerCapacity, null);
  assert.equal(profile.experienceYears, null);
});

test('worker profile rejects invalid passenger capacity and availability values', () => {
  assert.throws(
    () => validateWorkerProfileInput({ ...validProfile, passengerCapacity: 0 }),
    (error) => error.status === 400 && error.code === 'INVALID_PASSENGER_CAPACITY',
  );
  assert.throws(
    () => validateWorkerProfileInput({ ...validProfile, isAvailable: 'true' }),
    (error) => error.status === 400 && error.code === 'INVALID_PROFILE_STATUS',
  );
});
