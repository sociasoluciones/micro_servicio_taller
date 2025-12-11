import { Request, Response } from 'express';
import { dealerService } from '../services/dealerService';
import { CreateDealerDTO, UpdateDealerDTO } from '../types/dealer';

/**
 * DealerController - Gestión de concesionarios (Admin only)
 */
export class DealerController {
  /**
   * Lista todos los dealers
   * GET /api/admin/dealers
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const isActive = req.query.isActive === 'true' ? true :
                       req.query.isActive === 'false' ? false :
                       undefined;

      const result = await dealerService.getAll({ isActive });

      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: error.message
      });
    }
  }

  /**
   * Obtiene un dealer por ID
   * GET /api/admin/dealers/:id
   */
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await dealerService.getById(id);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: error.message
      });
    }
  }

  /**
   * Crea un nuevo dealer
   * POST /api/admin/dealers
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const data: CreateDealerDTO = req.body;

      // Validaciones básicas
      if (!data.name || !data.email) {
        res.status(400).json({
          success: false,
          error: 'Datos incompletos',
          message: 'Los campos name y email son requeridos'
        });
        return;
      }

      const result = await dealerService.create(data);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: error.message
      });
    }
  }

  /**
   * Actualiza un dealer
   * PUT /api/admin/dealers/:id
   */
  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const data: UpdateDealerDTO = req.body;

      const result = await dealerService.update(id, data);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: error.message
      });
    }
  }

  /**
   * Elimina un dealer (soft delete)
   * DELETE /api/admin/dealers/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await dealerService.delete(id);

      if (result.success) {
        res.status(200).json({
          success: true,
          message: 'Dealer desactivado exitosamente'
        });
      } else {
        res.status(404).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: error.message
      });
    }
  }

  /**
   * Regenera la API Key de un dealer
   * POST /api/admin/dealers/:id/regenerate-key
   */
  async regenerateApiKey(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await dealerService.regenerateApiKey(id);

      if (result.success) {
        res.status(200).json({
          success: true,
          apiKey: result.apiKey,
          message: 'API Key regenerada exitosamente. Guarde esta clave, no se mostrará nuevamente.'
        });
      } else {
        res.status(404).json(result);
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: error.message
      });
    }
  }

  /**
   * Obtiene información del dealer autenticado (current)
   * GET /api/v1/me
   */
  async getCurrentDealer(req: Request, res: Response): Promise<void> {
    try {
      if (!req.dealer) {
        res.status(401).json({
          success: false,
          error: 'No autenticado',
          message: 'No se encontró información del dealer'
        });
        return;
      }

      // No devolver la API Key completa por seguridad
      const { apiKey, ...dealerInfo } = req.dealer;

      res.status(200).json({
        success: true,
        dealer: {
          ...dealerInfo,
          apiKeyPrefix: apiKey.substring(0, 15) + '...' // Mostrar solo prefijo
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: error.message
      });
    }
  }
}

export const dealerController = new DealerController();
