import { Request, Response } from 'express';
import { workshopService } from '../services/workshopService';

export class WorkshopController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = parseInt(req.query.pageSize as string) || 10;

      const result = await workshopService.getAll(page, pageSize);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await workshopService.getById(id);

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

  async create(req: Request, res: Response): Promise<void> {
    try {
      const result = await workshopService.create(req.body);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await workshopService.update(id, req.body);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await workshopService.delete(id);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}

export const workshopController = new WorkshopController();
