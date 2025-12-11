import { quiterClient } from './quiterClient';
import { Client, Vehicle, ApiResponse, PaginatedResponse } from '../types';

export class ClientService {
  async getAll(page: number = 1, pageSize: number = 10): Promise<PaginatedResponse<Client>> {
    // IMPORTANTE: Este endpoint NO está disponible en QUITER API v2
    // La API de QUITER no provee un endpoint para listar TODOS los clientes
    // Solo permite buscar clientes por documentId

    console.warn('⚠️ GET /api/v1/clients: Este endpoint no está disponible en QUITER');
    console.warn('   Use /api/v1/clients/search?documentId=XXX para buscar un cliente específico');

    return {
      success: false,
      data: [],
      error: 'Endpoint no disponible',
      message: 'El endpoint de listar todos los clientes no está disponible en QUITER. Use GET /api/v1/clients/search?documentId={documentId} para buscar un cliente específico.',
      pagination: {
        page,
        pageSize,
        totalPages: 0,
        totalItems: 0,
      },
    };
  }

  async getById(id: string): Promise<ApiResponse<Client>> {
    try {
      // Según documentación: GET /qis/api/appointments/v2/customers/{id}
      const response = await quiterClient.get<Client>(`/api/appointments/v2/customers/${id}`);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al obtener cliente:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener el cliente',
      };
    }
  }

  async searchByDocument(documentType: string, documentNumber: string): Promise<ApiResponse<Client>> {
    try {
      // Según documentación REAL de QUITER: GET /qis/api/appointments/v2/customers/{documentId}
      // El documentId va en el PATH, no como query parameter
      const response = await quiterClient.get<any>(`/api/appointments/v2/customers/${documentNumber}`);

      // La respuesta es un objeto directo, no un array
      if (response && response.id) {
        return {
          success: true,
          data: response,
        };
      } else {
        return {
          success: false,
          error: 'Cliente no encontrado',
        };
      }
    } catch (error: any) {
      console.error('Error al buscar cliente:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Cliente no encontrado',
      };
    }
  }

  async create(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Client>> {
    try {
      // Según documentación: POST /qis/api/appointments/v2/customers
      const response = await quiterClient.post<Client>('/api/appointments/v2/customers', client);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al crear cliente:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al crear el cliente',
      };
    }
  }

  async update(id: string, client: Partial<Client>): Promise<ApiResponse<Client>> {
    try {
      // Según documentación: PUT /qis/api/appointments/v2/customers/{id}
      const response = await quiterClient.put<Client>(`/api/appointments/v2/customers/${id}`, client);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al actualizar cliente:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al actualizar el cliente',
      };
    }
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    try {
      await quiterClient.delete(`/api/clients/${id}`);

      return {
        success: true,
        message: 'Cliente eliminado exitosamente',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al eliminar el cliente',
      };
    }
  }

  async getVehicles(page: number = 1, pageSize: number = 10): Promise<ApiResponse<Vehicle[]>> {
    try {
      // Según documentación: GET /qis/api/appointments/v2/vehicles
      const response = await quiterClient.get<any>(`/api/appointments/v2/vehicles`);

      const vehicles = response.vehicles || [];

      return {
        success: true,
        data: vehicles,
      };
    } catch (error: any) {
      console.error('Error al obtener vehículos:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener los vehículos',
        data: [],
      };
    }
  }

  async addVehicle(clientId: string, vehicle: Omit<Vehicle, 'id' | 'clientId'>): Promise<ApiResponse<Vehicle>> {
    try {
      const response = await quiterClient.post<Vehicle>(`/api/clients/${clientId}/vehicles`, vehicle);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Error al agregar el vehículo',
      };
    }
  }

  async getVehicleById(id: string): Promise<ApiResponse<Vehicle>> {
    try {
      // Según documentación: GET /qis/api/appointments/v2/vehicles/{id}
      const response = await quiterClient.get<Vehicle>(`/api/appointments/v2/vehicles/${id}`);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al obtener vehículo:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al obtener el vehículo',
      };
    }
  }

  async createVehicle(vehicle: Omit<Vehicle, 'id'>): Promise<ApiResponse<Vehicle>> {
    try {
      // Según documentación: POST /qis/api/appointments/v2/vehicles
      const response = await quiterClient.post<Vehicle>('/api/appointments/v2/vehicles', vehicle);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al crear vehículo:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al crear el vehículo',
      };
    }
  }

  async updateVehicle(id: string, vehicle: Partial<Vehicle>): Promise<ApiResponse<Vehicle>> {
    try {
      // Según documentación: PUT /qis/api/appointments/v2/vehicles/{id}
      const response = await quiterClient.put<Vehicle>(`/api/appointments/v2/vehicles/${id}`, vehicle);

      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Error al actualizar vehículo:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Error al actualizar el vehículo',
      };
    }
  }
}

export const clientService = new ClientService();
