import { Router } from 'express';
import { googleRedirect, googleCallback, googleToken, refresh } from './controller';
import { redirectIfAuthenticated } from '@/shared/middlewares/redirectIfAuthenticated';

const authRouter = Router();

authRouter.get('/google', redirectIfAuthenticated, googleRedirect);
authRouter.get('/google/callback', googleCallback);
authRouter.post('/google/token', googleToken);
authRouter.post('/refresh', refresh);

export default authRouter;
