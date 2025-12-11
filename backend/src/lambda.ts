import serverless from 'serverless-http';
import { app } from './app';

// Handler para AWS Lambda
export const handler = serverless(app, {
  // Opciones de configuración
  request: (request: any, event: any, context: any) => {
    // Agregar información del evento de Lambda al request si es necesario
    request.context = context;
    request.event = event;
  },
});
