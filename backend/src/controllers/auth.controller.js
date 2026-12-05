import { environment } from '../config/environment.js';
import { login, registerClient } from '../services/auth.service.js';
import { findAuthenticatedUser } from '../services/user.service.js';
import { sendData } from '../utils/apiResponse.js';
import { validateLogin, validateRegistration } from '../validations/auth.validation.js';

const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/api',
};

function setSessionCookie(response, token) {
  response.cookie(environment.authCookieName, token, {
    ...sessionCookieOptions,
    maxAge: 8 * 60 * 60 * 1000,
  });
}

export async function register(request, response) {
  const credentials = validateRegistration(request.body);
  const result = await registerClient(credentials);
  setSessionCookie(response, result.token);
  return sendData(response, result.user, 201);
}

export async function signIn(request, response) {
  const credentials = validateLogin(request.body);
  const result = await login(credentials);
  setSessionCookie(response, result.token);
  return sendData(response, result.user);
}

export async function currentUser(request, response) {
  const user = await findAuthenticatedUser(request.cookies?.[environment.authCookieName]);
  return sendData(response, user);
}

export function signOut(_request, response) {
  response.clearCookie(environment.authCookieName, sessionCookieOptions);
  return sendData(response, { signedOut: true });
}
