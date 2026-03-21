import { Router } from 'express';
import authRouter from '@/modules/auth/routes';
import rulesRouter from '@/modules/rules/routes';
import usersRouter from '@/modules/users/routes';
import categoriesRouter from '@/modules/categories/routes';
import itemsRouter from '@/modules/items/routes';

const router = Router();

router.use('/auth', authRouter);
router.use('/rules', rulesRouter);
router.use('/users', usersRouter);
router.use('/categories', categoriesRouter);
router.use('/items', itemsRouter);

export default router;
