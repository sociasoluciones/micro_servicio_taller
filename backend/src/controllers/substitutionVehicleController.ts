import { Request, Response } from 'express';
import { substitutionVehicleService } from '../services/substitutionVehicleService';

export class SubstitutionVehicleController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const filters = {
        catratesrac: req.query.catratesrac as string[],
        finalDate: req.query.finalDate as string,
        initialDate: req.query.initialDate as string,
        numberPlate: req.query.numberPlate as string,
        validWorkshops: req.query.validWorkshops as string[],
        vehicleId: req.query.vehicleId as string,
      };
      const result = await substitutionVehicleService.getAll(filters);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ success: false, error: 'Error interno del servidor' });
    }
  }
}

export const substitutionVehicleController = new SubstitutionVehicleController();
