import { Router } from 'express';
import { CategoryController } from '../controllers/category.js';

const router = Router();

router.get('/', CategoryController.list);

export default router;