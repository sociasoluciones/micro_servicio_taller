#!/bin/bash

# Script para obtener talleres y ayudar a crear dealers
# Uso: ./get-workshops.sh

BASE_URL="http://localhost:3001"

echo "🔧 QUITER API Gateway - Obtener Talleres"
echo "========================================"
echo ""

# Paso 1: Login
echo "1️⃣ Obteniendo token OAuth de QUITER..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test"}')

if echo "$LOGIN_RESPONSE" | grep -q "success.*true"; then
  echo "✅ Login exitoso"
else
  echo "❌ Error en login"
  echo "$LOGIN_RESPONSE"
  exit 1
fi

echo ""

# Paso 2: Obtener talleres
echo "2️⃣ Obteniendo lista de talleres..."
WORKSHOPS_RESPONSE=$(curl -s "$BASE_URL/api/workshops")

# Verificar si hay talleres
if echo "$WORKSHOPS_RESPONSE" | grep -q "success.*true"; then
  echo "✅ Talleres obtenidos exitosamente"
  echo ""
  echo "📋 TALLERES DISPONIBLES:"
  echo "========================"

  # Mostrar talleres de forma legible
  echo "$WORKSHOPS_RESPONSE" | jq -r '.data[] | "\nID: \(.id)\nNombre: \(.name)\nDirección: \(.address // "N/A")\nTeléfono: \(.phone // "N/A")\n---"'

  echo ""
  echo "💡 RESUMEN DE IDS:"
  echo "$WORKSHOPS_RESPONSE" | jq -r '.data[] | "  - \(.id): \(.name)"'

  echo ""
  echo "📝 Para crear un dealer con estos talleres, usa:"
  echo ""
  echo "curl -X POST $BASE_URL/api/admin/dealers \\"
  echo "  -H 'Content-Type: application/json' \\"
  echo "  -d '{"
  echo "    \"name\": \"Nombre del Concesionario\","
  echo "    \"email\": \"contacto@concesionario.com\","
  echo "    \"workshopIds\": [\"ID1\", \"ID2\", \"ID3\"]"
  echo "  }'"

else
  echo "❌ Error al obtener talleres"
  echo "$WORKSHOPS_RESPONSE"
  exit 1
fi

echo ""
echo "✅ Proceso completado"
