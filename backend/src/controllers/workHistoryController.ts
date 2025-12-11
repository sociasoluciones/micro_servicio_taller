import { Request, Response } from 'express';
import { workHistoryService } from '../services/workHistoryService';

export class WorkHistoryController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { vehicleId, withoutFilters } = req.query;

      // Según la documentación de QUITER API v2, vehicleId es requerido
      if (!vehicleId || vehicleId === '') {
        res.status(400).json({
          success: false,
          error: 'vehicleId es requerido como parámetro de consulta'
        });
        return;
      }

      const filters = {
        vehicleId: vehicleId as string,
        withoutFilters: withoutFilters === 'true',
      };

      const result = await workHistoryService.getAll(filters);
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error en workHistoryController.getAll:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        details: error.message
      });
    }
  }
}

export const workHistoryController = new WorkHistoryController();
