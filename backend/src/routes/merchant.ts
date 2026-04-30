import { Router } from 'express';
import { MerchantController } from '../controllers/merchant.js';

const router = Router();

router.get('/', MerchantController.list);
router.get('/:id', MerchantController.detail);

export default router;