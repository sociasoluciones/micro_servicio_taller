import { Router } from 'express';
import { dealerAuthController } from '../controllers/dealerAuthController';

const router = Router();

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login de dealer (concesionario)
 *     description: Autentica un dealer con usuario y contraseña. Devuelve un token JWT válido por 1 hora.
 *     tags: [Dealer Auth]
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
 *                 example: dealer_demo
 *               password:
 *                 type: string
 *                 format: password
 *                 example: DealerDemo2025!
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
 *                       description: Token JWT para autenticación (válido por 1 hora)
 *                     expiresIn:
 *                       type: number
 *                       description: Tiempo de expiración en segundos
 *                       example: 3600
 *                     dealer:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         email:
 *                           type: string
 *                         workshopIds:
 *                           type: array
 *                           items:
 *                             type: string
 *       401:
 *         description: Credenciales inválidas
 */
router.post('/login', dealerAuthController.login.bind(dealerAuthController));

/**
 * @swagger
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresca el token de un dealer
 *     description: Genera un nuevo token JWT usando un token válido existente
 *     tags: [Dealer Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Token refrescado exitosamente
 *       401:
 *         description: Token inválido o expirado
 */
router.post('/refresh', dealerAuthController.refresh.bind(dealerAuthController));

/**
 * @swagger
 * /api/v1/auth/validate:
 *   get:
 *     summary: Valida un token de dealer
 *     tags: [Dealer Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Token válido
 *       401:
 *         description: Token inválido o expirado
 */
router.get('/validate', dealerAuthController.validate.bind(dealerAuthController));

/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Obtiene información del dealer actual
 *     tags: [Dealer Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Información del dealer
 *       401:
 *         description: No autenticado
 */
router.get('/me', dealerAuthController.getMe.bind(dealerAuthController));

export default router;
