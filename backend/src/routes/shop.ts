import { Router } from 'express';
import { ShopController } from '../controllers/shop.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware(['user']));

router.get('/info', ShopController.info);
router.post('/apply', ShopController.apply);
router.put('/info', ShopController.update);
router.post('/toggle-status', ShopController.toggleStatus);

router.get('/categories', ShopController.listCategories);
router.post('/categories', ShopController.createCategory);

router.get('/products', ShopController.listProducts);
router.post('/products', ShopController.createProduct);
router.put('/products/:id', ShopController.updateProduct);

router.get('/stats', ShopController.stats);

export default router;