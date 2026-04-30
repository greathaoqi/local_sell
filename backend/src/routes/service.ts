import { Router } from 'express';
import { ServiceController } from '../controllers/service.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/categories', ServiceController.categories);
router.get('/', ServiceController.list);
router.get('/:id', ServiceController.detail);
router.get('/orders/my', authMiddleware(['user']), ServiceController.myOrders);
router.post('/orders', authMiddleware(['user']), ServiceController.createOrder);
router.post('/orders/:id/cancel', authMiddleware(['user']), ServiceController.cancelOrder);

export default router;