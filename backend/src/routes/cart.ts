import { Router } from 'express';
import { CartController } from '../controllers/cart.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware(['user']));

router.get('/', CartController.list);
router.post('/', CartController.add);
router.put('/:id/quantity', CartController.updateQuantity);
router.put('/:id/selected', CartController.updateSelected);
router.delete('/:id', CartController.delete);
router.delete('/', CartController.clear);

export default router;