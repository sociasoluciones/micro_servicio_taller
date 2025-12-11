import { app } from './app';
import { config } from './config';
import { initializeAuth } from './services/initAuth';

// Start server with OAuth initialization
const PORT = config.port;

async function startServer() {
  try {
    console.log('');
    console.log('═══════════════════════════════════════════');
    console.log('🚀 QUITER API Gateway - Iniciando...');
    console.log('═══════════════════════════════════════════');
    console.log('');

    // Inicializar autenticación OAuth con QUITER
    const authSuccess = await initializeAuth();

    if (!authSuccess) {
      console.error('');
      console.error('⚠️  ADVERTENCIA: No se pudo obtener token OAuth');
      console.error('   Las llamadas a QUITER API pueden fallar');
      console.error('   Puedes intentar POST /api/auth/login manualmente');
      console.error('');
    }

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log('');
      console.log('═══════════════════════════════════════════');
      console.log('✅ SERVIDOR INICIADO EXITOSAMENTE');
      console.log('═══════════════════════════════════════════');
      console.log('');
      console.log(`🌐 Puerto:          ${PORT}`);
      console.log(`📝 Entorno:         ${config.nodeEnv}`);
      console.log(`🔗 QUITER API:      ${config.quiterApi.baseUrl}`);
      console.log(`📚 Documentación:   http://localhost:${PORT}/api-docs`);
      console.log(`📄 OpenAPI Spec:    http://localhost:${PORT}/api-docs.json`);
      console.log(`🔐 OAuth:           ${authSuccess ? '✅ Configurado' : '⚠️  Sin configurar'}`);
      console.log('');
      console.log('═══════════════════════════════════════════');
      console.log('');
    });
  } catch (error: any) {
    console.error('');
    console.error('❌ ERROR FATAL al iniciar servidor:', error.message);
    console.error('');
    process.exit(1);
  }
}

// Iniciar el servidor solo si NO está en Lambda
// En Lambda, el handler se encarga de las peticiones
if (require.main === module) {
  startServer();
}

export { app };
