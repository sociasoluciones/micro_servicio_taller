import { Request, Response, NextFunction } from 'express';
import { adminAuthService } from '../services/adminAuthService';

/**
 * Middleware de autenticación para rutas de administración
 *
 * Valida que la petición incluya un token JWT válido de administrador.
 * El token debe obtenerse mediante login en POST /api/admin/auth/login
 *
 * Uso:
 * - Header: Authorization: Bearer <jwt_token>
 */
export const adminAuth = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // Obtener el token del header Authorization
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;

    // Validar que se proporcionó un token
    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Acceso no autorizado',
        message: 'Se requiere un token de autenticación. Use el header Authorization: Bearer <token>',
      });
      return;
    }

    // Validar el token
    const validation = adminAuthService.validateToken(token);

    if (!validation.valid) {
      res.status(401).json({
        success: false,
        error: 'Token inválido',
        message: validation.error || 'El token proporcionado no es válido',
      });
      return;
    }

    // Agregar información del admin al request para uso posterior
    (req as any).admin = {
      username: validation.payload.username,
      role: validation.payload.role,
    };

    // Autenticación exitosa
    console.log(`✅ Acceso de administrador autorizado: ${validation.payload.username}`);
    next();
  } catch (error: any) {
    console.error('❌ Error en middleware de autenticación de admin:', error);
    res.status(500).json({
      success: false,
      error: 'Error en autenticación',
      message: 'Ocurrió un error al validar las credenciales de administrador.',
    });
  }
};
