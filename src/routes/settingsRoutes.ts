import { Router } from 'express';
import * as ctrl from '../controllers/settingsController';
import { validate } from '../middlewares/validate';
import { settingsSchema } from '../validators';

const router = Router();
router.get('/', ctrl.getSettings);
router.patch('/', validate(settingsSchema), ctrl.updateSettings);
export default router;
