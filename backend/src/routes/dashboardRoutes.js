import express from 'express';
import { MetricsController } from '../controllers/metricsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(requireAuth);
router.get('/summary', MetricsController.getDashboardSummary);

export default router;
