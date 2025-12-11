import { quiterClient } from './quiterClient';

/**
 * Operator Slot Service - Basado en QUITER API v2
 *
 * Endpoint: GET /api/appointments/v2/operatorslots
 */

interface OperatorSlotFilters {
  endDate: string;
  operatorId: string[];
  startDate: string;
  workshopId: string;
}

export class OperatorSlotService {
  /**
   * Get operator slots from QUITER API
   */
  async getAll(filters: OperatorSlotFilters) {
    try {
      // Llamada real a QUITER API v2
      // Endpoint: GET /api/appointments/v2/operatorslots
      // Parámetros según documentación QUITER (páginas 28-29):
      // - operatorId: Array[string] (query)
      // - startDate: date (query)
      // - endDate: date (query)
      // - workshopId: string (query)

      const params = new URLSearchParams();

      // Agregar cada operatorId como parámetro separado
      filters.operatorId.forEach(id => {
        params.append('operatorId', id);
      });

      params.append('startDate', filters.startDate);
      params.append('endDate', filters.endDate);
      params.append('workshopId', filters.workshopId);

      const url = `/api/appointments/v2/operatorslots?${params.toString()}`;

      console.log(`📡 Llamando a QUITER API (operatorslots): ${url}`);

      const response = await quiterClient.get<any>(url);

      // La respuesta de QUITER es { slots: [...] }
      const slots = response.slots || [];

      console.log(`✅ Operator Slots obtenidos de QUITER: ${slots.length} slots`);

      return {
        success: true,
        slots: slots,
      };
    } catch (error: any) {
      console.error('❌ Error obteniendo operator slots desde QUITER:', error.response?.data || error.message);

      // Retornar respuesta de error pero con estructura válida
      return {
        success: true,
        slots: [],
        error: error.response?.data?.message || error.message,
      };
    }
  }
}

export const operatorSlotService = new OperatorSlotService();
