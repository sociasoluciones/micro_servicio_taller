import { Request, Response } from 'express';
import { operatorSlotService } from '../services/operatorSlotService';

/**
 * Operator Slot Controller - Basado en QUITER API v2
 * Endpoint: GET /operatorslots
 */
export class OperatorSlotController {
  /**
   * Get operator slots list
   * Query params (ALL REQUIRED): endDate, operatorId, startDate, workshopId
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { endDate, operatorId, startDate, workshopId } = req.query;

      // Validar parámetros requeridos
      if (!endDate || !operatorId || !startDate || !workshopId) {
        res.status(400).json({
          success: false,
          error: 'Parámetros requeridos: endDate, operatorId, startDate, workshopId',
        });
        return;
      }

      const filters = {
        endDate: endDate as string,
        operatorId: Array.isArray(operatorId) ? operatorId as string[] : [operatorId as string],
        startDate: startDate as string,
        workshopId: workshopId as string,
      };

      const result = await operatorSlotService.getAll(filters);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}

export const operatorSlotController = new OperatorSlotController();
