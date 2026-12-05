import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import {
  approveWorker,
  clients,
  createWorker,
  dashboard,
  invitations,
  messagesSummary,
  requests,
  workers,
} from '../controllers/admin.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));
router.get('/dashboard', asyncHandler(dashboard));
router.get('/workers', asyncHandler(workers));
router.post('/workers', asyncHandler(createWorker));
router.patch('/workers/:workerId/approval', asyncHandler(approveWorker));
router.get('/clients', asyncHandler(clients));
router.get('/requests', asyncHandler(requests));
router.get('/invitations', asyncHandler(invitations));
router.get('/messages/summary', asyncHandler(messagesSummary));

export default router;
