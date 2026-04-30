import { Router } from 'express';
import { AuthController } from '../controllers/auth.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// 公开路由
router.post('/wx-login', AuthController.wxLogin);
router.post('/phone-login', AuthController.phoneLogin);
router.post('/send-code', AuthController.sendCode);
router.post('/admin-login', AuthController.adminLogin);

// 需要认证的路由
router.get('/me', authMiddleware(), AuthController.me);

export default router;
