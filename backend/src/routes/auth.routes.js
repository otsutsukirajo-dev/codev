import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireAuth } from '../middlewares/auth.middleware.js';
import {
  currentUser,
  nativeRegister,
  nativeSignIn,
  register,
  signIn,
  signOut,
} from '../controllers/auth.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'TOO_MANY_ATTEMPTS', message: 'Trop de tentatives. Réessayez dans quelques minutes.' },
});

router.post('/register', loginLimiter, asyncHandler(register));
router.post('/login', loginLimiter, asyncHandler(signIn));
router.post('/native/register', loginLimiter, asyncHandler(nativeRegister));
router.post('/native/login', loginLimiter, asyncHandler(nativeSignIn));
router.get('/me', requireAuth, asyncHandler(currentUser));
router.post('/logout', signOut);

export default router;
