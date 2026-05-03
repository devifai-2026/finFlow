import { Router } from 'express';
import * as ctrl from '../controllers/loanController';
import { validate } from '../middlewares/validate';
import { loanCreateSchema } from '../validators';

const router = Router();
router.get('/', ctrl.list);
router.post('/', validate(loanCreateSchema), ctrl.create);
export default router;
