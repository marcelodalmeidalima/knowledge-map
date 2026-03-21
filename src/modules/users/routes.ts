import { Router } from 'express';
import { requireAuth } from '@/shared/middlewares/requireAuth';
import { requireProfile } from '@/shared/middlewares/requireProfile';
import { list, update } from './controller';

const usersRouter = Router();

usersRouter.use(requireAuth, requireProfile('Admin'));

usersRouter.get('/',     list);
usersRouter.patch('/:id', update);

export default usersRouter;
