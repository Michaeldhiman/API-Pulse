import express from 'express';
import rateLimit from 'express-rate-limit';
import { ApiController } from '../controllers/apiController.js';
import { MetricsController } from '../controllers/metricsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Dedicated rate limiter for manual health checks (anti-flooding protection)
const manualCheckLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // Max 20 manual checks per minute per IP
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_MANUAL_CHECKS',
      message: 'Too many manual check requests. Please slow down and try again in a minute.',
    },
  },
});

// All routes require authentication
router.use(requireAuth);

router.route('/')
  .get(ApiController.getApis)
  .post(ApiController.createApi);

router.route('/:id')
  .get(ApiController.getApiById)
  .patch(ApiController.updateApi)
  .delete(ApiController.deleteApi);

router.post('/:id/check-now', manualCheckLimiter, ApiController.triggerCheck);
router.patch('/:id/alert-config', ApiController.updateAlertConfig);

// Monitoring metrics and history
router.get('/:id/metrics', MetricsController.getApiMetrics);
router.get('/:id/checks', MetricsController.getApiChecks);
router.get('/:id/incidents', MetricsController.getApiIncidents);

export default router;
