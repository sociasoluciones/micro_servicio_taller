/**
 * Dealer (Concesionario) Type Definitions
 */

export interface Dealer {
  id: string;
  name: string;
  username: string;
  password: string;
  apiKey: string; // Mantener por compatibilidad legacy
  workshopIds: string[]; // IDs de talleres que puede ver
  email: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  rateLimit?: {
    requestsPerMinute: number;
    requestsPerDay: number;
  };
  metadata?: {
    [key: string]: any;
  };
}

export interface CreateDealerDTO {
  name: string;
  username: string;
  password: string;
  workshopIds: string[];
  email: string;
  rateLimit?: {
    requestsPerMinute: number;
    requestsPerDay: number;
  };
  metadata?: {
    [key: string]: any;
  };
}

export interface UpdateDealerDTO {
  name?: string;
  workshopIds?: string[];
  email?: string;
  isActive?: boolean;
  rateLimit?: {
    requestsPerMinute: number;
    requestsPerDay: number;
  };
  metadata?: {
    [key: string]: any;
  };
}

export interface DealerContext {
  dealer: Dealer;
  workshopIds: string[];
}
