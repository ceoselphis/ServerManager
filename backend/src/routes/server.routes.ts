import { Router } from 'express';
import { serverController } from '../controllers/server.controller';
import { vmController } from '../controllers/vm.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/summary',        (req, res) => serverController.getSummary(req as any, res));
router.get('/',               (req, res) => serverController.getAll(req as any, res));
router.get('/:id',            (req, res) => serverController.getById(req as any, res));
router.post('/',              authorize('admin', 'editor'), (req, res) => serverController.create(req as any, res));
router.put('/:id',            authorize('admin', 'editor'), (req, res) => serverController.update(req as any, res));
router.delete('/:id',         authorize('admin', 'editor'), (req, res) => serverController.delete(req as any, res));
router.delete('/:id/hard',    authorize('admin'),           (req, res) => serverController.hardDelete(req as any, res));

// VMs nested under server
router.get('/:serverId/vms',  (req, res) => vmController.getByServer(req as any, res));
router.post('/:serverId/vms', authorize('admin', 'editor'), (req, res) => vmController.create(req as any, res));

export default router;
