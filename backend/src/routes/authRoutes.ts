import { Router } from 'express';
import { authController } from '../controllers/authController';

const router = Router();

// Obtener URL de autorización OAuth
router.get('/auth-url', authController.getAuthUrl.bind(authController));

// Callback OAuth (QUITER redirige aquí después de autorización)
router.get('/callback', authController.callback.bind(authController));

// Login con código OAuth (o modo legacy sin código)
router.post('/login', authController.login.bind(authController));

// Logout
router.post('/logout', authController.logout.bind(authController));

// Validar token
router.get('/validate', authController.validateToken.bind(authController));

// Endpoint de monitoreo - Ver estado del token de QUITER
router.get('/token-status', authController.getTokenStatus.bind(authController));

export default router;
