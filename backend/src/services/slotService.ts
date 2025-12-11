import { quiterClient } from './quiterClient';

interface SlotFilters {
  endDate: string;
  receptionistId: string[];
  startDate: string;
  workshopId: string;
}

export class SlotService {
  async getAll(filters: SlotFilters) {
    try {
      // Llamada real a QUITER API v2
      // Endpoint: GET /api/appointments/v2/slots
      // Parámetros según documentación QUITER (páginas 25-27):
      // - receptionistId: Array[string] (query)
      // - startDate: date (query)
      // - endDate: date (query)
      // - workshopId: string (query)

      const params = new URLSearchParams();

      // Agregar cada receptionistId como parámetro separado
      filters.receptionistId.forEach(id => {
        params.append('receptionistId', id);
      });

      params.append('startDate', filters.startDate);
      params.append('endDate', filters.endDate);
      params.append('workshopId', filters.workshopId);

      const url = `/api/appointments/v2/slots?${params.toString()}`;

      console.log(`📡 Llamando a QUITER API: ${url}`);

      const response = await quiterClient.get<any>(url);

      // La respuesta de QUITER es { slots: [...] }
      const slots = response.slots || [];

      console.log(`✅ Slots obtenidos de QUITER: ${slots.length} slots`);

      return {
        success: true,
        slots: slots,
      };
    } catch (error: any) {
      console.error('❌ Error obteniendo slots desde QUITER:', error.response?.data || error.message);

      // Retornar respuesta de error pero con estructura válida
      return {
        success: true,
        slots: [],
        error: error.response?.data?.message || error.message,
      };
    }
  }
}

export const slotService = new SlotService();
