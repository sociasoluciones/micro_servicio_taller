# Script para crear dealer solo con talleres de AUTOMOTORA (Company ID = 3)
# Basado en los talleres reales de QUITER

Write-Host "🏢 Creando Dealer para AUTOMOTORA (Company 3)" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# IDs de talleres de Company ID = 3 (extraídos de la respuesta de QUITER)
$workshopIds = @(
    "311V", "312V", "313V",  # VWC
    "301", "302", "303",      # VW
    "304",                    # Peugeot
    "305",                    # Opel
    "307",                    # Seat
    "308",                    # Cupra
    "311", "312", "313",      # VW (segunda serie)
    "301V", "302V", "303V"    # VWC (segunda serie)
)

Write-Host "📋 Talleres de AUTOMOTORA (Company 3):" -ForegroundColor Yellow
Write-Host "  - 311V: LAS VEGAS VWC" -ForegroundColor Gray
Write-Host "  - 312V: BOUTIQUE VWC" -ForegroundColor Gray
Write-Host "  - 313V: CARROCERIA VWC" -ForegroundColor Gray
Write-Host "  - 301:  LAS VEGAS VW" -ForegroundColor Gray
Write-Host "  - 302:  SAN DIEGO VW" -ForegroundColor Gray
Write-Host "  - 303:  LAS VEGAS 2 VW" -ForegroundColor Gray
Write-Host "  - 304:  MEDELLIN PEUGEOT" -ForegroundColor Gray
Write-Host "  - 305:  MEDELLIN OPEL" -ForegroundColor Gray
Write-Host "  - 307:  LAS VEGAS SEAT" -ForegroundColor Gray
Write-Host "  - 308:  LAS VEGAS CUPRA" -ForegroundColor Gray
Write-Host "  - 311:  LAS VEGAS VW" -ForegroundColor Gray
Write-Host "  - 312:  BOUTIQUE VW" -ForegroundColor Gray
Write-Host "  - 313:  CARROCERIA VW" -ForegroundColor Gray
Write-Host "  - 301V: LAS VEGAS VWC" -ForegroundColor Gray
Write-Host "  - 302V: SAN DIEGO VWC" -ForegroundColor Gray
Write-Host "  - 303V: LAS VEGAS 2 VWC" -ForegroundColor Gray
Write-Host ""
Write-Host "📊 Total: $($workshopIds.Count) talleres" -ForegroundColor White
Write-Host ""

$dealerData = @{
    name = "AUTOMOTORA (Company 3)"
    email = "automotora@dealer.com"
    workshopIds = $workshopIds
    metadata = @{
        companyId = 3
        company = "AUTOMOTORA, S.A."
        description = "Dealer con acceso solo a talleres de AUTOMOTORA"
    }
    rateLimit = @{
        requestsPerMinute = 100
        requestsPerDay = 50000
    }
} | ConvertTo-Json -Depth 5

Write-Host "🚀 Creando dealer en el API Gateway..." -ForegroundColor Yellow
Write-Host ""

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3001/api/admin/dealers" `
        -Method Post `
        -ContentType "application/json" `
        -Body $dealerData

    if ($response.success) {
        Write-Host "═══════════════════════════════════════════" -ForegroundColor Green
        Write-Host "✅ DEALER CREADO EXITOSAMENTE!" -ForegroundColor Green
        Write-Host "═══════════════════════════════════════════" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 INFORMACIÓN DEL DEALER:" -ForegroundColor Cyan
        Write-Host "  ID:     $($response.dealer.id)" -ForegroundColor White
        Write-Host "  Nombre: $($response.dealer.name)" -ForegroundColor White
        Write-Host "  Email:  $($response.dealer.email)" -ForegroundColor White
        Write-Host "  Estado: $($response.dealer.isActive)" -ForegroundColor White
        Write-Host ""
        Write-Host "🔑 API KEY (⚠️ GUÁRDALA - NO SE MOSTRARÁ NUEVAMENTE):" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "  $($response.dealer.apiKey)" -ForegroundColor Green
        Write-Host ""
        Write-Host "📊 ESTADÍSTICAS:" -ForegroundColor Cyan
        Write-Host "  Talleres asignados: $($response.dealer.workshopIds.Count)" -ForegroundColor White
        Write-Host "  Rate limit: $($response.dealer.rateLimit.requestsPerMinute) req/min" -ForegroundColor White
        Write-Host ""
        Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "🧪 PROBAR EL ACCESO:" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "1. Ver información del dealer:" -ForegroundColor White
        Write-Host "   curl -H 'x-api-key: $($response.dealer.apiKey)' http://localhost:3001/api/v1/me" -ForegroundColor Gray
        Write-Host ""
        Write-Host "2. Listar talleres (solo verás los de Company 3):" -ForegroundColor White
        Write-Host "   curl -H 'x-api-key: $($response.dealer.apiKey)' http://localhost:3001/api/v1/workshops" -ForegroundColor Gray
        Write-Host ""
        Write-Host "3. Con PowerShell:" -ForegroundColor White
        Write-Host @"
   `$apiKey = "$($response.dealer.apiKey)"
   `$headers = @{ "x-api-key" = `$apiKey }
   Invoke-RestMethod -Uri "http://localhost:3001/api/v1/workshops" -Headers `$headers
"@ -ForegroundColor Gray
        Write-Host ""
        Write-Host "═══════════════════════════════════════════" -ForegroundColor Green
        Write-Host ""

        # Guardar API Key en un archivo (opcional)
        $apiKeyFile = "automotora_api_key.txt"
        $response.dealer.apiKey | Out-File -FilePath $apiKeyFile -Encoding UTF8
        Write-Host "💾 API Key guardada en: $apiKeyFile" -ForegroundColor Yellow
        Write-Host ""

    } else {
        Write-Host "❌ Error al crear dealer" -ForegroundColor Red
        Write-Host $response | ConvertTo-Json -Depth 5
    }
} catch {
    Write-Host "❌ ERROR AL CONECTAR CON EL SERVIDOR:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Asegúrate de que:" -ForegroundColor Yellow
    Write-Host "   1. El servidor backend está corriendo (npm run dev)" -ForegroundColor Gray
    Write-Host "   2. Estás en la URL correcta: http://localhost:3001" -ForegroundColor Gray
    exit 1
}

Write-Host ""
Write-Host "✅ Proceso completado" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Documentación adicional:" -ForegroundColor Cyan
Write-Host "   - Ver: FILTRAR_POR_COMPANY.md" -ForegroundColor Gray
Write-Host "   - Ver: API_GATEWAY_DOCS.md" -ForegroundColor Gray
