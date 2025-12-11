import { Request, Response } from 'express';
import { receptionistService } from '../services/receptionistService';

/**
 * Receptionist Controller - Basado en QUITER API v2
 * Endpoints: GET /receptionists, GET /receptionists/{id}
 */
export class ReceptionistController {
  /**
   * Get receptionists list
   * Query params: active, workshopId
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const filters = {
        active: req.query.active === 'true',
        workshopId: req.query.workshopId as string,
      };

      const result = await receptionistService.getAll(filters);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Get receptionist by ID
   */
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await receptionistService.getById(id);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}

export const receptionistController = new ReceptionistController();
