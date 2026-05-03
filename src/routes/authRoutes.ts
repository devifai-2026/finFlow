import { Router } from 'express';
import * as ctrl from '../controllers/authController';
import { validate } from '../middlewares/validate';
import { requireAuth } from '../middlewares/auth';
import { loginSchema } from '../validators';

const router = Router();
router.post('/login', validate(loginSchema), ctrl.login);
router.get('/me', requireAuth, ctrl.me);
export default router;
