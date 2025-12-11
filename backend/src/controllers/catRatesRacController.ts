import { Request, Response } from 'express';
import { catRatesRacService } from '../services/catRatesRacService';

export class CatRatesRacController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const result = await catRatesRacService.getAll();
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ success: false, error: 'Error interno del servidor' });
    }
  }
}

export const catRatesRacController = new CatRatesRacController();
