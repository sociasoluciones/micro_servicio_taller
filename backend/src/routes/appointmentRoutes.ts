import { Router } from 'express';
import { appointmentController } from '../controllers/appointmentController';

const router = Router();

router.get('/', appointmentController.getAll.bind(appointmentController));
router.get('/:id', appointmentController.getById.bind(appointmentController));
router.get('/workshop/:workshopId', appointmentController.getByWorkshop.bind(appointmentController));
router.get('/client/:clientId', appointmentController.getByClient.bind(appointmentController));
router.post('/', appointmentController.create.bind(appointmentController));
router.put('/:id', appointmentController.update.bind(appointmentController));
router.put('/:id/cancel', appointmentController.cancel.bind(appointmentController));
router.delete('/:id', appointmentController.delete.bind(appointmentController));

export default router;
