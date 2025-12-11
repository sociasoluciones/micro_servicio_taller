import { Request, Response } from 'express';
import { labourService } from '../services/labourService';

/**
 * Labour Controller - Basado en QUITER API v2
 * Endpoint: GET /labours
 */
export class LabourController {
  /**
   * Get labours list
   * Query params: activeAppointment, description, operationGroupCode, workshopId
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const filters = {
        activeAppointment: req.query.activeAppointment === 'true',
        description: req.query.description as string,
        operationGroupCode: req.query.operationGroupCode as string,
        workshopId: req.query.workshopId as string,
      };

      const result = await labourService.getAll(filters);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}

export const labourController = new LabourController();
