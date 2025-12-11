import { Request, Response } from 'express';
import { adminAuthService } from '../services/adminAuthService';

export class AdminAuthController {
  /**
   * Login de administrador
   * POST /api/admin/auth/login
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
      const result = await adminAuthService.login(username, password);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(401).json(result);
      }
    } catch (error: any) {
      console.error('❌ Error en login de admin:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Validar token de administrador
   * GET /api/admin/auth/validate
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

      const validation = adminAuthService.validateToken(token);

      if (validation.valid) {
        res.status(200).json({
          success: true,
          data: {
            valid: true,
            admin: {
              username: validation.payload?.username,
              role: validation.payload?.role,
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
      console.error('❌ Error al validar token de admin:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Obtener información del usuario actual (basado en el token)
   * GET /api/admin/auth/me
   * Header: Authorization: Bearer <token>
   */
  async getMe(req: Request, res: Response): Promise<void> {
    try {
      // El middleware adminAuth ya validó el token
      // y lo agregó a req.admin
      const admin = (req as any).admin;

      res.status(200).json({
        success: true,
        data: {
          username: admin.username,
          role: admin.role,
        },
      });
    } catch (error: any) {
      console.error('❌ Error al obtener información de admin:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}

export const adminAuthController = new AdminAuthController();
