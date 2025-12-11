import { quiterClient } from './quiterClient';

/**
 * Labour Service - Basado en QUITER API v2
 * Endpoint: GET /qis/api/appointments/v2/labours
 */

interface LabourFilters {
  activeAppointment?: boolean;
  description?: string;
  operationGroupCode?: string;
  workshopId?: string;
}

interface Labour {
  id?: string;
  workshopId?: string;
  description?: string;
  activeAppointment?: boolean;
  hoursLabour?: string;
}

interface LaboursResponse {
  success: boolean;
  labours: Labour[];
}

export class LabourService {
  /**
   * Get all labours from QUITER API v2
   * Según documentación: GET /labours
   * Parámetros opcionales: workshopId, description, activeAppointment, operationGroupCode
   */
  async getAll(filters: LabourFilters): Promise<LaboursResponse> {
    try {
      console.log('LabourService.getAll - Llamando a QUITER API con filtros:', filters);

      // Construir parámetros de consulta
      const queryParams = new URLSearchParams();

      if (filters.workshopId) {
        queryParams.append('workshopId', filters.workshopId);
      }

      if (filters.description) {
        queryParams.append('description', filters.description);
      }

      if (filters.activeAppointment !== undefined) {
        queryParams.append('activeAppointment', filters.activeAppointment.toString());
      }

      if (filters.operationGroupCode) {
        queryParams.append('operationGroupCode', filters.operationGroupCode);
      }

      // Según documentación QUITER API v2: GET /labours
      const url = `/api/appointments/v2/labours${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
      console.log('📡 Llamando a QUITER:', url);

      // Hacer la llamada a QUITER API v2
      const response = await quiterClient.get<any>(url);

      console.log('✅ Respuesta recibida de QUITER:', {
        totalLabours: response.labours?.length || 0,
        filters
      });

      // Transformar los labours para formatear hoursLabour correctamente
      // QUITER envía hoursLabour como entero (ej: 300) cuando debería ser decimal (3.00)
      const transformedLabours = (response.labours || []).map((labour: any) => ({
        ...labour,
        hoursLabour: labour.hoursLabour
          ? (labour.hoursLabour / 100).toFixed(2)
          : labour.hoursLabour
      }));

      // La respuesta de QUITER es { labours: [...] }
      return {
        success: true,
        labours: transformedLabours,
      };
    } catch (error: any) {
      console.error('❌ Error al obtener labours desde QUITER:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });

      // En caso de error, devolver array vacío en lugar de fallar
      return {
        success: true,
        labours: [],
      };
    }
  }
}

export const labourService = new LabourService();
