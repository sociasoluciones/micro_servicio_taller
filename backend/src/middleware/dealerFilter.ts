import { Request, Response, NextFunction } from 'express';
import { dealerService } from '../services/dealerService';

/**
 * Middleware para filtrar datos por dealer
 *
 * Intercepta los resultados y filtra automáticamente por los workshops
 * a los que el dealer tiene acceso
 */
export const dealerFilter = (req: Request, res: Response, next: NextFunction): void => {
  const originalJson = res.json.bind(res);

  res.json = function (data: any): Response {
    // Si no hay dealer en el request, devolver datos sin filtrar
    if (!req.dealer) {
      console.log('⚠️ dealerFilter: No hay dealer en request');
      return originalJson(data);
    }

    const dealer = req.dealer;

    // Si el dealer tiene acceso a todos los workshops (lista vacía), no filtrar
    if (!dealer.workshopIds || dealer.workshopIds.length === 0) {
      console.log('⚠️ dealerFilter: Dealer tiene acceso a TODOS los workshops (lista vacía)');
      console.log('Dealer ID:', dealer.id);
      console.log('Dealer name:', dealer.name);
      console.log('workshopIds:', dealer.workshopIds);
      return originalJson(data);
    }

    console.log('✅ dealerFilter: Filtrando por dealer:', dealer.name);
    console.log('Allowed workshopIds:', dealer.workshopIds);

    // Filtrar datos según el tipo de respuesta
    const filteredData = filterData(data, dealer.workshopIds);

    console.log('Datos antes de filtrar:', data.data ? data.data.length : 'N/A');
    console.log('Datos después de filtrar:', filteredData.data ? filteredData.data.length : 'N/A');

    return originalJson(filteredData);
  };

  next();
};

/**
 * Filtra los datos según los workshops permitidos
 */
function filterData(data: any, allowedWorkshopIds: string[]): any {
  // Si no es un objeto o es null, devolver tal cual
  if (!data || typeof data !== 'object') {
    return data;
  }

  // Si es un array, filtrar cada elemento
  if (Array.isArray(data)) {
    return data
      .filter(item => {
        if (!item || typeof item !== 'object') return true;

        // DETECTAR TIPO DE OBJETO PRIMERO

        // 1. ¿Es un Workshop? (tiene companyId, warehouseId, brandId)
        const isWorkshop = item.companyId !== undefined || item.warehouseId !== undefined || item.brandId !== undefined;

        if (isWorkshop) {
          // Para workshops, verificar si el 'id' está en la lista permitida
          const workshopId = item.id;
          if (!workshopId) return false; // Workshop sin ID, excluir

          const isAllowed = allowedWorkshopIds.includes(String(workshopId));
          console.log(`  🏢 Workshop ID: ${workshopId} → ${isAllowed ? '✅ Permitido' : '❌ Bloqueado'}`);
          return isAllowed;
        }

        // 2. ¿Es un Cliente? (tiene documentId específico de persona, fullName, surname)
        const isCustomer = item.fullName !== undefined || item.surname !== undefined || (item.documentId && item.name && !item.companyId);

        if (isCustomer) {
          console.log(`  👤 Cliente ID: ${item.id} → ✅ Permitido (no se filtra por workshop)`);
          return true; // Los clientes no se filtran por workshop
        }

        // 3. ¿Es un Vehículo? (tiene plate o vin)
        const isVehicle = item.plate !== undefined || item.vin !== undefined;

        if (isVehicle) {
          console.log(`  🚗 Vehículo ID: ${item.id} → ✅ Permitido (no se filtra por workshop)`);
          return true; // Los vehículos no se filtran por workshop
        }

        // 4. ¿Es un Work (historial de trabajos)? (según estructura QUITER v2)
        // Campos identificativos: serialNumber, totalLabourAmount, totalPartsAmount, parts[], labours[]
        const isWork = item.serialNumber !== undefined &&
                      (item.totalLabourAmount !== undefined || item.totalPartsAmount !== undefined) &&
                      (item.parts !== undefined || item.labours !== undefined);

        if (isWork) {
          // Los trabajos SÍ se filtran por workshopId
          const workshopId = item.workshopId;
          if (!workshopId) {
            console.log(`  🔧 Work ID: ${item.id} sin workshopId → ❌ Excluido`);
            return false;
          }

          const isAllowed = allowedWorkshopIds.includes(String(workshopId));
          console.log(`  🔧 Work ID: ${item.id}, Workshop: ${workshopId} → ${isAllowed ? '✅ Permitido' : '❌ Bloqueado'}`);
          return isAllowed;
        }

        // 5. ¿Es una Cita/Appointment? (según estructura QUITER v2)
        // Campos identificativos: workshopId, vehiclePlate, plannedData, contactName, labours
        const isAppointment = item.workshopId !== undefined ||
                            item.vehiclePlate !== undefined ||
                            item.plannedData !== undefined ||
                            (item.contactName !== undefined && item.contactPhone !== undefined);

        if (isAppointment) {
          // Las citas SÍ se filtran por workshopId
          const workshopId = item.workshopId || item.workshop_id || item.taller_id;
          if (!workshopId) {
            console.log(`  📅 Cita ID: ${item.id} sin workshopId → ❌ Excluido`);
            return false; // Cita sin workshop, excluir
          }

          const isAllowed = allowedWorkshopIds.includes(String(workshopId));
          console.log(`  📅 Cita ID: ${item.id}, Workshop: ${workshopId} → ${isAllowed ? '✅ Permitido' : '❌ Bloqueado'}`);
          return isAllowed;
        }

        // 6. ¿Es un Slot de Recepcionista? (según estructura QUITER v2)
        // Campos identificativos: slotsData, activity, schedule, freeSlot
        const isSlot = item.slotsData !== undefined ||
                      (item.activity !== undefined && item.schedule !== undefined && item.freeSlot !== undefined);

        if (isSlot) {
          // Los slots no se filtran por workshop porque ya fueron filtrados en el controller
          // El usuario ya pasó workshopId en la query y el sistema ya validó el acceso
          console.log(`  🕒 Slot ID: ${item.id} → ✅ Permitido (no requiere filtro adicional)`);
          return true;
        }

        // 7. ¿Es un Slot de Operador? (según estructura QUITER v2)
        // Similar a slot de recepcionista pero con operatorId
        const isOperatorSlot = item.slotsData?.operatorId !== undefined ||
                              (item.activity !== undefined && item.schedule !== undefined);

        if (isOperatorSlot) {
          console.log(`  👷 Operator Slot ID: ${item.id} → ✅ Permitido (no requiere filtro adicional)`);
          return true;
        }

        // 8. ¿Es un Operador? (según estructura QUITER v2)
        // Campos identificativos: scheduleId, sectionId, teamId, accountId (y tiene workshopId)
        const isOperator = (item.scheduleId !== undefined || item.sectionId !== undefined ||
                           item.teamId !== undefined || item.accountId !== undefined) &&
                           item.workshopId !== undefined;

        if (isOperator) {
          // Los operadores SÍ se filtran por workshopId
          const workshopId = item.workshopId;
          if (!workshopId) {
            console.log(`  👷 Operador ID: ${item.id} sin workshopId → ❌ Excluido`);
            return false;
          }

          const isAllowed = allowedWorkshopIds.includes(String(workshopId));
          console.log(`  👷 Operador ID: ${item.id}, Workshop: ${workshopId} → ${isAllowed ? '✅ Permitido' : '❌ Bloqueado'}`);
          return isAllowed;
        }

        // 9. ¿Es un Recepcionista? (según estructura QUITER v2)
        // Similar a operador pero sin sectionId/teamId, puede tener active y workshopId
        const isReceptionist = item.active !== undefined && item.workshopId !== undefined &&
                               !item.scheduleId && !item.sectionId && !item.teamId;

        if (isReceptionist) {
          // Los recepcionistas SÍ se filtran por workshopId
          const workshopId = item.workshopId;
          if (!workshopId) {
            console.log(`  📞 Recepcionista ID: ${item.id} sin workshopId → ❌ Excluido`);
            return false;
          }

          const isAllowed = allowedWorkshopIds.includes(String(workshopId));
          console.log(`  📞 Recepcionista ID: ${item.id}, Workshop: ${workshopId} → ${isAllowed ? '✅ Permitido' : '❌ Bloqueado'}`);
          return isAllowed;
        }

        // 10. Objeto desconocido - por seguridad, excluir
        console.log(`  ❓ Objeto desconocido ID: ${item.id} → ❌ Excluido por seguridad`);
        return false;
      })
      .map(item => {
        // Si es un Slot u OperatorSlot, retornar tal cual SIN filtrado recursivo
        // Los slots ya fueron validados y no necesitan procesamiento interno
        const isSlot = item.slotsData !== undefined ||
                      (item.activity !== undefined && item.schedule !== undefined && item.freeSlot !== undefined);
        const isOperatorSlot = item.slotsData?.operatorId !== undefined;

        if (isSlot || isOperatorSlot) {
          return item; // Retornar completo sin filtrar recursivamente
        }

        // Si es un Work, retornar tal cual SIN filtrado recursivo
        // Los works ya fueron validados por workshopId y no deben perder sus arrays internos (labours, parts)
        const isWork = item.serialNumber !== undefined &&
                      (item.totalLabourAmount !== undefined || item.totalPartsAmount !== undefined) &&
                      (item.parts !== undefined || item.labours !== undefined);

        if (isWork) {
          return item; // Retornar completo sin filtrar recursivamente para preservar labours[] y parts[]
        }

        // Para otros objetos, aplicar filtrado recursivo normal
        return filterData(item, allowedWorkshopIds);
      });
  }

  // Si es un objeto con campo 'data' (respuesta típica de API)
  if (data.data) {
    // Detectar si el data contiene un Schedule (tiene days, description, id)
    const isScheduleResponse = data.data &&
                                typeof data.data === 'object' &&
                                data.data.days !== undefined &&
                                data.data.description !== undefined;

    // Si es un Schedule, no filtrar recursivamente para preservar days[]
    if (isScheduleResponse) {
      console.log('📅 Schedule detectado - No se filtrará recursivamente para preservar days[]');
      return data; // Retornar completo sin filtrar
    }

    return {
      ...data,
      data: filterData(data.data, allowedWorkshopIds)
    };
  }

  // Si es un objeto con campo 'works' (respuesta de work history)
  if (data.works && Array.isArray(data.works)) {
    const filteredWorks = filterData(data.works, allowedWorkshopIds);
    return {
      ...data,
      works: filteredWorks
    };
  }

  // Si es un objeto con campo 'items' (lista paginada)
  if (data.items && Array.isArray(data.items)) {
    const filteredItems = filterData(data.items, allowedWorkshopIds);
    return {
      ...data,
      items: filteredItems,
      total: filteredItems.length
    };
  }

  // Si es un objeto simple, detectar su tipo y validar acceso

  // 1. ¿Es un Workshop? (tiene companyId, warehouseId, brandId)
  const isWorkshop = data.companyId !== undefined || data.warehouseId !== undefined || data.brandId !== undefined;

  if (isWorkshop) {
    // Para workshops, verificar si el 'id' está en la lista permitida
    const workshopId = data.id;
    if (workshopId && !allowedWorkshopIds.includes(String(workshopId))) {
      console.log(`  🏢 Workshop individual ID: ${workshopId} → ❌ Bloqueado`);
      return null; // No tiene acceso a este workshop
    }
  }

  // 2. ¿Es una Cita/Appointment? (tiene workshopId explícito)
  const workshopId = data.workshopId || data.workshop_id || data.taller_id;
  if (workshopId && !allowedWorkshopIds.includes(String(workshopId))) {
    console.log(`  📅 Cita individual con Workshop: ${workshopId} → ❌ Bloqueado`);
    return null; // No tiene acceso a este workshop
  }

  // 3. Clientes, vehículos u otros objetos: no filtrar (dejar pasar)

  // Filtrar recursivamente propiedades del objeto
  const filtered: any = {};
  for (const key in data) {
    if (data.hasOwnProperty(key)) {
      filtered[key] = filterData(data[key], allowedWorkshopIds);
    }
  }

  return filtered;
}

/**
 * Middleware para validar acceso a un workshop específico
 * Úsalo en rutas que requieren un workshopId en los parámetros
 */
export const validateWorkshopAccess = (paramName: string = 'workshopId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Si no hay dealer, continuar (sin restricción)
    if (!req.dealer) {
      next();
      return;
    }

    const dealer = req.dealer;

    // Si tiene acceso a todos, continuar
    if (!dealer.workshopIds || dealer.workshopIds.length === 0) {
      next();
      return;
    }

    // Obtener workshopId del parámetro o query
    const workshopId = req.params[paramName] || req.query[paramName];

    if (!workshopId) {
      next();
      return;
    }

    // Validar acceso
    if (!dealerService.hasAccessToWorkshop(dealer, String(workshopId))) {
      res.status(403).json({
        success: false,
        error: 'Acceso denegado',
        message: `No tiene permiso para acceder al taller ${workshopId}`
      });
      return;
    }

    next();
  };
};

/**
 * Middleware para agregar filtro de workshop automáticamente al query
 */
export const injectWorkshopFilter = (req: Request, res: Response, next: NextFunction): void => {
  // Si no hay dealer o tiene acceso a todos, continuar sin modificar
  if (!req.dealer || !req.dealer.workshopIds || req.dealer.workshopIds.length === 0) {
    next();
    return;
  }

  // Agregar workshopIds al query para filtrado automático
  req.query.dealerWorkshopIds = req.dealer.workshopIds.join(',');

  next();
};
