import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import {
  listInvitations,
  respond,
  sendInvitation,
} from '../controllers/invitation.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(requireAuth);
router.get('/', requireRole('client', 'worker'), asyncHandler(listInvitations));
router.post('/', requireRole('client'), asyncHandler(sendInvitation));
router.patch('/:invitationId/respond', requireRole('worker'), asyncHandler(respond));

export default router;
