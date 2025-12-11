import { Request, Response } from 'express';
import { slotService } from '../services/slotService';

export class SlotController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { endDate, receptionistId, startDate, workshopId } = req.query;
      if (!endDate || !receptionistId || !startDate || !workshopId) {
        res.status(400).json({
          success: false,
          error: 'Parámetros requeridos: endDate, receptionistId, startDate, workshopId',
        });
        return;
      }
      const filters = {
        endDate: endDate as string,
        receptionistId: Array.isArray(receptionistId) ? receptionistId as string[] : [receptionistId as string],
        startDate: startDate as string,
        workshopId: workshopId as string,
      };
      const result = await slotService.getAll(filters);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ success: false, error: 'Error interno del servidor' });
    }
  }
}

export const slotController = new SlotController();
