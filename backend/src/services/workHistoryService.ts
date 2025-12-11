import { quiterClient } from './quiterClient';

interface WorkHistoryFilters {
  vehicleId: string;
  withoutFilters?: boolean;
}

interface Part {
  description?: string;
}

interface LabourHistory {
  description?: string;
}

interface Work {
  id?: string;
  vehicleId?: string;
  workshopId?: string;
  customerId?: string;
  creationDate?: string;
  completionDate?: string;
  mileage?: number;
  workshopOrderType?: string;
  serialNumber?: string;
  status?: string;
  totalLabourAmount?: number;
  totalPartsAmount?: number;
  totalBaseAmount?: number;
  parts?: Part[];
  labours?: LabourHistory[];
}

interface WorkHistoryResponse {
  success: boolean;
  works: Work[];
}

export class WorkHistoryService {
  async getAll(filters: WorkHistoryFilters): Promise<WorkHistoryResponse> {
    try {
      // Llamada real a QUITER API v2
      // Según documentación: GET /workhistory?vehicleId={vehicleId}&withoutFilters={withoutFilters}
      console.log('WorkHistoryService.getAll - Llamando a QUITER API con filtros:', filters);

      // Construir parámetros de consulta
      const queryParams = new URLSearchParams();
      queryParams.append('vehicleId', filters.vehicleId);

      if (filters.withoutFilters !== undefined) {
        queryParams.append('withoutFilters', filters.withoutFilters.toString());
      }

      // Según documentación QUITER API v2: GET /workhistory
      // La ruta base es /qis/api/appointments/v2 según la estructura de QUITER
      const url = `/api/appointments/v2/workhistory?${queryParams.toString()}`;
      console.log('📡 Llamando a QUITER:', url);

      // Hacer la llamada a QUITER API v2
      const response = await quiterClient.get<any>(url);

      console.log('✅ Respuesta recibida de QUITER:', {
        totalWorks: response.works?.length || 0,
        vehicleId: filters.vehicleId
      });

      // La respuesta de QUITER es { works: [...] }
      return {
        success: true,
        works: response.works || [],
      };
    } catch (error: any) {
      console.error('❌ Error al obtener work history desde QUITER:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });

      // En caso de error, devolver array vacío en lugar de fallar
      return {
        success: true,
        works: [],
      };
    }
  }
}

export const workHistoryService = new WorkHistoryService();
