import { Router } from 'express';
import { AddressController } from '../controllers/address.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware(['user']));

router.get('/', AddressController.list);
router.post('/', AddressController.create);
router.put('/:id', AddressController.update);
router.delete('/:id', AddressController.delete);
router.put('/:id/default', AddressController.setDefault);

export default router;