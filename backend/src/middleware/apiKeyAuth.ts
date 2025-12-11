import { Request, Response, NextFunction } from 'express';
import { dealerService } from '../services/dealerService';
import { dealerAuthService } from '../services/dealerAuthService';
import { Dealer } from '../types/dealer';

/**
 * Extiende el tipo Request para incluir información del dealer
 */
declare global {
  namespace Express {
    interface Request {
      dealer?: Dealer;
    }
  }
}

/**
 * Middleware para validar API Key o JWT Token
 *
 * Soporta dos métodos de autenticación:
 * 1. API Key (legacy): dealer_live_xxx o dealer_test_xxx
 * 2. JWT Token: Token obtenido via POST /api/v1/auth/login (expira cada hora)
 *
 * Busca credenciales en los headers:
 * - x-api-key: dealer_live_xxx
 * - Authorization: Bearer <token_o_api_key>
 */
export const apiKeyAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Buscar credencial en headers
    let credential = req.headers['x-api-key'] as string;

    // Si no está en x-api-key, buscar en Authorization Bearer
    if (!credential) {
      const authHeader = req.headers['authorization'];
      if (authHeader && authHeader.startsWith('Bearer ')) {
        credential = authHeader.substring(7);
      }
    }

    // Validar que exista alguna credencial
    if (!credential) {
      res.status(401).json({
        success: false,
        error: 'Autenticación requerida',
        message: 'Incluya su token JWT o API Key en el header x-api-key o Authorization: Bearer'
      });
      return;
    }

    // Determinar si es API Key o JWT Token
    const isApiKey = credential.startsWith('dealer_live_') || credential.startsWith('dealer_test_');

    if (isApiKey) {
      // ============================================
      // MÉTODO 1: API Key (Legacy)
      // ============================================
      const result = await dealerService.getByApiKey(credential);

      if (!result.success || !result.dealer) {
        res.status(401).json({
          success: false,
          error: 'API Key inválida',
          message: result.error || 'La API Key proporcionada no es válida o está inactiva'
        });
        return;
      }

      // Adjuntar dealer al request
      req.dealer = result.dealer;
    } else {
      // ============================================
      // MÉTODO 2: JWT Token (Recomendado - expira cada hora)
      // ============================================
      const validation = dealerAuthService.validateToken(credential);

      if (!validation.valid) {
        res.status(401).json({
          success: false,
          error: 'Token inválido',
          message: validation.error || 'El token JWT proporcionado no es válido o ha expirado'
        });
        return;
      }

      // Obtener información completa del dealer desde el token
      const dealerResult = await dealerService.getById(validation.payload.dealerId);

      if (!dealerResult.dealer || !dealerResult.dealer.isActive) {
        res.status(401).json({
          success: false,
          error: 'Cuenta inactiva',
          message: 'La cuenta del dealer está inactiva'
        });
        return;
      }

      // Adjuntar dealer al request
      req.dealer = dealerResult.dealer;
    }

    // Continuar al siguiente middleware
    next();
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Error en autenticación',
      message: error.message
    });
  }
};

/**
 * Middleware opcional para rutas públicas
 * Si hay API Key la valida, si no, continúa sin dealer
 */
export const optionalApiKeyAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    let apiKey = req.headers['x-api-key'] as string;

    if (!apiKey) {
      const authHeader = req.headers['authorization'];
      if (authHeader && authHeader.startsWith('Bearer ')) {
        apiKey = authHeader.substring(7);
      }
    }

    // Si no hay API Key, continuar sin dealer
    if (!apiKey) {
      next();
      return;
    }

    // Si hay API Key, validarla
    const result = await dealerService.getByApiKey(apiKey);

    if (result.success && result.dealer) {
      req.dealer = result.dealer;
    }

    next();
  } catch (error) {
    // En caso de error, continuar sin dealer
    next();
  }
};
