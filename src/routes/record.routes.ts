import { Router } from 'express';
import { authorize, requireRole } from '../middlewares/auth';
import {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord
} from '../controllers/record.controller';
import { validate } from '../middlewares/validate';
import {
  createRecordSchema,
  updateRecordSchema,
  getRecordsQuerySchema,
  deleteRecordSchema
} from '../schemas/record.schema';

const router = Router();

// Apply authentication to all routes below
router.use(authorize);

// Records CRUD logic
router.get('/', requireRole(['ADMIN', 'ANALYST']), validate(getRecordsQuerySchema), getRecords);
router.post('/', requireRole(['ADMIN']), validate(createRecordSchema), createRecord);
router.put('/:id', requireRole(['ADMIN']), validate(updateRecordSchema), updateRecord);
router.delete('/:id', requireRole(['ADMIN']), validate(deleteRecordSchema), deleteRecord);

export default router;
