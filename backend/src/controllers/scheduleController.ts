import { Request, Response } from 'express';
import { scheduleService } from '../services/scheduleService';

export class ScheduleController {
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await scheduleService.getById(id);
      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error: any) {
      res.status(500).json({ success: false, error: 'Error interno del servidor' });
    }
  }
}

export const scheduleController = new ScheduleController();
