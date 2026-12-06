import { environment } from '../config/environment.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findAuthenticatedUser } from '../services/user.service.js';

export const requireAuth = asyncHandler(async (request, response, next) => {
  const token = request.cookies?.[environment.authCookieName];
  request.user = await findAuthenticatedUser(token);
  return next();
});
