import { Router } from 'express';
import { adminAuthController } from '../controllers/adminAuthController';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();

/**
 * @swagger
 * /api/admin/auth/login:
 *   post:
 *     summary: Login de administrador
 *     description: Autentica un administrador y devuelve un token JWT
 *     tags: [Admin - Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: admin
 *               password:
 *                 type: string
 *                 format: password
 *                 example: your_secure_password
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       description: Token JWT para autenticación
 *                     expiresIn:
 *                       type: number
 *                       description: Tiempo de expiración en segundos
 *                       example: 86400
 *                     admin:
 *                       type: object
 *                       properties:
 *                         username:
 *                           type: string
 *                         role:
 *                           type: string
 *                           example: admin
 *       401:
 *         description: Credenciales inválidas
 */
router.post('/login', adminAuthController.login.bind(adminAuthController));

/**
 * @swagger
 * /api/admin/auth/validate:
 *   get:
 *     summary: Valida un token de administrador
 *     tags: [Admin - Auth]
 *     security:
 *       - AdminBearerAuth: []
 *     responses:
 *       200:
 *         description: Token válido
 *       401:
 *         description: Token inválido o expirado
 */
router.get('/validate', adminAuthController.validate.bind(adminAuthController));

/**
 * @swagger
 * /api/admin/auth/me:
 *   get:
 *     summary: Obtiene información del administrador actual
 *     tags: [Admin - Auth]
 *     security:
 *       - AdminBearerAuth: []
 *     responses:
 *       200:
 *         description: Información del administrador
 *       401:
 *         description: No autenticado
 */
router.get('/me', adminAuth, adminAuthController.getMe.bind(adminAuthController));

export default router;
