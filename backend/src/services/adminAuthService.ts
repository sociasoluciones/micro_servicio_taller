import jwt from 'jsonwebtoken';
import { config } from '../config';
import { ApiResponse } from '../types';

interface AdminLoginResponse {
  token: string;
  expiresIn: number;
  admin: {
    username: string;
    role: string;
  };
}

export class AdminAuthService {
  /**
   * Autentica un administrador con usuario y contraseña
   * @param username - Nombre de usuario del administrador
   * @param password - Contraseña del administrador
   */
  async login(username: string, password: string): Promise<ApiResponse<AdminLoginResponse>> {
    try {
      // Validar que se proporcionaron las credenciales
      if (!username || !password) {
        return {
          success: false,
          error: 'Usuario y contraseña son requeridos',
        };
      }

      // Validar que las credenciales de admin estén configuradas
      if (!config.admin.username || !config.admin.password) {
        console.error('❌ Credenciales de admin no configuradas en el servidor');
        return {
          success: false,
          error: 'El sistema de autenticación de administrador no está configurado',
        };
      }

      // Validar credenciales
      if (username !== config.admin.username || password !== config.admin.password) {
        console.warn('⚠️ Intento de login de admin con credenciales incorrectas');
        return {
          success: false,
          error: 'Credenciales inválidas',
        };
      }

      // Validar que el JWT secret esté configurado
      if (!config.admin.jwtSecret) {
        console.error('❌ JWT_SECRET no configurado en el servidor');
        return {
          success: false,
          error: 'Error de configuración del servidor',
        };
      }

      // Generar token JWT
      const payload = {
        username,
        role: 'admin',
        type: 'admin_token',
      };

      const expiresIn = 24 * 60 * 60; // 24 horas en segundos
      const token = jwt.sign(payload, config.admin.jwtSecret, {
        expiresIn: expiresIn,
      });

      console.log(`✅ Login de admin exitoso: ${username}`);

      return {
        success: true,
        data: {
          token,
          expiresIn,
          admin: {
            username,
            role: 'admin',
          },
        },
      };
    } catch (error: any) {
      console.error('❌ Error en login de admin:', error);
      return {
        success: false,
        error: 'Error al procesar el login',
      };
    }
  }

  /**
   * Valida un token JWT de administrador
   * @param token - Token JWT a validar
   */
  validateToken(token: string): { valid: boolean; payload?: any; error?: string } {
    try {
      if (!config.admin.jwtSecret) {
        return { valid: false, error: 'JWT Secret no configurado' };
      }

      const decoded = jwt.verify(token, config.admin.jwtSecret);

      // Validar que sea un token de admin
      if (typeof decoded === 'object' && decoded.type === 'admin_token') {
        return { valid: true, payload: decoded };
      }

      return { valid: false, error: 'Token no es de administrador' };
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        return { valid: false, error: 'Token expirado' };
      }
      if (error.name === 'JsonWebTokenError') {
        return { valid: false, error: 'Token inválido' };
      }
      return { valid: false, error: 'Error al validar token' };
    }
  }

  /**
   * Obtiene información del token sin validarlo completamente
   * (útil para debugging)
   */
  decodeToken(token: string): any {
    try {
      return jwt.decode(token);
    } catch (error) {
      return null;
    }
  }
}

export const adminAuthService = new AdminAuthService();
