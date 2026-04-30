import { Router } from 'express';
import { AdminController } from '../controllers/admin.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware(['admin']));

router.get('/merchants', AdminController.merchants);
router.post('/merchants/:id/approve', AdminController.approveMerchant);
router.post('/merchants/:id/reject', AdminController.rejectMerchant);

router.get('/orders', AdminController.orders);

router.get('/stats', AdminController.stats);

export default router;