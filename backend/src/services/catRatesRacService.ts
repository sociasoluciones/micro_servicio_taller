export class CatRatesRacService {
  async getAll() {
    try {
      // TODO: Implementar llamada real a QUITER API v2
      return {
        success: true,
        CategoryRatesRAC: [
          {
            description: 'Categoría A - Vehículos pequeños',
            id: 'CAT_A',
          },
          {
            description: 'Categoría B - Vehículos medianos',
            id: 'CAT_B',
          },
          {
            description: 'Categoría C - Vehículos grandes',
            id: 'CAT_C',
          },
        ],
      };
    } catch (error) {
      throw new Error('Error obteniendo cat rates RAC desde QUITER');
    }
  }
}

export const catRatesRacService = new CatRatesRacService();
