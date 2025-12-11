import { quiterClient } from './quiterClient';
import { Workshop, ApiResponse, PaginatedResponse } from '../types';

export class WorkshopService {
  async getAll(page: number = 1, pageSize: number = 10): Promise<PaginatedResponse<Workshop>> {
    try {
      // Según documentación de QUITER: GET /qis/api/appointments/v2/workshops
      // Parámetro opcional: activeAppointment=true para talleres con cita activa
      const response = await quiterClient.get<any>(`/api/appointments/v2/workshops?activeAppointment=true`);

      // La respuesta de QUITER es { workshops: [...] }
      const workshops = response.workshops || [];

      return {
        success: true,
        data: workshops,
        pagination: {
          page,
          pageSize,
          totalPages: Math.ceil(workshops.length / pageSize),
          totalItems: workshops.length,
        },
      };
    } catch (error: any) {
      console.error('Error al obtener talleres:', error.response?.data || error.message);

      // Si falla, intentar sin parámetros
      try {
        const response2 = await quiterClient.get<any>(`/api/appointments/v2/workshops`);
        const workshops = response2.workshops || [];

        return {
          success: true,
          data: workshops,
          pagination: {
            page,
            pageSize,
            totalPages: Math.ceil(workshops.length / pageSize),
            totalItems: workshops.length,
          },
        };
      } catch (error2: any) {
        console.error('Error al obtener talleres (segundo intento):', error2.response?.data || error2.message);
        return {
          success: false,
          data: [],
          pagination: {
            page,
            pageSize,
            totalPages: 0,
            totalItems: 0,
          },
        };
      }
    }
  }

  async getById(id: string): Promise<ApiResponse<Workshop>> {
    try {
      // Según documentación: GET /qis/api/appointments/v2/workshops/{id}
      const response = await quiterClient.get<Workshop>(`/api/appointments/v2/workshops/${id}`);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al obtener taller:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener el taller',
      };
    }
  }

  async create(workshop: Omit<Workshop, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Workshop>> {
    try {
      const response = await quiterClient.post<Workshop>('/api/workshops', workshop);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al crear el taller',
      };
    }
  }

  async update(id: string, workshop: Partial<Workshop>): Promise<ApiResponse<Workshop>> {
    try {
      const response = await quiterClient.put<Workshop>(`/api/workshops/${id}`, workshop);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al actualizar el taller',
      };
    }
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    try {
      await quiterClient.delete(`/api/workshops/${id}`);

      return {
        success: true,
        message: 'Taller eliminado exitosamente',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al eliminar el taller',
      };
    }
  }
}

export const workshopService = new WorkshopService();
