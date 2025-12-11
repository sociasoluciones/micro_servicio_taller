import jwt from 'jsonwebtoken';
import { config } from '../config';
import { ApiResponse } from '../types';
import { dealerService } from './dealerService';

interface DealerLoginResponse {
  token: string;
  expiresIn: number;
  dealer: {
    id: string;
    name: string;
    email: string;
    workshopIds: string[];
  };
}

export class DealerAuthService {
  /**
   * Autentica un dealer con usuario y contraseña
   * @param username - Nombre de usuario del dealer
   * @param password - Contraseña del dealer
   */
  async login(username: string, password: string): Promise<ApiResponse<DealerLoginResponse>> {
    try {
      // Validar que se proporcionaron las credenciales
      if (!username || !password) {
        return {
          success: false,
          error: 'Usuario y contraseña son requeridos',
        };
      }

      // Buscar el dealer por username
      const dealersResult = await dealerService.getAll();
      const dealer = dealersResult.dealers?.find(d => d.username === username && d.isActive);

      if (!dealer) {
        console.warn('⚠️ Intento de login con usuario inexistente o inactivo:', username);
        return {
          success: false,
          error: 'Credenciales inválidas',
        };
      }

      // Validar la contraseña
      if (dealer.password !== password) {
        console.warn('⚠️ Intento de login con contraseña incorrecta:', username);
        return {
          success: false,
          error: 'Credenciales inválidas',
        };
      }

      // Validar que el JWT secret esté configurado
      if (!config.dealer.jwtSecret) {
        console.error('❌ DEALER_JWT_SECRET no configurado en el servidor');
        return {
          success: false,
          error: 'Error de configuración del servidor',
        };
      }

      // Generar token JWT con expiración de 1 hora (igual que QUITER)
      const payload = {
        dealerId: dealer.id,
        username: dealer.username,
        email: dealer.email,
        workshopIds: dealer.workshopIds,
        role: 'dealer',
        type: 'dealer_token',
      };

      const expiresIn = 60 * 60; // 1 hora en segundos (igual que QUITER)
      const token = jwt.sign(payload, config.dealer.jwtSecret, {
        expiresIn: expiresIn,
      });

      console.log(`✅ Login de dealer exitoso: ${username} (${dealer.name})`);

      return {
        success: true,
        data: {
          token,
          expiresIn,
          dealer: {
            id: dealer.id,
            name: dealer.name,
            email: dealer.email,
            workshopIds: dealer.workshopIds,
          },
        },
      };
    } catch (error: any) {
      console.error('❌ Error en login de dealer:', error);
      return {
        success: false,
        error: 'Error al procesar el login',
      };
    }
  }

  /**
   * Valida un token JWT de dealer
   * @param token - Token JWT a validar
   */
  validateToken(token: string): { valid: boolean; payload?: any; error?: string } {
    try {
      if (!config.dealer.jwtSecret) {
        return { valid: false, error: 'JWT Secret no configurado' };
      }

      const decoded = jwt.verify(token, config.dealer.jwtSecret);

      // Validar que sea un token de dealer
      if (typeof decoded === 'object' && decoded.type === 'dealer_token') {
        return { valid: true, payload: decoded };
      }

      return { valid: false, error: 'Token no es de dealer' };
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        return { valid: false, error: 'Token expirado. Por favor inicie sesión nuevamente.' };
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

  /**
   * Refresca un token que está próximo a expirar
   * @param token - Token actual
   */
  async refreshToken(token: string): Promise<ApiResponse<DealerLoginResponse>> {
    try {
      const validation = this.validateToken(token);

      if (!validation.valid) {
        return {
          success: false,
          error: validation.error || 'Token inválido',
        };
      }

      const payload = validation.payload;

      // Buscar el dealer para asegurarnos que sigue activo
      const dealerResult = await dealerService.getById(payload.dealerId);

      if (!dealerResult.dealer || !dealerResult.dealer.isActive) {
        return {
          success: false,
          error: 'Cuenta inactiva',
        };
      }

      // Generar nuevo token
      const newPayload = {
        dealerId: dealerResult.dealer.id,
        username: dealerResult.dealer.username,
        email: dealerResult.dealer.email,
        workshopIds: dealerResult.dealer.workshopIds,
        role: 'dealer',
        type: 'dealer_token',
      };

      const expiresIn = 60 * 60; // 1 hora
      const newToken = jwt.sign(newPayload, config.dealer.jwtSecret, {
        expiresIn: expiresIn,
      });

      console.log(`🔄 Token refrescado para dealer: ${dealerResult.dealer.username}`);

      return {
        success: true,
        data: {
          token: newToken,
          expiresIn,
          dealer: {
            id: dealerResult.dealer.id,
            name: dealerResult.dealer.name,
            email: dealerResult.dealer.email,
            workshopIds: dealerResult.dealer.workshopIds,
          },
        },
      };
    } catch (error: any) {
      console.error('❌ Error al refrescar token:', error);
      return {
        success: false,
        error: 'Error al refrescar token',
      };
    }
  }
}

export const dealerAuthService = new DealerAuthService();
