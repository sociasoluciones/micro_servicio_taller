import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { config } from '../config';

export class QuiterClient {
  private client: AxiosInstance;
  private token: string | null = null;
  private tokenExpiresAt: Date | null = null;
  private refreshTimer: NodeJS.Timeout | null = null;
  private isRefreshing: boolean = false;
  private refreshPromise: Promise<void> | null = null;

  // Callback para renovar el token (será configurado por authService)
  private onTokenRefresh: (() => Promise<string>) | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: config.quiterApi.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json; charset=UTF-8',
      },
    });

    // Request interceptor to add auth token (Bearer)
    this.client.interceptors.request.use(
      async (config) => {
        // Verificar si el token está próximo a expirar (menos de 5 minutos)
        if (this.tokenExpiresAt && this.isTokenExpiringSoon()) {
          console.warn('⚠️ Token próximo a expirar, renovando...');
          await this.refreshTokenIfNeeded();
        }

        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
          console.log(`📡 Request to: ${config.url} with token: ${this.token.substring(0, 20)}...`);
        } else {
          console.warn(`⚠️ Request to: ${config.url} WITHOUT TOKEN`);
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling and auto-retry
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        // Si es un error 401 y no hemos intentado renovar aún
        if (error.response?.status === 401 && !originalRequest._retry) {
          console.warn('❌ Token expirado (401), intentando renovar...');
          originalRequest._retry = true;

          try {
            // Intentar renovar el token
            await this.refreshTokenIfNeeded();

            // Reintentar la petición original con el nuevo token
            if (this.token && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${this.token}`;
              console.log('🔄 Reintentando petición con nuevo token...');
              return this.client.request(originalRequest);
            }
          } catch (refreshError) {
            console.error('❌ No se pudo renovar el token:', refreshError);
            this.clearToken();
            return Promise.reject(error);
          }
        }

        // Para cualquier otro error, rechazar
        return Promise.reject(error);
      }
    );
  }

  /**
   * Configura el callback para renovar el token
   */
  setTokenRefreshCallback(callback: () => Promise<string>): void {
    this.onTokenRefresh = callback;
  }

  /**
   * Establece el token y programa su renovación automática
   */
  setToken(token: string, expiresInSeconds: number = 3600): void {
    this.token = token;
    this.tokenExpiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    console.log(`✅ Token guardado: ${token.substring(0, 20)}...`);
    console.log(`⏰ Token expira en: ${new Date(this.tokenExpiresAt).toLocaleString()}`);

    // Cancelar timer anterior si existe
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    // Programar renovación automática 10 minutos antes de que expire
    const refreshTime = expiresInSeconds - 600; // 10 minutos antes
    if (refreshTime > 0) {
      this.refreshTimer = setTimeout(() => {
        console.log('🔄 Renovación automática programada activada');
        this.refreshTokenIfNeeded();
      }, refreshTime * 1000);

      console.log(`⏲️ Renovación automática programada para: ${new Date(Date.now() + refreshTime * 1000).toLocaleString()}`);
    }
  }

  /**
   * Verifica si el token está próximo a expirar (menos de 5 minutos)
   */
  private isTokenExpiringSoon(): boolean {
    if (!this.tokenExpiresAt) return false;

    const now = Date.now();
    const expiresAt = this.tokenExpiresAt.getTime();
    const timeUntilExpiry = expiresAt - now;
    const fiveMinutes = 5 * 60 * 1000;

    return timeUntilExpiry < fiveMinutes;
  }

  /**
   * Renueva el token si está expirado o próximo a expirar
   */
  private async refreshTokenIfNeeded(): Promise<void> {
    // Si ya hay una renovación en proceso, esperar a que termine
    if (this.isRefreshing && this.refreshPromise) {
      console.log('⏳ Esperando renovación de token en progreso...');
      return this.refreshPromise;
    }

    if (!this.onTokenRefresh) {
      console.error('❌ No se configuró callback de renovación de token');
      throw new Error('Token refresh callback not configured');
    }

    this.isRefreshing = true;
    this.refreshPromise = (async () => {
      try {
        console.log('🔄 Iniciando renovación de token...');
        const newToken = await this.onTokenRefresh!();
        // setToken ya fue llamado por el callback
        console.log('✅ Token renovado exitosamente');
      } catch (error) {
        console.error('❌ Error renovando token:', error);
        throw error;
      } finally {
        this.isRefreshing = false;
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  getToken(): string | null {
    return this.token;
  }

  getTokenExpiresAt(): Date | null {
    return this.tokenExpiresAt;
  }

  clearToken(): void {
    this.token = null;
    this.tokenExpiresAt = null;

    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    console.log('🧹 Token limpiado');
  }

  async request<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.client.request<T>(config);
    return response.data;
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'GET', url });
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'POST', url, data });
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PUT', url, data });
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'DELETE', url });
  }
}

export const quiterClient = new QuiterClient();
