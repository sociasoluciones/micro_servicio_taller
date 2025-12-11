import { Request, Response } from 'express';
import { authService } from '../services/authService';

export class AuthController {
  /**
   * Genera la URL de autorización OAuth para iniciar el flujo
   */
  async getAuthUrl(req: Request, res: Response): Promise<void> {
    try {
      const redirectUri = req.query.redirect_uri as string || `${req.protocol}://${req.get('host')}/api/auth/callback`;
      const authUrl = authService.getAuthorizationUrl(redirectUri);

      res.status(200).json({
        success: true,
        data: {
          authUrl,
          redirectUri,
        },
      });
    } catch (error: any) {
      console.error('Error al generar URL de autorización:', error);
      res.status(500).json({
        success: false,
        error: 'Error al generar URL de autorización',
      });
    }
  }

  /**
   * Callback OAuth - recibe el código y lo intercambia por token
   */
  async callback(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.query;

      if (!code || typeof code !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Código de autorización no proporcionado',
        });
        return;
      }

      const result = await authService.login(code);

      if (result.success) {
        // Redirigir al frontend con éxito
        res.redirect(`${process.env.ALLOWED_ORIGINS?.split(',')[0]}/login?success=true`);
      } else {
        // Redirigir al frontend con error
        res.redirect(`${process.env.ALLOWED_ORIGINS?.split(',')[0]}/login?error=${encodeURIComponent(result.error || 'Error de autenticación')}`);
      }
    } catch (error: any) {
      console.error('Error en callback OAuth:', error);
      res.redirect(`${process.env.ALLOWED_ORIGINS?.split(',')[0]}/login?error=Error+interno+del+servidor`);
    }
  }

  /**
   * Login OAuth - obtiene token de QUITER
   * Acepta código OAuth o usa el del .env (modo legacy)
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.body;

      const result = await authService.login(code);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(401).json(result);
      }
    } catch (error: any) {
      console.error('Error en login:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.logout();
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  async validateToken(req: Request, res: Response): Promise<void> {
    try {
      const token = req.headers.authorization?.split(' ')[1];

      if (!token) {
        res.status(401).json({
          success: false,
          error: 'Token no proporcionado',
        });
        return;
      }

      const result = await authService.validateToken(token);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Endpoint de monitoreo para ver el estado del token de QUITER
   * GET /api/auth/token-status
   */
  async getTokenStatus(req: Request, res: Response): Promise<void> {
    try {
      const status = authService.getTokenStatus();

      res.status(200).json({
        success: true,
        data: {
          hasToken: status.hasToken,
          expiresAt: status.expiresAt,
          expiresIn: status.expiresIn,
          expiresInMinutes: status.expiresIn ? Math.round(status.expiresIn / 60) : null,
          isExpiringSoon: status.isExpiringSoon,
          status: status.hasToken
            ? status.isExpiringSoon
              ? '⚠️ Próximo a expirar'
              : '✅ Activo'
            : '❌ Sin token',
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener estado del token',
      });
    }
  }
}

export const authController = new AuthController();
