import { Router } from 'express';
import { vmController } from '../controllers/vm.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/',       (req, res) => vmController.getAll(req as any, res));
router.get('/:id',    (req, res) => vmController.getById(req as any, res));
router.put('/:id',    authorize('admin', 'editor'), (req, res) => vmController.update(req as any, res));
router.delete('/:id', authorize('admin', 'editor'), (req, res) => vmController.delete(req as any, res));

export default router;
