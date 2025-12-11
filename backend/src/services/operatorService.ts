import { quiterClient } from './quiterClient';

/**
 * Operator Service - Basado en QUITER API v2
 *
 * Endpoints:
 * - GET /api/appointments/v2/operators
 * - GET /api/appointments/v2/operators/{id}
 */

interface OperatorFilters {
  active?: string;
  creationDate?: string;
  id?: string;
  leavingDate?: string;
  name?: string;
  scheduleId?: string;
  sectionId?: string;
  teamId?: string;
  workshopId?: string;
}

export class OperatorService {
  /**
   * Get all operators from QUITER API
   * Parámetros según documentación QUITER (páginas 18-19):
   * - active: boolean (query, opcional)
   * - creationDate: date (query, opcional)
   * - id: string (query, opcional)
   * - leavingDate: date (query, opcional)
   * - name: string (query, opcional)
   * - scheduleId: string (query, opcional)
   * - sectionId: string (query, opcional)
   * - teamId: string (query, opcional)
   * - workshopId: string (query, opcional)
   */
  async getAll(filters: OperatorFilters) {
    try {
      // Construir URL con parámetros de búsqueda
      const params = new URLSearchParams();

      if (filters.active !== undefined) {
        params.append('active', filters.active);
      }

      if (filters.creationDate) {
        params.append('creationDate', filters.creationDate);
      }

      if (filters.id) {
        params.append('id', filters.id);
      }

      if (filters.leavingDate) {
        params.append('leavingDate', filters.leavingDate);
      }

      if (filters.name) {
        params.append('name', filters.name);
      }

      if (filters.scheduleId) {
        params.append('scheduleId', filters.scheduleId);
      }

      if (filters.sectionId) {
        params.append('sectionId', filters.sectionId);
      }

      if (filters.teamId) {
        params.append('teamId', filters.teamId);
      }

      if (filters.workshopId) {
        params.append('workshopId', filters.workshopId);
      }

      const url = `/api/appointments/v2/operators${params.toString() ? '?' + params.toString() : ''}`;

      console.log(`📡 Llamando a QUITER API (operators): ${url}`);

      const response = await quiterClient.get<any>(url);

      // La respuesta de QUITER es { operators: [...] }
      const operators = response.operators || [];

      console.log(`✅ Operators obtenidos de QUITER: ${operators.length} operators`);

      return {
        success: true,
        operators: operators,
      };
    } catch (error: any) {
      console.error('❌ Error obteniendo operators desde QUITER:', error.response?.data || error.message);

      // Retornar respuesta de error pero con estructura válida
      return {
        success: true,
        operators: [],
        error: error.response?.data?.message || error.message,
      };
    }
  }

  /**
   * Get operator by ID from QUITER API
   * Endpoint según documentación: GET /api/appointments/v2/operators/{id}
   */
  async getById(id: string) {
    try {
      const url = `/api/appointments/v2/operators/${id}`;

      console.log(`📡 Llamando a QUITER API (operator by ID): ${url}`);

      const response = await quiterClient.get<any>(url);

      console.log(`✅ Operator obtenido de QUITER: ${response.id || id}`);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('❌ Error obteniendo operator desde QUITER:', error.response?.data || error.message);

      return {
        success: false,
        error: error.response?.data?.message || 'Operator no encontrado',
      };
    }
  }
}

export const operatorService = new OperatorService();
