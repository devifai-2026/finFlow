import { Router } from 'express';
import * as ctrl from '../controllers/lenderController';
import { validate } from '../middlewares/validate';
import { lenderCreateSchema } from '../validators';

const router = Router();
router.get('/', ctrl.list);
router.post('/', validate(lenderCreateSchema), ctrl.create);
router.delete('/:id', ctrl.remove);
export default router;
