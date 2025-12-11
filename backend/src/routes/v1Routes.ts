import { Router } from 'express';
import { apiKeyAuth } from '../middleware/apiKeyAuth';
import { dealerFilter, validateWorkshopAccess, injectWorkshopFilter } from '../middleware/dealerFilter';
import dealerAuthRoutes from './dealerAuthRoutes';
import { dealerController } from '../controllers/dealerController';
import { workshopController } from '../controllers/workshopController';
import { appointmentController } from '../controllers/appointmentController';
import { clientController } from '../controllers/clientController';
import { labourController } from '../controllers/labourController';
import { operatorController } from '../controllers/operatorController';
import { operatorSlotController } from '../controllers/operatorSlotController';
import { receptionistController } from '../controllers/receptionistController';
import { scheduleController } from '../controllers/scheduleController';
import { slotController } from '../controllers/slotController';
import { substitutionVehicleController } from '../controllers/substitutionVehicleController';
import { workHistoryController } from '../controllers/workHistoryController';
import { catRatesRacController } from '../controllers/catRatesRacController';

const router = Router();

/**
 * ============================================================
 * API v1 ROUTES - API GATEWAY PARA QUITER
 * ============================================================
 *
 * Este API Gateway actúa como proxy y extensión de QUITER API v2
 *
 * ENDPOINTS BASADOS EN QUITER API v2:
 * - GET /workshops, /workshops/{id}
 * - GET /appointments, POST /appointments, GET /appointments/{id}, PUT /appointments/{id}
 * - POST /appointments/delete (QUITER usa POST en lugar de DELETE)
 * - GET /customers, GET /customers/{id}
 * - GET /vehicles, GET /vehicles/{id}
 * - GET /labours
 * - GET /operators, GET /operators/{id}, GET /operatorslots
 * - GET /receptionists, GET /receptionists/{id}
 * - GET /schedules/{id}, GET /slots
 * - GET /substitutionVehicle
 * - GET /workhistory
 * - GET /catratesrac
 *
 * ENDPOINTS EXCLUSIVOS DEL API GATEWAY (NO EXISTEN EN QUITER):
 * - GET /me - Información del dealer autenticado
 * - GET/POST/PUT/DELETE /admin/dealers/* - Gestión de dealers (Admin only)
 * - POST /admin/dealers/{id}/regenerate-key - Regenerar API Key
 *
 * ENDPOINTS COMENTADOS (NO EXISTEN EN QUITER - QUITER ES SOLO-LECTURA):
 * - POST/PUT /customers - QUITER no permite crear/modificar clientes
 * - POST/PUT /vehicles - QUITER no permite crear/modificar vehículos
 *
 * AUTENTICACIÓN Y FILTRADO:
 * - Todas las rutas requieren autenticación por API Key
 * - Filtrado automático por workshopIds del dealer
 * - Validación de acceso a recursos específicos
 *
 * Basado en: API_appointments_v1.pdf (QUITER API v2)
 */

// Rutas de autenticación de dealers (NO requieren token/API Key)
router.use('/auth', dealerAuthRoutes);

// Aplicar autenticación y filtros a todas las demás rutas
router.use(apiKeyAuth);
router.use(dealerFilter);

/**
 * @swagger
 * /api/v1/me:
 *   get:
 *     summary: Obtiene información del dealer autenticado
 *     description: Endpoint exclusivo del API Gateway (no proviene de QUITER)
 *     tags: [Dealer Info]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: Información del dealer
 *       401:
 *         description: No autenticado
 */
router.get('/me', dealerController.getCurrentDealer.bind(dealerController));

// ==========================================
// WORKSHOPS - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/workshops:
 *   get:
 *     summary: Lista talleres
 *     description: Obtiene lista de talleres filtrada automáticamente por los workshopIds del dealer
 *     tags: [Workshops]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Elementos por página
 *     responses:
 *       200:
 *         description: Lista de talleres autorizada para el dealer
 *       401:
 *         description: API Key inválida
 */
router.get('/workshops', injectWorkshopFilter, workshopController.getAll.bind(workshopController));

/**
 * @swagger
 * /api/v1/workshops/{id}:
 *   get:
 *     summary: Obtiene un taller por ID
 *     description: Obtiene detalle de un taller específico (solo si el dealer tiene acceso)
 *     tags: [Workshops]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del taller
 *     responses:
 *       200:
 *         description: Taller encontrado
 *       403:
 *         description: Acceso denegado - El dealer no tiene acceso a este taller
 *       404:
 *         description: Taller no encontrado
 */
router.get('/workshops/:id', validateWorkshopAccess('id'), workshopController.getById.bind(workshopController));

// ==========================================
// APPOINTMENTS - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/appointments:
 *   get:
 *     summary: Lista citas
 *     description: Obtiene lista de citas filtrada automáticamente por los talleres del dealer
 *     tags: [Appointments]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Página (paginación del lado del cliente)
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Tamaño de página (paginación del lado del cliente)
 *       - in: query
 *         name: workshopId
 *         schema:
 *           type: string
 *         description: Filtrar por taller específico
 *       - in: query
 *         name: contactName
 *         schema:
 *           type: string
 *         description: Filtrar por nombre del contacto
 *       - in: query
 *         name: plateNumber
 *         schema:
 *           type: string
 *         description: Filtrar por placa del vehículo
 *       - in: query
 *         name: id
 *         schema:
 *           type: string
 *         description: Filtrar por ID de cita específica
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha inicio (formato YYYY-MM-DD). Si se usa con endDate, filtra rango del lado del cliente
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha fin (formato YYYY-MM-DD). Requiere startDate para filtrar rango
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [scheduled, confirmed, in_progress, completed, cancelled]
 *         description: Estado de la cita (filtrado del lado del cliente)
 *     responses:
 *       200:
 *         description: Lista de citas
 */
router.get('/appointments', injectWorkshopFilter, appointmentController.getAll.bind(appointmentController));

/**
 * @swagger
 * /api/v1/appointments/{id}:
 *   get:
 *     summary: Obtiene una cita por ID
 *     tags: [Appointments]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cita encontrada
 *       404:
 *         description: Cita no encontrada
 */
router.get('/appointments/:id', appointmentController.getById.bind(appointmentController));

/**
 * @swagger
 * /api/v1/appointments:
 *   post:
 *     summary: Crea una nueva cita
 *     description: Crea una nueva cita según la estructura de QUITER API v2
 *     tags: [Appointments]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 description: ID de la cita (opcional)
 *               workshopId:
 *                 type: string
 *                 description: ID del taller
 *               appointmentType:
 *                 type: string
 *                 description: Tipo de cita
 *               comments:
 *                 type: string
 *                 description: Comentarios de la cita
 *               vehiclePlate:
 *                 type: string
 *                 description: Placa del vehículo
 *               mileage:
 *                 type: integer
 *                 description: Kilometraje
 *               contactName:
 *                 type: string
 *                 description: Nombre del contacto
 *               contactPhone:
 *                 type: string
 *                 description: Teléfono del contacto
 *               contactMail:
 *                 type: string
 *                 description: Email del contacto
 *               clientReceived:
 *                 type: boolean
 *                 description: Cliente ya recibido
 *               pickUpVehicle:
 *                 type: string
 *                 description: Solicitud de recoger vehículo
 *               needReplacementCar:
 *                 type: boolean
 *                 description: Necesita vehículo de sustitución
 *               idvReplacementCar:
 *                 type: string
 *                 description: ID del vehículo de sustitución
 *               initalDateReplacementCar:
 *                 type: string
 *                 description: Fecha inicial vehículo de sustitución
 *               finalDateReplacementCar:
 *                 type: string
 *                 description: Fecha final vehículo de sustitución
 *               plannedData:
 *                 type: object
 *                 properties:
 *                   receptionistId:
 *                     type: string
 *                     description: ID del recepcionista
 *                   plannedDate:
 *                     type: string
 *                     format: date
 *                     description: Fecha planeada (YYYY-MM-DD)
 *                     example: "2025-10-29"
 *                   plannedTime:
 *                     type: string
 *                     format: time
 *                     description: Hora planeada (HH:mm:ss)
 *                     example: "10:30:00"
 *               deliveryData:
 *                 type: object
 *                 properties:
 *                   receptionistId:
 *                     type: string
 *                     description: ID del recepcionista de entrega
 *                   deliveryDate:
 *                     type: string
 *                     format: date
 *                     description: Fecha de entrega (YYYY-MM-DD)
 *                     example: "2025-10-30"
 *                   deliveryTime:
 *                     type: string
 *                     format: time
 *                     description: Hora de entrega (HH:mm:ss)
 *                     example: "16:00:00"
 *               labours:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     description:
 *                       type: string
 *                       description: Descripción del trabajo
 *                     id:
 *                       type: string
 *                       description: ID del trabajo
 *                     plannedHours:
 *                       type: number
 *                       description: Horas planificadas
 *                     operatorId:
 *                       type: string
 *                       description: ID del operador
 *                     teamId:
 *                       type: string
 *                       description: ID del equipo
 *     responses:
 *       201:
 *         description: Cita creada exitosamente
 *       400:
 *         description: Datos inválidos
 */
router.post('/appointments', appointmentController.create.bind(appointmentController));

/**
 * @swagger
 * /api/v1/appointments/{id}:
 *   put:
 *     summary: Actualiza una cita
 *     tags: [Appointments]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Cita actualizada
 *       404:
 *         description: Cita no encontrada
 */
router.put('/appointments/:id', appointmentController.update.bind(appointmentController));

/**
 * @swagger
 * /api/v1/appointments/delete:
 *   post:
 *     summary: Borrado de una cita
 *     description: Elimina una cita del sistema - Basado en QUITER API v2
 *     tags: [Appointments]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - appointmentId
 *             properties:
 *               appointmentId:
 *                 type: string
 *                 description: ID de la cita a eliminar
 *     responses:
 *       200:
 *         description: Cita eliminada exitosamente
 *       400:
 *         description: appointmentId requerido
 *       404:
 *         description: Cita no encontrada
 */
router.post('/appointments/delete', appointmentController.delete.bind(appointmentController));

// ==========================================
// CUSTOMERS - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/customers:
 *   get:
 *     summary: Busca clientes
 *     description: Busca clientes por documentId. IMPORTANTE - El parámetro documentId es requerido.
 *     tags: [Customers]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Número de documento del cliente
 *     responses:
 *       200:
 *         description: Cliente encontrado
 *       400:
 *         description: Parámetro documentId requerido
 *       404:
 *         description: Cliente no encontrado
 */
router.get('/customers', clientController.searchByDocument.bind(clientController));

/**
 * @swagger
 * /api/v1/customers/{id}:
 *   get:
 *     summary: Obtiene un cliente por ID
 *     tags: [Customers]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cliente encontrado
 *       404:
 *         description: Cliente no encontrado
 */
router.get('/customers/:id', clientController.getById.bind(clientController));

// ==========================================
// NOTA: Los siguientes endpoints NO existen en QUITER API v2
// QUITER es SOLO-LECTURA para customers
// Estos endpoints están comentados para alinear con QUITER
// ==========================================
// /**
//  * @swagger
//  * /api/v1/customers:
//  *   post:
//  *     summary: Crea un nuevo cliente (NO EXISTE EN QUITER - DEPRECATED)
//  *     deprecated: true
//  *     tags: [Customers]
//  *     security:
//  *       - ApiKeyAuth: []
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - documentType
//  *               - documentNumber
//  *               - firstName
//  *               - lastName
//  *             properties:
//  *               documentType:
//  *                 type: string
//  *               documentNumber:
//  *                 type: string
//  *               firstName:
//  *                 type: string
//  *               lastName:
//  *                 type: string
//  *               email:
//  *                 type: string
//  *               phone:
//  *                 type: string
//  *     responses:
//  *       201:
//  *         description: Cliente creado
//  */
// router.post('/customers', clientController.create.bind(clientController));

// /**
//  * @swagger
//  * /api/v1/customers/{id}:
//  *   put:
//  *     summary: Actualiza un cliente (NO EXISTE EN QUITER - DEPRECATED)
//  *     deprecated: true
//  *     tags: [Customers]
//  *     security:
//  *       - ApiKeyAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: id
//  *         required: true
//  *         schema:
//  *           type: string
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *     responses:
//  *       200:
//  *         description: Cliente actualizado
//  *       404:
//  *         description: Cliente no encontrado
//  */
// router.put('/customers/:id', clientController.update.bind(clientController));

// ==========================================
// VEHICLES - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/vehicles:
 *   get:
 *     summary: Lista vehículos
 *     tags: [Vehicles]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Lista de vehículos
 */
router.get('/vehicles', clientController.getVehicles.bind(clientController));

/**
 * @swagger
 * /api/v1/vehicles/{id}:
 *   get:
 *     summary: Obtiene un vehículo por ID
 *     tags: [Vehicles]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vehículo encontrado
 *       404:
 *         description: Vehículo no encontrado
 */
router.get('/vehicles/:id', clientController.getVehicleById.bind(clientController));

// ==========================================
// NOTA: Los siguientes endpoints NO existen en QUITER API v2
// QUITER es SOLO-LECTURA para vehicles
// Estos endpoints están comentados para alinear con QUITER
// ==========================================
// /**
//  * @swagger
//  * /api/v1/vehicles:
//  *   post:
//  *     summary: Crea un nuevo vehículo (NO EXISTE EN QUITER - DEPRECATED)
//  *     deprecated: true
//  *     tags: [Vehicles]
//  *     security:
//  *       - ApiKeyAuth: []
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - plate
//  *               - brand
//  *               - model
//  *             properties:
//  *               plate:
//  *                 type: string
//  *               brand:
//  *                 type: string
//  *               model:
//  *                 type: string
//  *               year:
//  *                 type: integer
//  *               color:
//  *                 type: string
//  *     responses:
//  *       201:
//  *         description: Vehículo creado
//  */
// router.post('/vehicles', clientController.createVehicle.bind(clientController));

// /**
//  * @swagger
//  * /api/v1/vehicles/{id}:
//  *   put:
//  *     summary: Actualiza un vehículo (NO EXISTE EN QUITER - DEPRECATED)
//  *     deprecated: true
//  *     tags: [Vehicles]
//  *     security:
//  *       - ApiKeyAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: id
//  *         required: true
//  *         schema:
//  *           type: string
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *     responses:
//  *       200:
//  *         description: Vehículo actualizado
//  *       404:
//  *         description: Vehículo no encontrado
//  */
// router.put('/vehicles/:id', clientController.updateVehicle.bind(clientController));

// ==========================================
// LABOURS - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/labours:
 *   get:
 *     summary: Lista de trabajos/mano de obra
 *     description: Obtiene lista de labours - Basado en QUITER API v2
 *     tags: [Labours]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: activeAppointment
 *         schema:
 *           type: boolean
 *         description: Activo en cita
 *       - in: query
 *         name: description
 *         schema:
 *           type: string
 *         description: Descripción del taller
 *       - in: query
 *         name: operationGroupCode
 *         schema:
 *           type: string
 *         description: Código de grupo de operación
 *       - in: query
 *         name: workshopId
 *         schema:
 *           type: string
 *         description: ID del taller
 *     responses:
 *       200:
 *         description: Lista de labours
 *       401:
 *         description: API Key inválida
 */
router.get('/labours', injectWorkshopFilter, labourController.getAll.bind(labourController));

// ==========================================
// OPERATORS - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/operators:
 *   get:
 *     summary: Búsqueda de operadores
 *     description: Obtiene lista de operadores - Basado en QUITER API v2
 *     tags: [Operators]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: active
 *         schema:
 *           type: string
 *         description: Operador activo
 *       - in: query
 *         name: creationDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de registro del operador
 *       - in: query
 *         name: id
 *         schema:
 *           type: string
 *         description: ID del operador
 *       - in: query
 *         name: leavingDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de baja del operador
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Nombre del operador
 *       - in: query
 *         name: scheduleId
 *         schema:
 *           type: string
 *         description: ID del horario del operador
 *       - in: query
 *         name: sectionId
 *         schema:
 *           type: string
 *         description: ID de sección del operador
 *       - in: query
 *         name: teamId
 *         schema:
 *           type: string
 *         description: ID del equipo del operador
 *       - in: query
 *         name: workshopId
 *         schema:
 *           type: string
 *         description: ID del taller del operador
 *     responses:
 *       200:
 *         description: Lista de operadores
 *       401:
 *         description: API Key inválida
 */
router.get('/operators', injectWorkshopFilter, operatorController.getAll.bind(operatorController));

/**
 * @swagger
 * /api/v1/operators/{id}:
 *   get:
 *     summary: Detalle de operador
 *     description: Obtiene detalle de un operador por ID - Basado en QUITER API v2
 *     tags: [Operators]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del operador
 *     responses:
 *       200:
 *         description: Detalle del operador
 *       404:
 *         description: Operador no encontrado
 */
router.get('/operators/:id', operatorController.getById.bind(operatorController));

/**
 * @swagger
 * /api/v1/operatorslots:
 *   get:
 *     summary: Obtiene slots de operadores
 *     description: Obtiene lista de slots de operadores - Basado en QUITER API v2
 *     tags: [Operators]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha fin
 *       - in: query
 *         name: operatorId
 *         required: true
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         description: IDs de operadores
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha inicio
 *       - in: query
 *         name: workshopId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del taller
 *     responses:
 *       200:
 *         description: Lista de slots de operadores
 *       400:
 *         description: Parámetros requeridos faltantes
 */
router.get('/operatorslots', operatorSlotController.getAll.bind(operatorSlotController));

// ==========================================
// RECEPTIONISTS - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/receptionists:
 *   get:
 *     summary: Búsqueda de recepcionistas
 *     description: Obtiene lista de recepcionistas - Basado en QUITER API v2
 *     tags: [Receptionists]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Workshop está activo
 *       - in: query
 *         name: workshopId
 *         schema:
 *           type: string
 *         description: ID del taller
 *     responses:
 *       200:
 *         description: Lista de recepcionistas
 *       401:
 *         description: API Key inválida
 */
router.get('/receptionists', injectWorkshopFilter, receptionistController.getAll.bind(receptionistController));

/**
 * @swagger
 * /api/v1/receptionists/{id}:
 *   get:
 *     summary: Obtiene detalle de recepcionista por ID
 *     description: Detalle de un recepcionista - Basado en QUITER API v2
 *     tags: [Receptionists]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del recepcionista
 *     responses:
 *       200:
 *         description: Detalle del recepcionista
 *       404:
 *         description: Recepcionista no encontrado
 */
router.get('/receptionists/:id', receptionistController.getById.bind(receptionistController));

// ==========================================
// SCHEDULES - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/schedules/{id}:
 *   get:
 *     summary: Obtiene detalle de horario por ID
 *     description: Detalle de un horario - Basado en QUITER API v2
 *     tags: [Schedules]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del horario
 *     responses:
 *       200:
 *         description: Detalle del horario
 *       404:
 *         description: Horario no encontrado
 */
router.get('/schedules/:id', scheduleController.getById.bind(scheduleController));

// ==========================================
// SLOTS - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/slots:
 *   get:
 *     summary: Obtiene slots de recepcionistas
 *     description: Obtiene lista de slots de recepcionistas - Basado en QUITER API v2
 *     tags: [Receptionists]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha fin
 *       - in: query
 *         name: receptionistId
 *         required: true
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         description: IDs de recepcionistas
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha inicio
 *       - in: query
 *         name: workshopId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del taller
 *     responses:
 *       200:
 *         description: Lista de slots de recepcionistas
 *       400:
 *         description: Parámetros requeridos faltantes
 */
router.get('/slots', slotController.getAll.bind(slotController));

// ==========================================
// SUBSTITUTION VEHICLES - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/substitutionVehicle:
 *   get:
 *     summary: Búsqueda de vehículos de sustitución
 *     description: Obtiene vehículos de sustitución - Basado en QUITER API v2
 *     tags: [Vehicles]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: catratesrac
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *       - in: query
 *         name: finalDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: initialDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: numberPlate
 *         schema:
 *           type: string
 *       - in: query
 *         name: validWorkshops
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *       - in: query
 *         name: vehicleId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de vehículos de sustitución
 */
router.get('/substitutionVehicle', injectWorkshopFilter, substitutionVehicleController.getAll.bind(substitutionVehicleController));

// ==========================================
// WORK HISTORY - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/workhistory:
 *   get:
 *     summary: Obtiene historial de trabajos
 *     description: Historial de trabajos de un vehículo - Basado en QUITER API v2
 *     tags: [Vehicles]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: vehicleId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del vehículo
 *       - in: query
 *         name: withoutFilters
 *         schema:
 *           type: boolean
 *         description: Sin filtros
 *     responses:
 *       200:
 *         description: Historial de trabajos
 *       400:
 *         description: vehicleId es requerido
 */
router.get('/workhistory', workHistoryController.getAll.bind(workHistoryController));

// ==========================================
// CAT RATES RAC - Basado en QUITER API v2
// ==========================================

/**
 * @swagger
 * /api/v1/catratesrac:
 *   get:
 *     summary: Búsqueda de categorías de tarifas RAC
 *     description: Catálogo de categorías RAC - Basado en QUITER API v2
 *     tags: [Vehicles]
 *     security:
 *       - BearerAuth: []
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: Lista de categorías RAC
 */
router.get('/catratesrac', catRatesRacController.getAll.bind(catRatesRacController));

export default router;
