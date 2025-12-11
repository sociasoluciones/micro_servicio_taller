import { Request, Response } from 'express';
import { appointmentService } from '../services/appointmentService';

export class AppointmentController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = parseInt(req.query.pageSize as string) || 10;
      const filters = {
        // Parámetros que acepta QUITER API
        workshopId: req.query.workshopId,
        contactName: req.query.contactName,
        id: req.query.id,
        plateNumber: req.query.plateNumber,
        // Parámetros que se filtran del lado del cliente
        status: req.query.status,
        clientId: req.query.clientId,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
      };

      const result = await appointmentService.getAll(page, pageSize, filters);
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
      const result = await appointmentService.getById(id);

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

  async getByWorkshop(req: Request, res: Response): Promise<void> {
    try {
      const { workshopId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = parseInt(req.query.pageSize as string) || 10;

      const result = await appointmentService.getByWorkshop(workshopId, page, pageSize);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  async getByClient(req: Request, res: Response): Promise<void> {
    try {
      const { clientId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = parseInt(req.query.pageSize as string) || 10;

      const result = await appointmentService.getByClient(clientId, page, pageSize);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const result = await appointmentService.create(req.body);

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
      const result = await appointmentService.update(id, req.body);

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

  async cancel(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await appointmentService.cancel(id);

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

  /**
   * Borrado de una cita - Basado en QUITER API v2
   * Endpoint: POST /appointments/delete
   * Body: { appointmentId: string }
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { appointmentId } = req.body;

      if (!appointmentId) {
        res.status(400).json({
          success: false,
          error: 'appointmentId es requerido',
        });
        return;
      }

      const result = await appointmentService.delete(appointmentId);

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

export const appointmentController = new AppointmentController();
