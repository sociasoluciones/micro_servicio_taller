import { Router } from 'express';
import authRoutes from './authRoutes';
import workshopRoutes from './workshopRoutes';
import appointmentRoutes from './appointmentRoutes';
import clientRoutes from './clientRoutes';
import dealerRoutes from './dealerRoutes';
import adminAuthRoutes from './adminAuthRoutes';
import v1Routes from './v1Routes';

const router = Router();

// Rutas de autenticación OAuth con QUITER (internas)
router.use('/auth', authRoutes);

// Rutas de autenticación de administrador
router.use('/admin/auth', adminAuthRoutes);

// API v1 - Para concesionarios (requiere API Key)
router.use('/v1', v1Routes);

// Rutas de administración (requiere autenticación de admin con JWT)
router.use('/admin/dealers', dealerRoutes);

// Rutas legacy - Mantener compatibilidad con frontend existente
router.use('/workshops', workshopRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/clients', clientRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    endpoints: {
      public: ['/api/health'],
      legacy: ['/api/auth', '/api/workshops', '/api/appointments', '/api/clients'],
      v1: ['/api/v1/*'],
      admin: ['/api/admin/dealers']
    }
  });
});

export default router;
