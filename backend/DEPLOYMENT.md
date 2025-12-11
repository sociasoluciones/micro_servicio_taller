# Guía de Despliegue en AWS Lambda con Serverless Framework

## Requisitos Previos

1. **Node.js y npm** instalados (v18 o superior)
2. **Cuenta de AWS** activa
3. **AWS CLI** configurado con credenciales
4. **Serverless Framework** (ya instalado en el proyecto)

## Configuración Inicial

### 1. Configurar AWS CLI

Si no tienes AWS CLI configurado:

```bash
# Instalar AWS CLI (si no está instalado)
# Windows: descarga desde https://aws.amazon.com/cli/
# macOS: brew install awscli
# Linux: sudo apt-get install awscli

# Configurar credenciales
aws configure
```

Se te pedirá:
- AWS Access Key ID
- AWS Secret Access Key
- Default region name (ej: us-east-1)
- Default output format (json)

### 2. Configurar Variables de Entorno

Tienes dos opciones:

#### Opción A: Variables de entorno locales (para desarrollo)

Crea un archivo `.env.production` en el directorio backend:

```env
QUITER_API_BASE_URL=https://api.quiter.com
QUITER_API_CLIENT_ID=tu_client_id
QUITER_API_CLIENT_SECRET=tu_client_secret
API_KEY=tu_api_key
JWT_SECRET=tu_jwt_secret
CORS_ALLOWED_ORIGINS=https://tu-dominio.com,https://otro-dominio.com
```

#### Opción B: AWS Systems Manager Parameter Store (recomendado para producción)

```bash
# Crear parámetros en AWS Systems Manager
aws ssm put-parameter --name "/quiter-api/dev/QUITER_API_CLIENT_ID" --value "tu_client_id" --type "SecureString"
aws ssm put-parameter --name "/quiter-api/dev/QUITER_API_CLIENT_SECRET" --value "tu_client_secret" --type "SecureString"
aws ssm put-parameter --name "/quiter-api/dev/API_KEY" --value "tu_api_key" --type "SecureString"
aws ssm put-parameter --name "/quiter-api/dev/JWT_SECRET" --value "tu_jwt_secret" --type "SecureString"
```

Luego actualiza `serverless.yml` para leer de Parameter Store:

```yaml
environment:
  QUITER_API_CLIENT_ID: ${ssm:/quiter-api/${self:provider.stage}/QUITER_API_CLIENT_ID}
```

## Scripts Disponibles

### Desarrollo Local

```bash
# Ejecutar localmente con nodemon (desarrollo tradicional)
npm run dev

# Ejecutar localmente simulando Lambda con Serverless Offline
npm run sls:offline
```

### Compilación

```bash
# Compilar TypeScript a JavaScript
npm run build
```

### Despliegue

```bash
# Desplegar en entorno por defecto (dev)
npm run sls:deploy

# Desplegar en desarrollo
npm run sls:deploy:dev

# Desplegar en producción
npm run sls:deploy:prod

# Desplegar en región específica
npm run build && serverless deploy --region us-west-2

# Desplegar en stage específico
npm run build && serverless deploy --stage staging
```

### Gestión y Monitoreo

```bash
# Ver información del despliegue actual
npm run sls:info

# Ver logs en tiempo real
npm run sls:logs

# Ver logs de función específica
serverless logs -f api --stage dev --tail

# Eliminar el stack completo de AWS
npm run sls:remove
```

## Proceso de Despliegue Paso a Paso

### 1. Primera vez

```bash
# 1. Instalar dependencias (si no lo has hecho)
npm install

# 2. Compilar el código
npm run build

# 3. Desplegar a AWS
npm run sls:deploy:dev
```

Al finalizar, verás una salida similar a:

```
✔ Service deployed to stack quiter-api-gateway-dev (90s)

endpoint: https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com
functions:
  api: quiter-api-gateway-dev-api (1.2 MB)
```

### 2. Actualizaciones posteriores

Cada vez que hagas cambios en el código:

```bash
npm run sls:deploy:dev
```

## Configuración de Serverless Framework

El archivo `serverless.yml` contiene la configuración principal:

- **Runtime**: Node.js 20.x
- **Memoria**: 512 MB (ajustable según necesidades)
- **Timeout**: 30 segundos (máximo para API Gateway)
- **Región por defecto**: us-east-1
- **API Gateway**: HTTP API (más económico y rápido)

## Consideraciones Importantes

### OAuth Initialization

La función `initializeAuth()` se ejecuta en el cold start de Lambda:
- **Primera invocación (cold start)**: 2-5 segundos más lento
- **Invocaciones siguientes (warm)**: Rápido, reutiliza la instancia

**Recomendación**: Para optimizar, considera:
- Implementar caché de tokens en DynamoDB o ElastiCache
- Usar funciones de warmup para evitar cold starts en producción
- Ajustar la lógica de autenticación para que sea lazy (solo cuando se necesite)

### Límites y Costos

**AWS Lambda Free Tier:**
- 1 millón de solicitudes gratis por mes
- 400,000 GB-segundos de tiempo de cómputo gratis por mes

**Después del Free Tier:**
- $0.20 por 1M de solicitudes
- $0.0000166667 por GB-segundo

**API Gateway HTTP API:**
- $1.00 por millón de solicitudes (primeros 300M)

### Cold Starts

Para reducir cold starts en producción:

```bash
# Instalar plugin de warmup
npm install --save-dev serverless-plugin-warmup

# Agregar al serverless.yml:
plugins:
  - serverless-plugin-warmup

custom:
  warmup:
    default:
      enabled: true
      events:
        - schedule: rate(5 minutes)
```

## Testing del Despliegue

```bash
# Obtener la URL del endpoint
npm run sls:info

# Probar el endpoint
curl https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/api/health

# Probar con Postman o tu cliente HTTP favorito
# URL: https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/api-docs
```

## Troubleshooting

### Error: "Cannot find module"

```bash
# Asegúrate de compilar antes de desplegar
npm run build
npm run sls:deploy
```

### Error: "Credentials not found"

```bash
# Verifica que AWS CLI esté configurado
aws configure list

# Verifica que tengas acceso
aws sts get-caller-identity
```

### Lambda timeout

Si las peticiones tardan más de 30 segundos, considera:
- Aumentar el timeout en `serverless.yml` (hasta 15 minutos para Lambda)
- Usar procesamiento asíncrono para tareas largas
- Optimizar queries y llamadas a APIs externas

### Errores de memoria

```bash
# Aumentar la memoria en serverless.yml
provider:
  memorySize: 1024  # MB
```

## Rollback

Si necesitas volver a una versión anterior:

```bash
# Listar despliegues
serverless deploy list

# Hacer rollback a timestamp específico
serverless rollback --timestamp 2024-01-15T10:30:00
```

## Monitoreo en AWS

1. **CloudWatch Logs**:
   - Ir a AWS Console > CloudWatch > Log groups
   - Buscar `/aws/lambda/quiter-api-gateway-dev-api`

2. **CloudWatch Metrics**:
   - Invocaciones, errores, duración, throttles

3. **X-Ray** (opcional):
   - Agregar tracing en `serverless.yml`:
   ```yaml
   provider:
     tracing:
       lambda: true
   ```

## Seguridad

1. **API Key**: Configura una API Key si necesitas proteger el endpoint
2. **Autenticación**: El JWT está configurado en la aplicación
3. **CORS**: Configura los orígenes permitidos en las variables de entorno
4. **Secrets**: NUNCA hardcodees secrets en el código o en Git

## Recursos Adicionales

- [Documentación de Serverless Framework](https://www.serverless.com/framework/docs)
- [AWS Lambda Developer Guide](https://docs.aws.amazon.com/lambda/)
- [API Gateway Documentation](https://docs.aws.amazon.com/apigateway/)
