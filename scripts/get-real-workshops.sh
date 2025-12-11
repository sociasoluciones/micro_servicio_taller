#!/bin/bash

# Script: get-real-workshops.sh
# Obtiene talleres REALES de QUITER (API original)
# y muestra los IDs para configurar dealers

echo "🔧 Obteniendo talleres REALES de QUITER"
echo "========================================="
echo ""
echo "📡 Consultando API original de QUITER..."
echo ""

# Credenciales OAuth
CLIENT_ID="sociabpo"
CLIENT_SECRET="d9acc22c905ec0b42732db595653a410c76af123"
CODE="90bed32055ee075e094e9e936b419f349f564b30"

# Paso 1: Obtener token OAuth de QUITER
echo "1️⃣ Obteniendo token OAuth de QUITER..."

TOKEN_RESPONSE=$(curl -s -X POST "https://qis.quiter.com/qis/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code" \
  -d "client_id=$CLIENT_ID" \
  -d "client_secret=$CLIENT_SECRET" \
  -d "code=$CODE")

# Verificar si jq está instalado
if ! command -v jq &> /dev/null; then
    echo "❌ Error: jq no está instalado"
    echo "   Instala jq para continuar:"
    echo "   - Ubuntu/Debian: sudo apt-get install jq"
    echo "   - Mac: brew install jq"
    exit 1
fi

ACCESS_TOKEN=$(echo "$TOKEN_RESPONSE" | jq -r '.access_token')

if [ "$ACCESS_TOKEN" = "null" ] || [ -z "$ACCESS_TOKEN" ]; then
  echo "❌ No se pudo obtener el token OAuth"
  echo "Response: $TOKEN_RESPONSE"
  echo ""
  echo "💡 Posibles causas:"
  echo "  - El código OAuth expiró (dura ~1 hora)"
  echo "  - Credenciales incorrectas en el script"
  echo "  - Problemas de red con QUITER"
  exit 1
fi

echo "✅ Token OAuth obtenido: ${ACCESS_TOKEN:0:20}..."
echo ""

# Paso 2: Obtener talleres de QUITER
echo "2️⃣ Consultando talleres en API de QUITER..."

WORKSHOPS_RESPONSE=$(curl -s -X GET "https://qis.quiter.com/qis/api/appointments/v2/workshops" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Accept: application/json; charset=UTF-8")

# Verificar si la respuesta tiene talleres
if echo "$WORKSHOPS_RESPONSE" | jq -e '.workshops' > /dev/null 2>&1; then
  echo "✅ Talleres obtenidos exitosamente"
  echo ""
  echo "📋 TALLERES REALES EN QUITER:"
  echo "============================="
  echo ""

  # Mostrar cada taller con formato
  echo "$WORKSHOPS_RESPONSE" | jq -r '.workshops[] |
    "[\(.id)] \(.name)
    Ciudad: \(.city // "N/A")
    Dirección: \(.address // "N/A")
    Teléfono: \(.phone // "N/A")
    Email: \(.email // "N/A")
    Company ID: \(.companyId // "N/A")
    ---
    "'

  echo ""
  echo "═══════════════════════════════════════════"
  echo ""

  # Obtener todos los IDs
  ALL_IDS=$(echo "$WORKSHOPS_RESPONSE" | jq -r '[.workshops[].id] | @json')

  echo "💡 TODOS LOS IDS (Para copiar):"
  echo "$ALL_IDS"
  echo ""

  echo "📝 EJEMPLOS DE USO:"
  echo "=================="
  echo ""

  echo "1️⃣ Dealer con TODOS los talleres:"
  echo ""
  echo "curl -X POST http://localhost:3001/api/admin/dealers \\"
  echo "  -H 'Content-Type: application/json' \\"
  echo "  -d '{"
  echo "    \"name\": \"Dealer con Acceso Total\","
  echo "    \"email\": \"admin@dealer.com\","
  echo "    \"workshopIds\": []"
  echo "  }'"
  echo ""

  echo "2️⃣ Dealer con talleres específicos:"
  echo ""

  # Obtener primeros 2 talleres como ejemplo
  EXAMPLE_IDS=$(echo "$WORKSHOPS_RESPONSE" | jq -r '[.workshops[0:2][].id] | @json')

  echo "curl -X POST http://localhost:3001/api/admin/dealers \\"
  echo "  -H 'Content-Type: application/json' \\"
  echo "  -d '{"
  echo "    \"name\": \"Dealer Restringido\","
  echo "    \"email\": \"restringido@dealer.com\","
  echo "    \"workshopIds\": $EXAMPLE_IDS"
  echo "  }'"
  echo ""

  echo "3️⃣ Dealer con TODOS los talleres encontrados:"
  echo ""
  echo "curl -X POST http://localhost:3001/api/admin/dealers \\"
  echo "  -H 'Content-Type: application/json' \\"
  echo "  -d '{"
  echo "    \"name\": \"Dealer Completo\","
  echo "    \"email\": \"completo@dealer.com\","
  echo "    \"workshopIds\": $ALL_IDS"
  echo "  }'"

  echo ""
  echo "═══════════════════════════════════════════"
  echo ""

  # Contar talleres
  TOTAL=$(echo "$WORKSHOPS_RESPONSE" | jq '.workshops | length')

  echo "📊 RESUMEN:"
  echo "  - Total de talleres: $TOTAL"
  echo "  - IDs listos para usar: ✅"
  echo ""

else
  echo "❌ Error al obtener talleres"
  echo "Response: $WORKSHOPS_RESPONSE"
  echo ""
  echo "💡 Posibles causas:"
  echo "  - El token expiró (dura 1 hora)"
  echo "  - No tienes permisos para ver talleres"
  echo "  - Problemas de red con QUITER"
  exit 1
fi

echo ""
echo "✅ Proceso completado exitosamente"
echo ""
echo "🚀 Siguiente paso: Crea tu dealer usando uno de los comandos de arriba"
