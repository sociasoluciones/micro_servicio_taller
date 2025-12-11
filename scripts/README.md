# Scripts de Utilidad

Scripts para facilitar el uso del API Gateway de QUITER.

## 📄 Archivos

### 🏢 Scripts para Crear Dealers Específicos

#### `create-automotora-dealer.ps1` (Windows) ⭐ RECOMENDADO

Script PowerShell que crea un dealer con **solo los talleres de Company ID = 3 (AUTOMOTORA)**.

**Uso:**
```powershell
.\create-automotora-dealer.ps1
```

**Qué hace:**
- Crea dealer con 16 talleres de AUTOMOTORA
- Incluye todos los talleres: VW, VWC, Peugeot, Opel, Seat, Cupra
- Genera y guarda la API Key automáticamente

#### `create-automotora-dealer.sh` (Linux/Mac) ⭐ RECOMENDADO

Script Bash equivalente para Linux/Mac.

**Uso:**
```bash
chmod +x create-automotora-dealer.sh
./create-automotora-dealer.sh
```

---

### ⭐ Scripts Recomendados (Consultan QUITER Directamente)

#### `get-real-workshops.ps1` (Windows)

Script PowerShell que consulta **directamente la API original de QUITER** para obtener los talleres reales.

**Uso:**
```powershell
.\get-real-workshops.ps1
```

#### `get-real-workshops.sh` (Linux/Mac)

Script Bash que consulta **directamente la API original de QUITER** para obtener los talleres reales.

**Uso:**
```bash
chmod +x get-real-workshops.sh
./get-real-workshops.sh
```

**Requisito:** Necesitas tener `jq` instalado.

---

### Scripts Alternativos (Consultan tu API Gateway)

#### `get-workshops.sh` (Linux/Mac)

Script Bash que consulta tu API Gateway local (requiere que el servidor esté corriendo).

**Uso:**
```bash
chmod +x get-workshops.sh
./get-workshops.sh
```

#### `get-workshops.ps1` (Windows)

Script PowerShell que consulta tu API Gateway local (requiere que el servidor esté corriendo).

**Uso:**
```powershell
.\get-workshops.ps1
```

## 🎯 Qué Hacen los Scripts

1. **Se autentican con QUITER** (OAuth automático)
2. **Obtienen la lista de talleres** disponibles
3. **Muestran los IDs y nombres** de forma clara
4. **Generan el comando** para crear dealers con esos IDs

## 📋 Ejemplo de Salida

```
🔧 QUITER API Gateway - Obtener Talleres
========================================

1️⃣ Obteniendo token OAuth de QUITER...
✅ Login exitoso

2️⃣ Obteniendo lista de talleres...
✅ Talleres obtenidos exitosamente

📋 TALLERES DISPONIBLES:
========================

ID: 123
Nombre: Taller Central
Dirección: Calle Principal 123
Teléfono: 555-0001
---

ID: 456
Nombre: Taller Norte
Dirección: Av. Norte 456
Teléfono: 555-0002
---

💡 RESUMEN DE IDS:
  - 123: Taller Central
  - 456: Taller Norte

📝 Para crear un dealer con estos talleres, usa:

curl -X POST http://localhost:3001/api/admin/dealers \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Nombre del Concesionario",
    "email": "contacto@concesionario.com",
    "workshopIds": ["123", "456"]
  }'

✅ Proceso completado
```

## 🔧 Requisitos

### Linux/Mac (Bash)
- `curl` instalado
- `jq` instalado (para formatear JSON)

**Instalar jq:**
```bash
# Ubuntu/Debian
sudo apt-get install jq

# Mac
brew install jq
```

### Windows (PowerShell)
- PowerShell 5.1 o superior (viene con Windows 10+)
- No requiere instalaciones adicionales

## ⚡ Inicio Rápido

### 1. Iniciar el servidor

```bash
cd backend
npm run dev
```

### 2. Ejecutar el script

**Linux/Mac:**
```bash
cd scripts
chmod +x get-workshops.sh
./get-workshops.sh
```

**Windows:**
```powershell
cd scripts
.\get-workshops.ps1
```

### 3. Copiar los IDs

El script te mostrará los IDs de talleres disponibles.

### 4. Crear dealer

Usa el comando que genera el script, reemplazando los valores:

```bash
curl -X POST http://localhost:3001/api/admin/dealers \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Mi Concesionario",
    "email": "mi@email.com",
    "workshopIds": ["123", "456"]
  }'
```

## 🐛 Troubleshooting

### Error: "Connection refused"

**Problema:** El servidor no está corriendo.

**Solución:**
```bash
cd backend
npm run dev
```

### Error: "jq: command not found" (Linux/Mac)

**Problema:** No tienes `jq` instalado.

**Solución:**
```bash
# Ubuntu/Debian
sudo apt-get install jq

# Mac
brew install jq
```

### Error: "No se puede ejecutar scripts" (Windows)

**Problema:** PowerShell tiene restricción de ejecución.

**Solución:**
```powershell
# Ejecutar PowerShell como Administrador
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Luego ejecutar el script
.\get-workshops.ps1
```

### Sin talleres en la respuesta

**Problema:** QUITER no devuelve talleres o el token expiró.

**Solución:**
1. Verifica que tienes talleres en QUITER
2. Re-ejecuta el script (volverá a autenticarse)
3. Revisa las credenciales en `.env`

## 📚 Alternativas

Si no quieres usar scripts, puedes:

1. **Usar Postman**: Importa `QUITER_API_Gateway.postman_collection.json`
2. **Usar cURL directo**: Ver `POSTMAN_GUIDE.md`
3. **Usar Swagger UI**: `http://localhost:3001/api-docs`

## 🎉 Resultado

Después de ejecutar el script, tendrás:
- ✅ Lista de todos los talleres con sus IDs
- ✅ Comando listo para crear dealers
- ✅ Formato correcto para los `workshopIds`

---

**Creado para facilitar la gestión de dealers en QUITER API Gateway**
