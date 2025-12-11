#!/bin/bash

# Script para crear dealer solo con talleres de AUTOMOTORA (Company ID = 3)
# Basado en los talleres reales de QUITER

echo "🏢 Creando Dealer para AUTOMOTORA (Company 3)"
echo "==============================================="
echo ""

# IDs de talleres de Company ID = 3 (extraídos de la respuesta de QUITER)
WORKSHOP_IDS='["311V","312V","313V","301","302","303","304","305","307","308","311","312","313","301V","302V","303V"]'

echo "📋 Talleres de AUTOMOTORA (Company 3):"
echo "  - 311V: LAS VEGAS VWC"
echo "  - 312V: BOUTIQUE VWC"
echo "  - 313V: CARROCERIA VWC"
echo "  - 301:  LAS VEGAS VW"
echo "  - 302:  SAN DIEGO VW"
echo "  - 303:  LAS VEGAS 2 VW"
echo "  - 304:  MEDELLIN PEUGEOT"
echo "  - 305:  MEDELLIN OPEL"
echo "  - 307:  LAS VEGAS SEAT"
echo "  - 308:  LAS VEGAS CUPRA"
echo "  - 311:  LAS VEGAS VW"
echo "  - 312:  BOUTIQUE VW"
echo "  - 313:  CARROCERIA VW"
echo "  - 301V: LAS VEGAS VWC"
echo "  - 302V: SAN DIEGO VWC"
echo "  - 303V: LAS VEGAS 2 VWC"
echo ""
echo "📊 Total: 16 talleres"
echo ""

DEALER_DATA=$(cat <<EOF
{
  "name": "AUTOMOTORA (Company 3)",
  "email": "automotora@dealer.com",
  "workshopIds": $WORKSHOP_IDS,
  "metadata": {
    "companyId": 3,
    "company": "AUTOMOTORA, S.A.",
    "description": "Dealer con acceso solo a talleres de AUTOMOTORA"
  },
  "rateLimit": {
    "requestsPerMinute": 100,
    "requestsPerDay": 50000
  }
}
EOF
)

echo "🚀 Creando dealer en el API Gateway..."
echo ""

RESPONSE=$(curl -s -X POST http://localhost:3001/api/admin/dealers \
  -H "Content-Type: application/json" \
  -d "$DEALER_DATA")

# Verificar si jq está instalado
if ! command -v jq &> /dev/null; then
    echo "⚠️  jq no está instalado, mostrando respuesta raw:"
    echo "$RESPONSE"
    exit 0
fi

if echo "$RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  if [ "$(echo "$RESPONSE" | jq -r '.success')" = "true" ]; then
    echo "═══════════════════════════════════════════"
    echo "✅ DEALER CREADO EXITOSAMENTE!"
    echo "═══════════════════════════════════════════"
    echo ""
    echo "📋 INFORMACIÓN DEL DEALER:"
    echo "  ID:     $(echo "$RESPONSE" | jq -r '.dealer.id')"
    echo "  Nombre: $(echo "$RESPONSE" | jq -r '.dealer.name')"
    echo "  Email:  $(echo "$RESPONSE" | jq -r '.dealer.email')"
    echo "  Estado: $(echo "$RESPONSE" | jq -r '.dealer.isActive')"
    echo ""
    echo "🔑 API KEY (⚠️ GUÁRDALA - NO SE MOSTRARÁ NUEVAMENTE):"
    echo ""
    API_KEY=$(echo "$RESPONSE" | jq -r '.dealer.apiKey')
    echo "  $API_KEY"
    echo ""
    echo "📊 ESTADÍSTICAS:"
    echo "  Talleres asignados: $(echo "$RESPONSE" | jq '.dealer.workshopIds | length')"
    echo "  Rate limit: $(echo "$RESPONSE" | jq -r '.dealer.rateLimit.requestsPerMinute') req/min"
    echo ""
    echo "═══════════════════════════════════════════"
    echo ""
    echo "🧪 PROBAR EL ACCESO:"
    echo ""
    echo "1. Ver información del dealer:"
    echo "   curl -H 'x-api-key: $API_KEY' http://localhost:3001/api/v1/me"
    echo ""
    echo "2. Listar talleres (solo verás los de Company 3):"
    echo "   curl -H 'x-api-key: $API_KEY' http://localhost:3001/api/v1/workshops"
    echo ""
    echo "3. Guardar API Key en variable:"
    echo "   export AUTOMOTORA_API_KEY='$API_KEY'"
    echo "   curl -H \"x-api-key: \$AUTOMOTORA_API_KEY\" http://localhost:3001/api/v1/workshops"
    echo ""
    echo "═══════════════════════════════════════════"
    echo ""

    # Guardar API Key en un archivo (opcional)
    API_KEY_FILE="automotora_api_key.txt"
    echo "$API_KEY" > "$API_KEY_FILE"
    echo "💾 API Key guardada en: $API_KEY_FILE"
    echo ""

  else
    echo "❌ Error al crear dealer"
    echo "$RESPONSE" | jq '.'
  fi
else
  echo "❌ ERROR AL CONECTAR CON EL SERVIDOR:"
  echo "$RESPONSE"
  echo ""
  echo "💡 Asegúrate de que:"
  echo "   1. El servidor backend está corriendo (npm run dev)"
  echo "   2. Estás en la URL correcta: http://localhost:3001"
  exit 1
fi

echo ""
echo "✅ Proceso completado"
echo ""
echo "📚 Documentación adicional:"
echo "   - Ver: FILTRAR_POR_COMPANY.md"
echo "   - Ver: API_GATEWAY_DOCS.md"
