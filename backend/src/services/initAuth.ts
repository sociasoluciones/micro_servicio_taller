import { authService } from './authService';
import { config } from '../config';

/**
 * Inicializa la autenticación OAuth con QUITER al iniciar el servidor
 * Usa las credenciales fijas del .env que no expiran
 */
export async function initializeAuth(): Promise<boolean> {
  try {
    console.log('🔐 Inicializando autenticación OAuth con QUITER...');

    // Verificar que tenemos las credenciales necesarias
    if (!config.quiterApi.clientId || !config.quiterApi.clientSecret || !config.quiterApi.code) {
      console.error('❌ Faltan credenciales OAuth en .env:');
      if (!config.quiterApi.clientId) console.error('  - QUITER_CLIENT_ID no configurado');
      if (!config.quiterApi.clientSecret) console.error('  - QUITER_CLIENT_SECRET no configurado');
      if (!config.quiterApi.code) console.error('  - QUITER_CODE no configurado');
      return false;
    }

    // Obtener token usando las credenciales fijas del .env
    const result = await authService.login(config.quiterApi.code);

    if (result.success && result.data) {
      console.log('✅ Token OAuth obtenido exitosamente');
      console.log(`📝 Token: ${result.data.token.substring(0, 20)}...`);
      return true;
    } else {
      console.error('❌ Error al obtener token OAuth:', result.error);
      console.error('');
      console.error('💡 SOLUCIÓN:');
      console.error('   Las credenciales en .env pueden estar incorrectas.');
      console.error('   Verifica que QUITER_CODE, QUITER_CLIENT_ID y QUITER_CLIENT_SECRET sean correctos.');
      return false;
    }
  } catch (error: any) {
    console.error('❌ Error inesperado al inicializar autenticación:', error.message);
    return false;
  }
}
