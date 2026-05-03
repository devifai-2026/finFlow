import { Router } from 'express';
import * as ctrl from '../controllers/expenseController';
import { validate } from '../middlewares/validate';
import { expenseCreateSchema } from '../validators';

const router = Router();
router.get('/', ctrl.list);
router.post('/', validate(expenseCreateSchema), ctrl.create);
router.delete('/:id', ctrl.remove);
export default router;
