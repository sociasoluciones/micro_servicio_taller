import { Router } from 'express';
import { dealerController } from '../controllers/dealerController';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();

/**
 * Rutas de administración de dealers (Admin only)
 * Todas estas rutas requieren autenticación de administrador
 */

// Aplicar middleware de autenticación a todas las rutas
router.use(adminAuth);

/**
 * @swagger
 * /api/admin/dealers:
 *   get:
 *     summary: Lista todos los dealers
 *     tags: [Admin - Dealers]
 *     security:
 *       - AdminBearerAuth: []
 *     parameters:
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo/inactivo
 *     responses:
 *       200:
 *         description: Lista de dealers
 *       401:
 *         description: No autenticado o token inválido
 */
router.get('/', dealerController.getAll.bind(dealerController));

/**
 * @swagger
 * /api/admin/dealers/{id}:
 *   get:
 *     summary: Obtiene un dealer por ID
 *     tags: [Admin - Dealers]
 *     security:
 *       - AdminBearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dealer encontrado
 *       401:
 *         description: No autenticado o token inválido
 *       404:
 *         description: Dealer no encontrado
 */
router.get('/:id', dealerController.getById.bind(dealerController));

/**
 * @swagger
 * /api/admin/dealers:
 *   post:
 *     summary: Crea un nuevo dealer
 *     tags: [Admin - Dealers]
 *     security:
 *       - AdminBearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               workshopIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Dealer creado exitosamente
 *       401:
 *         description: No autenticado o token inválido
 */
router.post('/', dealerController.create.bind(dealerController));

/**
 * @swagger
 * /api/admin/dealers/{id}:
 *   put:
 *     summary: Actualiza un dealer
 *     tags: [Admin - Dealers]
 *     security:
 *       - AdminBearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dealer actualizado
 *       401:
 *         description: No autenticado o token inválido
 */
router.put('/:id', dealerController.update.bind(dealerController));

/**
 * @swagger
 * /api/admin/dealers/{id}:
 *   delete:
 *     summary: Elimina (desactiva) un dealer
 *     tags: [Admin - Dealers]
 *     security:
 *       - AdminBearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dealer desactivado
 *       401:
 *         description: No autenticado o token inválido
 */
router.delete('/:id', dealerController.delete.bind(dealerController));

/**
 * @swagger
 * /api/admin/dealers/{id}/regenerate-key:
 *   post:
 *     summary: Regenera la API Key de un dealer
 *     tags: [Admin - Dealers]
 *     security:
 *       - AdminBearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: API Key regenerada
 *       401:
 *         description: No autenticado o token inválido
 */
router.post('/:id/regenerate-key', dealerController.regenerateApiKey.bind(dealerController));

export default router;
