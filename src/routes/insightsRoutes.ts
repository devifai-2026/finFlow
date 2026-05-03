import { Router } from 'express';
import * as ctrl from '../controllers/insightsController';

const router = Router();
router.get('/dashboard', ctrl.dashboard);
router.get('/plan', ctrl.plan);
router.get('/freelance', ctrl.freelance);
router.get('/snapshots', ctrl.snapshots);
router.post('/snapshots/capture', ctrl.captureNow);
export default router;
