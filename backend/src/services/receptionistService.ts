import { quiterClient } from './quiterClient';

/**
 * Receptionist Service - Basado en QUITER API v2
 *
 * Endpoints:
 * - GET /api/appointments/v2/receptionists
 * - GET /api/appointments/v2/receptionists/{id}
 */

interface ReceptionistFilters {
  active?: boolean;
  workshopId?: string;
}

export class ReceptionistService {
  /**
   * Get all receptionists from QUITER API
   * Parámetros según documentación QUITER (páginas 22-23):
   * - workshopId: string (query, opcional)
   * - active: boolean (query, opcional)
   */
  async getAll(filters: ReceptionistFilters) {
    try {
      // Construir URL con parámetros de búsqueda
      const params = new URLSearchParams();

      if (filters.workshopId) {
        params.append('workshopId', filters.workshopId);
      }

      if (filters.active !== undefined) {
        params.append('active', String(filters.active));
      }

      const url = `/api/appointments/v2/receptionists${params.toString() ? '?' + params.toString() : ''}`;

      console.log(`📡 Llamando a QUITER API (receptionists): ${url}`);

      const response = await quiterClient.get<any>(url);

      // La respuesta de QUITER es { receptionists: [...] }
      const receptionists = response.receptionists || [];

      console.log(`✅ Receptionists obtenidos de QUITER: ${receptionists.length} receptionists`);

      return {
        success: true,
        receptionists: receptionists,
      };
    } catch (error: any) {
      console.error('❌ Error obteniendo receptionists desde QUITER:', error.response?.data || error.message);

      // Retornar respuesta de error pero con estructura válida
      return {
        success: true,
        receptionists: [],
        error: error.response?.data?.message || error.message,
      };
    }
  }

  /**
   * Get receptionist by ID from QUITER API
   * Endpoint según documentación: GET /api/appointments/v2/receptionists/{id}
   */
  async getById(id: string) {
    try {
      const url = `/api/appointments/v2/receptionists/${id}`;

      console.log(`📡 Llamando a QUITER API (receptionist by ID): ${url}`);

      const response = await quiterClient.get<any>(url);

      console.log(`✅ Receptionist obtenido de QUITER: ${response.id || id}`);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('❌ Error obteniendo receptionist desde QUITER:', error.response?.data || error.message);

      return {
        success: false,
        error: error.response?.data?.message || 'Receptionist no encontrado',
      };
    }
  }
}

export const receptionistService = new ReceptionistService();
