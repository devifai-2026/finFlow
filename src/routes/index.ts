import { Router } from 'express';
import authRoutes from './authRoutes';
import lenderRoutes from './lenderRoutes';
import loanRoutes from './loanRoutes';
import incomeRoutes from './incomeRoutes';
import expenseRoutes from './expenseRoutes';
import plannedRoutes from './plannedRoutes';
import insightsRoutes from './insightsRoutes';
import exportRoutes from './exportRoutes';
import settingsRoutes from './settingsRoutes';
import { requireAuth } from '../middlewares/auth';

const router = Router();

router.use('/auth', authRoutes);
router.use('/lenders', requireAuth, lenderRoutes);
router.use('/loans', requireAuth, loanRoutes);
router.use('/income', requireAuth, incomeRoutes);
router.use('/expenses', requireAuth, expenseRoutes);
router.use('/planned', requireAuth, plannedRoutes);
router.use('/insights', requireAuth, insightsRoutes);
router.use('/export', requireAuth, exportRoutes);
router.use('/settings', requireAuth, settingsRoutes);

export default router;
