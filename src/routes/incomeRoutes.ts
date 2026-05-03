import { Router } from 'express';
import * as ctrl from '../controllers/incomeController';
import { validate } from '../middlewares/validate';
import { incomeCreateSchema } from '../validators';

const router = Router();
router.get('/', ctrl.list);
router.post('/', validate(incomeCreateSchema), ctrl.create);
export default router;
