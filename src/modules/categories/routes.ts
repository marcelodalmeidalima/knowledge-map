import { Router } from 'express';
import { requireAuth } from '@/shared/middlewares/requireAuth';
import { requireProfile } from '@/shared/middlewares/requireProfile';
import { list, create, update, remove, listItems, addItem, updateItem, removeItem } from './controller';

const categoriesRouter = Router();

categoriesRouter.use(requireAuth, requireProfile('Leadership', 'Admin'));

categoriesRouter.get('/',    list);
categoriesRouter.post('/',   create);
categoriesRouter.put('/:id', update);
categoriesRouter.delete('/:id', remove);

categoriesRouter.get('/:id/items',                     listItems);
categoriesRouter.post('/:id/items',                    addItem);
categoriesRouter.put('/:categoryId/items/:itemId',     updateItem);
categoriesRouter.delete('/:categoryId/items/:itemId',  removeItem);

export default categoriesRouter;
