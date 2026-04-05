import { Router } from 'express';
import { authorize, requireRole } from '../middlewares/auth';
import { getDashboardSummary } from '../controllers/record.controller';

const router = Router();

router.use(authorize);

// Dashboard logic
router.get('/', requireRole(['ADMIN', 'ANALYST', 'VIEWER']), getDashboardSummary);

export default router;
