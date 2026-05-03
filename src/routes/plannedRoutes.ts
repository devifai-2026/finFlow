import { Router } from 'express';
import * as ctrl from '../controllers/plannedController';
import { validate } from '../middlewares/validate';
import { plannedCreateSchema } from '../validators';

const router = Router();
router.get('/', ctrl.list);
router.post('/', validate(plannedCreateSchema), ctrl.create);
router.patch('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);
export default router;
