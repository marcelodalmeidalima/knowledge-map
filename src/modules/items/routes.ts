import { Router } from 'express';
import { requireAuth } from '@/shared/middlewares/requireAuth';
import { requireProfile } from '@/shared/middlewares/requireProfile';
import { list, create, update, remove } from './controller';

const itemsRouter = Router();

itemsRouter.use(requireAuth, requireProfile('Leadership', 'Admin'));

itemsRouter.get('/',    list);
itemsRouter.post('/',   create);
itemsRouter.put('/:id', update);
itemsRouter.delete('/:id', remove);

export default itemsRouter;
