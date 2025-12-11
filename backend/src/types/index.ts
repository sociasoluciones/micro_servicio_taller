// Types based on QUITER API documentation

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  expiresIn: number;
  userId: string;
}

export interface Workshop {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  documentType: string;
  documentNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  vin?: string;
  clientId: string;
}

// Estructura según documentación QUITER API v2
export interface PlannedData {
  receptionistId?: string;
  plannedDate?: string; // format: date (YYYY-MM-DD)
  plannedTime?: string; // format: time (HH:mm:ss)
}

export interface DeliveryData {
  receptionistId?: string;
  deliveryDate?: string; // format: date (YYYY-MM-DD)
  deliveryTime?: string; // format: time (HH:mm:ss)
}

export interface AppointmentLabour {
  description?: string;
  id?: string;
  plannedHours?: number;
  operatorId?: string;
  teamId?: string;
}

export interface Appointment {
  id?: string;
  workshopId?: string;
  appointmentType?: string;
  comments?: string;
  vehiclePlate?: string;
  mileage?: number;
  contactName?: string;
  contactPhone?: string;
  contactMail?: string;
  clientReceived?: boolean;
  pickUpVehicle?: string;
  needReplacementCar?: boolean;
  idvReplacementCar?: string;
  initalDateReplacementCar?: string;
  finalDateReplacementCar?: string;
  plannedData?: PlannedData;
  deliveryData?: DeliveryData;
  labours?: AppointmentLabour[];
}

export interface CreateAppointmentRequest {
  id?: string;
  workshopId?: string;
  appointmentType?: string;
  comments?: string;
  vehiclePlate?: string;
  mileage?: number;
  contactName?: string;
  contactPhone?: string;
  contactMail?: string;
  clientReceived?: boolean;
  pickUpVehicle?: string;
  needReplacementCar?: boolean;
  idvReplacementCar?: string;
  initalDateReplacementCar?: string;
  finalDateReplacementCar?: string;
  plannedData?: PlannedData;
  deliveryData?: DeliveryData;
  labours?: AppointmentLabour[];
}

export interface UpdateAppointmentRequest {
  workshopId?: string;
  appointmentType?: string;
  comments?: string;
  vehiclePlate?: string;
  mileage?: number;
  contactName?: string;
  contactPhone?: string;
  contactMail?: string;
  clientReceived?: boolean;
  pickUpVehicle?: string;
  needReplacementCar?: boolean;
  idvReplacementCar?: string;
  initalDateReplacementCar?: string;
  finalDateReplacementCar?: string;
  plannedData?: PlannedData;
  deliveryData?: DeliveryData;
  labours?: AppointmentLabour[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  error?: string;
  message?: string;
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
  };
}
