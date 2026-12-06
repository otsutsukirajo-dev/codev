import { environment } from '../config/environment.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findAuthenticatedUser } from '../services/user.service.js';

export function getSessionToken(request) {
  const authorization = request.get('authorization') ?? '';
  const bearerToken = /^Bearer\s+(.+)$/i.exec(authorization)?.[1];
  return request.cookies?.[environment.authCookieName] ?? bearerToken;
}

export const requireAuth = asyncHandler(async (request, response, next) => {
  request.user = await findAuthenticatedUser(getSessionToken(request));
  return next();
});
