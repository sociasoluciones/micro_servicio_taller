import axios from 'axios';
import { quiterClient } from './quiterClient';
import { AuthResponse, ApiResponse } from '../types';
import { config } from '../config';

export class AuthService {
  private currentAuthCode: string | null = null;

  constructor() {
    // Configurar el callback de renovación de token en quiterClient
    quiterClient.setTokenRefreshCallback(async () => {
      console.log('🔄 Callback de renovación invocado');
      return this.refreshToken();
    });
  }

  /**
   * Renueva el token usando el código de autorización actual
   */
  private async refreshToken(): Promise<string> {
    const code = this.currentAuthCode || config.quiterApi.code;

    if (!code) {
      throw new Error('No hay código de autorización disponible para renovar token');
    }

    console.log('🔄 Renovando token de QUITER...');
    const result = await this.getTokenWithCode(code);

    if (!result.success || !result.data?.token) {
      throw new Error(result.error || 'Error renovando token');
    }

    return result.data.token;
  }

  /**
   * Obtiene un token OAuth de QUITER usando un código de autorización
   * @param authCode - Código de autorización obtenido del flujo OAuth
   */
  async getTokenWithCode(authCode: string): Promise<ApiResponse<AuthResponse>> {
    try {
      // Construir la URL completa para OAuth
      const tokenUrl = `${config.quiterApi.baseUrl}${config.quiterApi.oauthTokenUrl}`;

      console.log('🔑 Solicitando token OAuth a:', tokenUrl);
      console.log('📋 Client ID:', config.quiterApi.clientId);

      // Preparar los datos como application/x-www-form-urlencoded
      const params = new URLSearchParams();
      params.append('grant_type', 'authorization_code');
      params.append('client_id', config.quiterApi.clientId);
      params.append('client_secret', config.quiterApi.clientSecret);
      params.append('code', authCode);

      // Hacer la petición POST para obtener el token
      const response = await axios.post(tokenUrl, params.toString(), {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const { access_token, token_type, expires_in } = response.data;

      if (access_token) {
        // Guardar el código para futuras renovaciones
        this.currentAuthCode = authCode;

        // Obtener el tiempo de expiración (QUITER devuelve expires_in en segundos)
        const expiresIn = expires_in || 3600; // Default 1 hora si no viene en la respuesta

        // Guardar el token en el cliente de QUITER con tiempo de expiración
        quiterClient.setToken(access_token, expiresIn);

        console.log(`✅ Token configurado con expiración de ${expiresIn} segundos (${Math.round(expiresIn / 60)} minutos)`);

        return {
          success: true,
          data: {
            token: access_token,
            expiresIn: expiresIn,
            userId: 'oauth_user',
          },
        };
      } else {
        return {
          success: false,
          error: 'No se recibió token de acceso',
        };
      }
    } catch (error: any) {
      console.error('❌ Error detallado OAuth:');
      console.error('  - Status:', error.response?.status);
      console.error('  - Data:', JSON.stringify(error.response?.data, null, 2));
      console.error('  - Message:', error.message);

      // Mensajes de error más descriptivos
      let errorMessage = 'Error al obtener token de autenticación';

      if (error.response?.data?.error === 'invalid_grant') {
        errorMessage = 'Código de autorización inválido o expirado. Necesitas generar un nuevo código OAuth.';
      } else if (error.response?.data?.error === 'invalid_client') {
        errorMessage = 'Credenciales OAuth inválidas. Verifica QUITER_CLIENT_ID y QUITER_CLIENT_SECRET.';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error_description || error.response.data.error;
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Genera la URL de autorización OAuth para redirigir al usuario
   */
  getAuthorizationUrl(redirectUri: string): string {
    const params = new URLSearchParams({
      client_id: config.quiterApi.clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
    });

    return `${config.quiterApi.baseUrl}/oauth/authorize?${params.toString()}`;
  }

  /**
   * Login - intercambia un código OAuth por un token de acceso
   * @param authCode - Código de autorización obtenido del callback OAuth
   */
  async login(authCode?: string): Promise<ApiResponse<AuthResponse>> {
    // Si no se proporciona código, usar el del .env (modo legacy)
    const code = authCode || config.quiterApi.code;

    if (!code) {
      return {
        success: false,
        error: 'No se proporcionó código de autorización',
      };
    }

    return this.getTokenWithCode(code);
  }

  async logout(): Promise<ApiResponse<void>> {
    try {
      quiterClient.clearToken();

      return {
        success: true,
        message: 'Sesión cerrada exitosamente',
      };
    } catch (error: any) {
      quiterClient.clearToken();
      return {
        success: false,
        error: 'Error al cerrar sesión',
      };
    }
  }

  async validateToken(token: string): Promise<ApiResponse<boolean>> {
    try {
      quiterClient.setToken(token);

      // Intentar hacer una petición simple para validar el token
      // Usando el endpoint de testtypes como ejemplo de la documentación
      await quiterClient.get('/api/testdrive/v1/testtypes');

      return {
        success: true,
        data: true,
      };
    } catch (error: any) {
      quiterClient.clearToken();
      return {
        success: true,
        data: false,
      };
    }
  }

  /**
   * Obtiene el estado actual del token de QUITER
   */
  getTokenStatus(): {
    hasToken: boolean;
    expiresAt: Date | null;
    expiresIn: number | null;
    isExpiringSoon: boolean;
  } {
    const token = quiterClient.getToken();
    const expiresAt = quiterClient.getTokenExpiresAt();

    let expiresIn: number | null = null;
    let isExpiringSoon = false;

    if (expiresAt) {
      const now = Date.now();
      const expiresAtTime = expiresAt.getTime();
      expiresIn = Math.max(0, Math.round((expiresAtTime - now) / 1000)); // en segundos

      // Considera "próximo a expirar" si quedan menos de 10 minutos
      isExpiringSoon = expiresIn < 600;
    }

    return {
      hasToken: !!token,
      expiresAt,
      expiresIn,
      isExpiringSoon,
    };
  }
}

export const authService = new AuthService();
