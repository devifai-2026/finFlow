import { Router } from 'express';
import * as ctrl from '../controllers/exportController';

const router = Router();
router.get('/csv', ctrl.downloadCsv);
export default router;
