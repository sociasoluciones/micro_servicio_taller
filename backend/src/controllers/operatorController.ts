import { Request, Response } from 'express';
import { operatorService } from '../services/operatorService';

/**
 * Operator Controller - Basado en QUITER API v2
 * Endpoints: GET /operators, GET /operators/{id}
 */
export class OperatorController {
  /**
   * Get operators list
   * Query params: active, creationDate, id, leavingDate, name, scheduleId, sectionId, teamId, workshopId
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const filters = {
        active: req.query.active as string,
        creationDate: req.query.creationDate as string,
        id: req.query.id as string,
        leavingDate: req.query.leavingDate as string,
        name: req.query.name as string,
        scheduleId: req.query.scheduleId as string,
        sectionId: req.query.sectionId as string,
        teamId: req.query.teamId as string,
        workshopId: req.query.workshopId as string,
      };

      const result = await operatorService.getAll(filters);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Get operator by ID
   */
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await operatorService.getById(id);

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

export const operatorController = new OperatorController();
