# Script: get-real-workshops.ps1
# Obtiene talleres REALES de QUITER (API original)
# y muestra los IDs para configurar dealers

Write-Host "🔧 Obteniendo talleres REALES de QUITER" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📡 Consultando API original de QUITER..." -ForegroundColor Yellow
Write-Host ""

# Credenciales OAuth
$clientId = "sociabpo"
$clientSecret = "d9acc22c905ec0b42732db595653a410c76af123"
$code = "90bed32055ee075e094e9e936b419f349f564b30"

# Paso 1: Obtener token OAuth de QUITER
Write-Host "1️⃣ Obteniendo token OAuth de QUITER..." -ForegroundColor Yellow

$oauthBody = @{
    grant_type = "authorization_code"
    client_id = $clientId
    client_secret = $clientSecret
    code = $code
}

try {
    $tokenResponse = Invoke-RestMethod -Uri "https://qis.quiter.com/qis/oauth/token" `
        -Method Post `
        -ContentType "application/x-www-form-urlencoded" `
        -Body $oauthBody

    $accessToken = $tokenResponse.access_token

    if ($accessToken) {
        Write-Host "✅ Token OAuth obtenido: $($accessToken.Substring(0,20))..." -ForegroundColor Green
    } else {
        Write-Host "❌ No se pudo obtener el token" -ForegroundColor Red
        Write-Host "Response: $tokenResponse"
        exit 1
    }
} catch {
    Write-Host "❌ Error al obtener token OAuth:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Posibles causas:" -ForegroundColor Yellow
    Write-Host "  - El código OAuth expiró (dura ~1 hora)" -ForegroundColor Gray
    Write-Host "  - Credenciales incorrectas en el script" -ForegroundColor Gray
    Write-Host "  - Problemas de red con QUITER" -ForegroundColor Gray
    exit 1
}

Write-Host ""

# Paso 2: Obtener talleres de QUITER
Write-Host "2️⃣ Consultando talleres en API de QUITER..." -ForegroundColor Yellow

$headers = @{
    "Authorization" = "Bearer $accessToken"
    "Accept" = "application/json; charset=UTF-8"
}

try {
    $workshopsResponse = Invoke-RestMethod -Uri "https://qis.quiter.com/qis/api/appointments/v2/workshops" `
        -Method Get `
        -Headers $headers

    if ($workshopsResponse.workshops) {
        Write-Host "✅ Talleres obtenidos exitosamente" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 TALLERES REALES EN QUITER:" -ForegroundColor Cyan
        Write-Host "=============================" -ForegroundColor Cyan
        Write-Host ""

        # Mostrar cada taller
        $index = 1
        foreach ($workshop in $workshopsResponse.workshops) {
            Write-Host "[$index] Taller:" -ForegroundColor Yellow
            Write-Host "    ID: $($workshop.id)" -ForegroundColor White
            Write-Host "    Nombre: $($workshop.name)" -ForegroundColor White

            if ($workshop.city) {
                Write-Host "    Ciudad: $($workshop.city)" -ForegroundColor Gray
            }
            if ($workshop.address) {
                Write-Host "    Dirección: $($workshop.address)" -ForegroundColor Gray
            }
            if ($workshop.phone) {
                Write-Host "    Teléfono: $($workshop.phone)" -ForegroundColor Gray
            }
            if ($workshop.email) {
                Write-Host "    Email: $($workshop.email)" -ForegroundColor Gray
            }
            if ($workshop.companyId) {
                Write-Host "    Company ID: $($workshop.companyId)" -ForegroundColor DarkGray
            }

            Write-Host "    ---" -ForegroundColor DarkGray
            Write-Host ""
            $index++
        }

        Write-Host ""
        Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""

        # Crear array de IDs para el comando
        $workshopIds = $workshopsResponse.workshops | ForEach-Object { "`"$($_.id)`"" }
        $idsString = $workshopIds -join ", "
        $allIds = "[$idsString]"

        Write-Host "💡 TODOS LOS IDS (Para copiar):" -ForegroundColor Yellow
        Write-Host $allIds -ForegroundColor White
        Write-Host ""

        Write-Host "📝 EJEMPLOS DE USO:" -ForegroundColor Cyan
        Write-Host "==================" -ForegroundColor Cyan
        Write-Host ""

        Write-Host "1️⃣ Dealer con TODOS los talleres:" -ForegroundColor Yellow
        Write-Host ""
        Write-Host @"
curl -X POST http://localhost:3001/api/admin/dealers \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Dealer con Acceso Total",
    "email": "admin@dealer.com",
    "workshopIds": []
  }'
"@ -ForegroundColor Gray
        Write-Host ""

        Write-Host "2️⃣ Dealer con talleres específicos:" -ForegroundColor Yellow
        Write-Host ""

        # Seleccionar primeros 2 talleres como ejemplo
        if ($workshopsResponse.workshops.Count -ge 2) {
            $firstTwo = $workshopsResponse.workshops[0..1] | ForEach-Object { "`"$($_.id)`"" }
            $exampleIds = "[$($firstTwo -join ', ')]"

            Write-Host @"
curl -X POST http://localhost:3001/api/admin/dealers \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Dealer Restringido",
    "email": "restringido@dealer.com",
    "workshopIds": $exampleIds
  }'
"@ -ForegroundColor Gray
        }

        Write-Host ""
        Write-Host "3️⃣ Con PowerShell:" -ForegroundColor Yellow
        Write-Host ""
        Write-Host @"
`$body = @{
    name = "Nombre del Concesionario"
    email = "contacto@dealer.com"
    workshopIds = @($idsString)
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/api/admin/dealers" ``
    -Method Post ``
    -ContentType "application/json" ``
    -Body `$body
"@ -ForegroundColor Gray

        Write-Host ""
        Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "📊 RESUMEN:" -ForegroundColor Cyan
        Write-Host "  - Total de talleres: $($workshopsResponse.workshops.Count)" -ForegroundColor White
        Write-Host "  - IDs listos para usar: ✅" -ForegroundColor Green
        Write-Host ""

    } else {
        Write-Host "⚠️ No se encontraron talleres en la respuesta" -ForegroundColor Yellow
        Write-Host "Response completo:"
        $workshopsResponse | ConvertTo-Json -Depth 5
    }

} catch {
    Write-Host "❌ Error al obtener talleres:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Posibles causas:" -ForegroundColor Yellow
    Write-Host "  - El token expiró (dura 1 hora)" -ForegroundColor Gray
    Write-Host "  - No tienes permisos para ver talleres" -ForegroundColor Gray
    Write-Host "  - Problemas de red con QUITER" -ForegroundColor Gray
    exit 1
}

Write-Host ""
Write-Host "✅ Proceso completado exitosamente" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 Siguiente paso: Crea tu dealer usando uno de los comandos de arriba" -ForegroundColor Cyan
