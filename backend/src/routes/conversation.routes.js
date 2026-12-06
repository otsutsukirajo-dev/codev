import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import {
  conversations,
  messages,
  sendMessage,
} from '../controllers/conversation.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(requireAuth, requireRole('client', 'worker'));
router.get('/', asyncHandler(conversations));
router.get('/:conversationId/messages', asyncHandler(messages));
router.post('/:conversationId/messages', asyncHandler(sendMessage));

export default router;
