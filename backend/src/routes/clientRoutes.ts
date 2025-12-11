import { Router } from 'express';
import { clientController } from '../controllers/clientController';

const router = Router();

router.get('/', clientController.getAll.bind(clientController));
router.get('/search', clientController.searchByDocument.bind(clientController));
router.get('/:id', clientController.getById.bind(clientController));
router.get('/:id/vehicles', clientController.getVehicles.bind(clientController));
router.post('/', clientController.create.bind(clientController));
router.post('/:id/vehicles', clientController.addVehicle.bind(clientController));
router.put('/:id', clientController.update.bind(clientController));
router.delete('/:id', clientController.delete.bind(clientController));

export default router;
