import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.post('/login',   (req, res) => authController.login(req, res));
router.post('/refresh', (req, res) => authController.refresh(req, res));
router.post('/logout',  authenticate, (req, res) => authController.logout(req as any, res));
router.get('/me',       authenticate, (req, res) => authController.me(req as any, res));

export default router;
