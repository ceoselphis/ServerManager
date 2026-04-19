import { Router } from 'express';
import { credentialController } from '../controllers/credential.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/',             (req, res) => credentialController.getAll(req as any, res));
router.get('/:id',          (req, res) => credentialController.getById(req as any, res));
router.post('/:id/reveal',  (req, res) => credentialController.reveal(req as any, res));
router.post('/',            authorize('admin', 'editor'), (req, res) => credentialController.create(req as any, res));
router.put('/:id',          authorize('admin', 'editor'), (req, res) => credentialController.update(req as any, res));
router.delete('/:id',       authorize('admin'),           (req, res) => credentialController.delete(req as any, res));

export default router;
