import { Router } from 'express';
import { OrderController } from '../controllers/order.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// 用户端路由
router.get('/', authMiddleware(['user']), OrderController.list);
router.get('/:id', authMiddleware(['user']), OrderController.detail);
router.post('/', authMiddleware(['user']), OrderController.create);
router.post('/:id/pay', authMiddleware(['user']), OrderController.pay);
router.post('/:id/cancel', authMiddleware(['user']), OrderController.cancel);
router.post('/:id/review', authMiddleware(['user']), OrderController.review);

// 商家端路由
router.get('/merchant/list', authMiddleware(['user']), OrderController.merchantList);
router.post('/merchant/:id/accept', authMiddleware(['user']), OrderController.accept);
router.post('/merchant/:id/deliver', authMiddleware(['user']), OrderController.startDelivery);
router.post('/merchant/:id/complete', authMiddleware(['user']), OrderController.complete);

export default router;