import { quiterClient } from './quiterClient';

/**
 * Schedule Service - Basado en QUITER API v2
 * Endpoint: GET /qis/api/appointments/v2/schedules/{id}
 */

interface Day {
  weekday?: string;
  beginning?: string; // time format
  ending?: string; // time format
}

interface Schedule {
  id?: string;
  description?: string;
  days?: Day[];
}

interface ScheduleResponse {
  success: boolean;
  data?: Schedule;
  error?: string;
}

export class ScheduleService {
  /**
   * Get schedule detail by ID from QUITER API v2
   * Según documentación: GET /schedules/{id}
   */
  async getById(id: string): Promise<ScheduleResponse> {
    try {
      console.log('ScheduleService.getById - Llamando a QUITER API para schedule ID:', id);

      // Según documentación QUITER API v2: GET /schedules/{id}
      const url = `/api/appointments/v2/schedules/${id}`;
      console.log('📡 Llamando a QUITER:', url);

      // Hacer la llamada a QUITER API v2
      const response = await quiterClient.get<Schedule>(url);

      console.log('✅ Respuesta recibida de QUITER para schedule:', {
        id: response.id,
        description: response.description,
        totalDays: response.days?.length || 0
      });

      // Log detallado de los days para debugging
      console.log('📋 Days completos desde QUITER:', JSON.stringify(response.days, null, 2));

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('❌ Error al obtener schedule desde QUITER:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        scheduleId: id
      });

      return {
        success: false,
        error: error.response?.status === 404
          ? 'Schedule no encontrado'
          : 'Error al obtener el schedule'
      };
    }
  }
}

export const scheduleService = new ScheduleService();
