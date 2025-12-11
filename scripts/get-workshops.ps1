# Script PowerShell para obtener talleres y ayudar a crear dealers
# Uso: .\get-workshops.ps1

$BaseUrl = "http://localhost:3001"

Write-Host "🔧 QUITER API Gateway - Obtener Talleres" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Paso 1: Login
Write-Host "1️⃣ Obteniendo token OAuth de QUITER..." -ForegroundColor Yellow

try {
    $loginBody = @{
        username = "test"
        password = "test"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody

    if ($loginResponse.success) {
        Write-Host "✅ Login exitoso" -ForegroundColor Green
    } else {
        Write-Host "❌ Error en login" -ForegroundColor Red
        Write-Host $loginResponse
        exit 1
    }
} catch {
    Write-Host "❌ Error al hacer login: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Paso 2: Obtener talleres
Write-Host "2️⃣ Obteniendo lista de talleres..." -ForegroundColor Yellow

try {
    $workshopsResponse = Invoke-RestMethod -Uri "$BaseUrl/api/workshops" -Method Get

    if ($workshopsResponse.success) {
        Write-Host "✅ Talleres obtenidos exitosamente" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 TALLERES DISPONIBLES:" -ForegroundColor Cyan
        Write-Host "========================" -ForegroundColor Cyan
        Write-Host ""

        # Mostrar cada taller
        foreach ($workshop in $workshopsResponse.data) {
            Write-Host "ID: $($workshop.id)" -ForegroundColor White
            Write-Host "Nombre: $($workshop.name)" -ForegroundColor White
            Write-Host "Dirección: $($workshop.address)" -ForegroundColor Gray
            Write-Host "Teléfono: $($workshop.phone)" -ForegroundColor Gray
            Write-Host "---" -ForegroundColor DarkGray
            Write-Host ""
        }

        Write-Host "💡 RESUMEN DE IDS:" -ForegroundColor Yellow
        foreach ($workshop in $workshopsResponse.data) {
            Write-Host "  - $($workshop.id): $($workshop.name)" -ForegroundColor White
        }

        # Crear array de IDs para ejemplo
        $workshopIds = $workshopsResponse.data | ForEach-Object { "`"$($_.id)`"" }
        $idsString = $workshopIds -join ", "

        Write-Host ""
        Write-Host "📝 Para crear un dealer con estos talleres:" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "curl -X POST $BaseUrl/api/admin/dealers ``" -ForegroundColor Gray
        Write-Host "  -H 'Content-Type: application/json' ``" -ForegroundColor Gray
        Write-Host "  -d '{" -ForegroundColor Gray
        Write-Host "    `"name`": `"Nombre del Concesionario`"," -ForegroundColor Gray
        Write-Host "    `"email`": `"contacto@concesionario.com`"," -ForegroundColor Gray
        Write-Host "    `"workshopIds`": [$idsString]" -ForegroundColor Gray
        Write-Host "  }'" -ForegroundColor Gray

        Write-Host ""
        Write-Host "O con PowerShell:" -ForegroundColor Cyan
        Write-Host ""
        Write-Host @"
`$body = @{
    name = "Nombre del Concesionario"
    email = "contacto@concesionario.com"
    workshopIds = @($idsString)
} | ConvertTo-Json

Invoke-RestMethod -Uri "$BaseUrl/api/admin/dealers" ``
    -Method Post ``
    -ContentType "application/json" ``
    -Body `$body
"@ -ForegroundColor Gray

    } else {
        Write-Host "❌ Error al obtener talleres" -ForegroundColor Red
        Write-Host $workshopsResponse
        exit 1
    }
} catch {
    Write-Host "❌ Error al obtener talleres: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Proceso completado" -ForegroundColor Green
