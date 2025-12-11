import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import { Dealer, CreateDealerDTO, UpdateDealerDTO } from '../types/dealer';

/**
 * DealerService - Gestión de concesionarios y sus API Keys
 *
 * NOTA: Esta implementación usa almacenamiento en memoria.
 * Para producción, se recomienda usar una base de datos (PostgreSQL, MongoDB, etc.)
 */
class DealerService {
  private dealers: Map<string, Dealer> = new Map();
  private apiKeyIndex: Map<string, string> = new Map(); // apiKey -> dealerId

  constructor() {
    // Inicializar con un dealer de prueba
    this.initializeDefaultDealers();
  }

  /**
   * Crea dealers por defecto para desarrollo
   */
  private initializeDefaultDealers(): void {
    // 1. Dealer de prueba genérico
    const testApiKey = 'dealer_test_default_dealer_key_12345';
    const testDealer: Dealer = {
      id: 'dealer_001',
      name: 'Concesionario Demo',
      username: 'dealer_demo',
      password: 'DealerDemo2025!',
      apiKey: testApiKey,
      workshopIds: [], // Puede ver todos los talleres (vacío = sin restricción)
      email: 'demo@concesionario.com',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      rateLimit: {
        requestsPerMinute: 60,
        requestsPerDay: 10000
      },
      metadata: {
        description: 'Dealer de prueba para desarrollo'
      }
    };

    this.dealers.set(testDealer.id, testDealer);
    this.apiKeyIndex.set(testApiKey, testDealer.id);

    // 2. Dealer AUTOMOTORA (Company ID = 3) con API Key fija
    const automotoraApiKey = 'dealer_live_1e6f808cb6ae4f888adfecd94bf9de5722105bea01aacc9dfc2516772c3efcd0';
    const automotoraDealer: Dealer = {
      id: 'dealer_d48e3f90-da45-4de2-9961-4c7b12859d7b',
      name: 'AUTOMOTORA (Company 3)',
      username: 'automotora',
      password: 'Automotora2025!',
      apiKey: automotoraApiKey,
      workshopIds: [
        '311V', '312V', '313V',  // VWC
        '301', '302', '303',      // VW
        '304',                    // Peugeot
        '305',                    // Opel
        '307',                    // Seat
        '308',                    // Cupra
        '311', '312', '313',      // VW (segunda serie)
        '301V', '302V', '303V'    // VWC (segunda serie)
      ],
      email: 'automotora@dealer.com',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      rateLimit: {
        requestsPerMinute: 100,
        requestsPerDay: 50000
      },
      metadata: {
        companyId: 3,
        company: 'AUTOMOTORA, S.A.',
        description: 'Dealer con acceso solo a talleres de AUTOMOTORA (Company ID = 3)',
        isPermanent: true // Marca este dealer como permanente
      }
    };

    this.dealers.set(automotoraDealer.id, automotoraDealer);
    this.apiKeyIndex.set(automotoraApiKey, automotoraDealer.id);

    console.log('✅ Dealers por defecto inicializados:');
    console.log(`   - ${testDealer.name} (${testDealer.email})`);
    console.log(`     • Username: ${testDealer.username}`);
    console.log(`   - ${automotoraDealer.name} (${automotoraDealer.email})`);
    console.log(`     • Username: ${automotoraDealer.username}`);
    console.log(`     • Talleres asignados: ${automotoraDealer.workshopIds.length}`);
  }

  /**
   * Genera una API Key segura
   */
  private generateApiKey(): string {
    const randomBytes = crypto.randomBytes(32).toString('hex');
    return `dealer_live_${randomBytes}`;
  }

  /**
   * Crea un nuevo dealer
   */
  async create(data: CreateDealerDTO): Promise<{ success: boolean; dealer?: Dealer; error?: string }> {
    try {
      // Validar que el username no esté en uso
      const existingDealer = Array.from(this.dealers.values()).find(d => d.username === data.username);
      if (existingDealer) {
        return {
          success: false,
          error: 'El nombre de usuario ya está en uso'
        };
      }

      const id = `dealer_${uuidv4()}`;
      const apiKey = this.generateApiKey();

      const dealer: Dealer = {
        id,
        name: data.name,
        username: data.username,
        password: data.password,
        apiKey,
        workshopIds: data.workshopIds || [],
        email: data.email,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        rateLimit: data.rateLimit || {
          requestsPerMinute: 60,
          requestsPerDay: 10000
        },
        metadata: data.metadata || {}
      };

      this.dealers.set(id, dealer);
      this.apiKeyIndex.set(apiKey, id);

      console.log(`✅ Dealer creado: ${dealer.name} (${dealer.username})`);

      return {
        success: true,
        dealer
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Error al crear dealer'
      };
    }
  }

  /**
   * Obtiene un dealer por su ID
   */
  async getById(id: string): Promise<{ success: boolean; dealer?: Dealer; error?: string }> {
    const dealer = this.dealers.get(id);

    if (!dealer) {
      return {
        success: false,
        error: 'Dealer no encontrado'
      };
    }

    return {
      success: true,
      dealer
    };
  }

  /**
   * Obtiene un dealer por su API Key
   */
  async getByApiKey(apiKey: string): Promise<{ success: boolean; dealer?: Dealer; error?: string }> {
    const dealerId = this.apiKeyIndex.get(apiKey);

    if (!dealerId) {
      return {
        success: false,
        error: 'API Key inválida'
      };
    }

    const dealer = this.dealers.get(dealerId);

    if (!dealer) {
      return {
        success: false,
        error: 'Dealer no encontrado'
      };
    }

    if (!dealer.isActive) {
      return {
        success: false,
        error: 'Dealer inactivo'
      };
    }

    return {
      success: true,
      dealer
    };
  }

  /**
   * Lista todos los dealers
   */
  async getAll(filters?: { isActive?: boolean }): Promise<{ success: boolean; dealers: Dealer[]; total: number }> {
    let dealers = Array.from(this.dealers.values());

    if (filters?.isActive !== undefined) {
      dealers = dealers.filter(d => d.isActive === filters.isActive);
    }

    return {
      success: true,
      dealers,
      total: dealers.length
    };
  }

  /**
   * Actualiza un dealer
   */
  async update(id: string, data: UpdateDealerDTO): Promise<{ success: boolean; dealer?: Dealer; error?: string }> {
    const dealer = this.dealers.get(id);

    if (!dealer) {
      return {
        success: false,
        error: 'Dealer no encontrado'
      };
    }

    const updatedDealer: Dealer = {
      ...dealer,
      ...data,
      updatedAt: new Date()
    };

    this.dealers.set(id, updatedDealer);

    return {
      success: true,
      dealer: updatedDealer
    };
  }

  /**
   * Elimina un dealer (soft delete)
   */
  async delete(id: string): Promise<{ success: boolean; error?: string }> {
    const dealer = this.dealers.get(id);

    if (!dealer) {
      return {
        success: false,
        error: 'Dealer no encontrado'
      };
    }

    // Soft delete - solo desactivamos
    dealer.isActive = false;
    dealer.updatedAt = new Date();
    this.dealers.set(id, dealer);

    return {
      success: true
    };
  }

  /**
   * Regenera la API Key de un dealer
   */
  async regenerateApiKey(id: string): Promise<{ success: boolean; apiKey?: string; error?: string }> {
    const dealer = this.dealers.get(id);

    if (!dealer) {
      return {
        success: false,
        error: 'Dealer no encontrado'
      };
    }

    // Eliminar la API Key anterior del índice
    this.apiKeyIndex.delete(dealer.apiKey);

    // Generar nueva API Key
    const newApiKey = this.generateApiKey();
    dealer.apiKey = newApiKey;
    dealer.updatedAt = new Date();

    // Actualizar índice
    this.apiKeyIndex.set(newApiKey, id);
    this.dealers.set(id, dealer);

    return {
      success: true,
      apiKey: newApiKey
    };
  }

  /**
   * Verifica si un dealer tiene acceso a un workshop específico
   */
  hasAccessToWorkshop(dealer: Dealer, workshopId: string): boolean {
    // Si workshopIds está vacío, tiene acceso a todos
    if (!dealer.workshopIds || dealer.workshopIds.length === 0) {
      return true;
    }

    return dealer.workshopIds.includes(workshopId);
  }

  /**
   * Filtra una lista de workshops por los que el dealer tiene acceso
   */
  filterWorkshops(dealer: Dealer, workshops: any[]): any[] {
    // Si tiene acceso a todos, devolver todos
    if (!dealer.workshopIds || dealer.workshopIds.length === 0) {
      return workshops;
    }

    // Filtrar por los workshops permitidos
    return workshops.filter(workshop =>
      dealer.workshopIds.includes(workshop.id || workshop._id || workshop.workshopId)
    );
  }
}

export const dealerService = new DealerService();
