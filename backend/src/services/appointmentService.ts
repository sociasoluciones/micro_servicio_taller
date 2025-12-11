import { quiterClient } from './quiterClient';
import { Appointment, CreateAppointmentRequest, UpdateAppointmentRequest, ApiResponse, PaginatedResponse } from '../types';

export class AppointmentService {
  async getAll(page: number = 1, pageSize: number = 10, filters?: any): Promise<PaginatedResponse<Appointment>> {
    try {
      // Según documentación QUITER: GET /qis/api/appointments/v2/appointments
      // Parámetros aceptados por QUITER: date, contactName, id, plateNumber, workshopId
      // NO acepta: startDate, endDate, status, page, pageSize

      // Construir parámetros solo con los que acepta QUITER API
      const quiterParams: any = {};

      if (filters) {
        // Mapear parámetros a los que acepta QUITER
        if (filters.workshopId) quiterParams.workshopId = filters.workshopId;
        if (filters.contactName) quiterParams.contactName = filters.contactName;
        if (filters.id) quiterParams.id = filters.id;
        if (filters.plateNumber) quiterParams.plateNumber = filters.plateNumber;

        // Si hay startDate pero no es un rango, usar el parámetro 'date' de QUITER
        if (filters.startDate && !filters.endDate) {
          quiterParams.date = filters.startDate.split('T')[0]; // Solo la fecha, sin hora
        } else if (filters.startDate && filters.endDate) {
          // Si hay rango, no enviar 'date' - filtraremos del lado del cliente
        }
      }

      const queryParams = new URLSearchParams(quiterParams);
      const url = `/api/appointments/v2/appointments${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

      const response = await quiterClient.get<any>(url);

      // La respuesta es { appointments: [...] }
      let allAppointments = response.appointments || [];

      // Filtrado del lado del cliente para parámetros que QUITER no soporta

      // Filtrar por rango de fechas (startDate y endDate)
      if (filters?.startDate && filters?.endDate) {
        const startDate = new Date(filters.startDate.split('T')[0]);
        const endDate = new Date(filters.endDate.split('T')[0]);

        allAppointments = allAppointments.filter((appointment: any) => {
          if (!appointment.plannedData?.plannedDate) return false;
          const appointmentDate = new Date(appointment.plannedData.plannedDate);
          return appointmentDate >= startDate && appointmentDate <= endDate;
        });
      }

      // Filtrar por status (QUITER no acepta este parámetro)
      if (filters?.status) {
        allAppointments = allAppointments.filter((appointment: any) =>
          appointment.status === filters.status
        );
      }

      // Filtrar por clientId (si se proporciona)
      if (filters?.clientId) {
        allAppointments = allAppointments.filter((appointment: any) =>
          appointment.clientId === filters.clientId
        );
      }

      // Implementar paginación del lado del cliente
      const totalItems = allAppointments.length;
      const totalPages = Math.ceil(totalItems / pageSize);
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedAppointments = allAppointments.slice(startIndex, endIndex);

      return {
        success: true,
        data: paginatedAppointments,
        pagination: {
          page,
          pageSize,
          totalPages,
          totalItems,
        },
      };
    } catch (error: any) {
      console.error('Error al obtener citas:', error.response?.data || error.message);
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

  async getById(id: string): Promise<ApiResponse<Appointment>> {
    try {
      // Según documentación: GET /qis/api/appointments/v2/appointments/{id}
      const response = await quiterClient.get<Appointment>(`/api/appointments/v2/appointments/${id}`);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al obtener cita:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener la cita',
      };
    }
  }

  async getByWorkshop(workshopId: string, page: number = 1, pageSize: number = 10): Promise<PaginatedResponse<Appointment>> {
    try {
      const response = await quiterClient.get<PaginatedResponse<Appointment>>(
        `/api/appointments/workshop/${workshopId}?page=${page}&pageSize=${pageSize}`
      );

      return response;
    } catch (error: any) {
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

  async getByClient(clientId: string, page: number = 1, pageSize: number = 10): Promise<PaginatedResponse<Appointment>> {
    try {
      const response = await quiterClient.get<PaginatedResponse<Appointment>>(
        `/api/appointments/client/${clientId}?page=${page}&pageSize=${pageSize}`
      );

      return response;
    } catch (error: any) {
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

  async create(appointment: CreateAppointmentRequest): Promise<ApiResponse<Appointment>> {
    try {
      // Según documentación: POST /qis/api/appointments/v2/appointments
      const response = await quiterClient.post<Appointment>('/api/appointments/v2/appointments', appointment);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al crear cita:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al crear la cita',
      };
    }
  }

  async update(id: string, appointment: UpdateAppointmentRequest): Promise<ApiResponse<Appointment>> {
    try {
      // Según documentación: PUT /qis/api/appointments/v2/appointments/{id}
      const response = await quiterClient.put<Appointment>(`/api/appointments/v2/appointments/${id}`, appointment);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al actualizar cita:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al actualizar la cita',
      };
    }
  }

  async cancel(id: string): Promise<ApiResponse<Appointment>> {
    try {
      const response = await quiterClient.put<Appointment>(`/api/appointments/${id}/cancel`);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al cancelar la cita',
      };
    }
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    try {
      // Según documentación: DELETE /qis/api/appointments/v2/appointments/{id}
      await quiterClient.delete(`/api/appointments/v2/appointments/${id}`);

      return {
        success: true,
        message: 'Cita eliminada exitosamente',
      };
    } catch (error: any) {
      console.error('Error al eliminar cita:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al eliminar la cita',
      };
    }
  }
}

export const appointmentService = new AppointmentService();
