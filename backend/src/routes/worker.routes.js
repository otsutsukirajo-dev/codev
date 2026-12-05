import { Router } from 'express';
import { getMyWorkerProfile, listWorkers, updateMyWorkerProfile } from '../controllers/worker.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.get('/me', requireAuth, requireRole('worker'), asyncHandler(getMyWorkerProfile));
router.patch('/me/profile', requireAuth, requireRole('worker'), asyncHandler(updateMyWorkerProfile));
router.get('/', asyncHandler(listWorkers));

export default router;
