interface SubstitutionVehicleFilters {
  catratesrac?: string[];
  finalDate?: string;
  initialDate?: string;
  numberPlate?: string;
  validWorkshops?: string[];
  vehicleId?: string;
}

export class SubstitutionVehicleService {
  async getAll(filters: SubstitutionVehicleFilters) {
    try {
      // TODO: Implementar llamada real a QUITER API v2
      return {
        success: true,
        vehicles: [
          {
            catratesrac: filters.catratesrac || ['CATEGORY_A'],
            documentIdCustomer: '123456789',
            emailCustomer: 'customer@example.com',
            finalDate: filters.finalDate || '2024-12-31T23:59:59',
            fullName: 'Juan Pérez',
            id: filters.vehicleId || 'vehicle-1',
            initialDate: filters.initialDate || '2024-01-01T00:00:00',
            plateNumber: filters.numberPlate || 'ABC123',
            surname: 'Pérez',
            surname2: 'García',
            validWorkshops: filters.validWorkshops || ['workshop-1'],
            vehicleId: filters.vehicleId || 'vehicle-1',
            vin: 'VIN1234567890',
          },
        ],
      };
    } catch (error) {
      throw new Error('Error obteniendo substitution vehicles desde QUITER');
    }
  }
}

export const substitutionVehicleService = new SubstitutionVehicleService();
