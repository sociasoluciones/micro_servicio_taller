import { Request, Response } from 'express';
import { dealerAuthService } from '../services/dealerAuthService';

export class DealerAuthController {
  /**
   * Login de dealer
   * POST /api/v1/auth/login
   * Body: { username, password }
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { username, password } = req.body;

      // Validar que se proporcionaron las credenciales
      if (!username || !password) {
        res.status(400).json({
          success: false,
          error: 'Usuario y contraseña son requeridos',
        });
        return;
      }

      // Intentar login
      const result = await dealerAuthService.login(username, password);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(401).json(result);
      }
    } catch (error: any) {
      console.error('❌ Error en login de dealer:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Refrescar token de dealer
   * POST /api/v1/auth/refresh
   * Header: Authorization: Bearer <token>
   */
  async refresh(req: Request, res: Response): Promise<void> {
    try {
      const token = req.headers.authorization?.split(' ')[1];

      if (!token) {
        res.status(401).json({
          success: false,
          error: 'Token no proporcionado',
        });
        return;
      }

      const result = await dealerAuthService.refreshToken(token);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(401).json(result);
      }
    } catch (error: any) {
      console.error('❌ Error al refrescar token de dealer:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Validar token de dealer
   * GET /api/v1/auth/validate
   * Header: Authorization: Bearer <token>
   */
  async validate(req: Request, res: Response): Promise<void> {
    try {
      const token = req.headers.authorization?.split(' ')[1];

      if (!token) {
        res.status(401).json({
          success: false,
          error: 'Token no proporcionado',
        });
        return;
      }

      const validation = dealerAuthService.validateToken(token);

      if (validation.valid) {
        res.status(200).json({
          success: true,
          data: {
            valid: true,
            dealer: {
              id: validation.payload?.dealerId,
              username: validation.payload?.username,
              email: validation.payload?.email,
              workshopIds: validation.payload?.workshopIds,
            },
          },
        });
      } else {
        res.status(401).json({
          success: false,
          error: validation.error || 'Token inválido',
        });
      }
    } catch (error: any) {
      console.error('❌ Error al validar token de dealer:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Obtener información del dealer actual (basado en el token)
   * GET /api/v1/auth/me
   * Header: Authorization: Bearer <token>
   */
  async getMe(req: Request, res: Response): Promise<void> {
    try {
      // El middleware ya validó el token y agregó dealer al request
      const dealer = (req as any).dealer;

      res.status(200).json({
        success: true,
        data: dealer,
      });
    } catch (error: any) {
      console.error('❌ Error al obtener información de dealer:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}

export const dealerAuthController = new DealerAuthController();
