import { Router } from 'express';
import { register, login } from './auth.controller';
import { requireFields } from '../../middleware/validate';

const router = Router();

router.post('/signup', requireFields(['name', 'email', 'password']), register);
router.post('/login', requireFields(['email', 'password']), login);

export default router;