import { Router } from 'express';
import { listWorkers } from '../controllers/worker.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.get('/', asyncHandler(listWorkers));

export default router;
