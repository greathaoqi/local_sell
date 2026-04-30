import { Router } from 'express';
import authRoutes from './auth.js';
import categoryRoutes from './category.js';
import merchantRoutes from './merchant.js';
import productRoutes from './product.js';
import addressRoutes from './address.js';
import cartRoutes from './cart.js';
import orderRoutes from './order.js';
import serviceRoutes from './service.js';
import shopRoutes from './shop.js';
import adminRoutes from './admin.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/merchants', merchantRoutes);
router.use('/products', productRoutes);
router.use('/addresses', addressRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/services', serviceRoutes);
router.use('/shop', shopRoutes);
router.use('/admin', adminRoutes);

// 健康检查
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
