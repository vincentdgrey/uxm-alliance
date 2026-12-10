<#
.SYNOPSIS
    Script para extraer contribuciones de imágenes, corregir nombres y acumular datos históricos.
.DESCRIPTION
    Lee imágenes de ./db/img/donation/, extrae datos vía Gemini, corrige nombres usando
    los 3 listados (roster, inactive, retired) del archivo de alianza y actualiza
    ./db/alliance/alliance-contribution.json con lógica de 3 casos.

    [System.Environment]::SetEnvironmentVariable('AISTUDIO_UXM_ALLIANCE', 'tu_clave_aqui', 'User')
#>

# --- 1. CONFIGURACIÓN Y SEGURIDAD ---
$ErrorActionPreference = "Stop"

$ApiKey = $env:AISTUDIO_UXM_ALLIANCE
if ([string]::IsNullOrWhiteSpace($ApiKey)) {
    Write-Host "❌ ERROR: La variable de entorno 'AISTUDIO_UXM_ALLIANCE' no está definida." -ForegroundColor Red
    Write-Host "Ejecuta: `$env:AISTUDIO_UXM_ALLIANCE = 'tu_clave_aqui'" -ForegroundColor Yellow
    exit 1
}

$Model = "gemini-3.8-flash" 
$Uri = "https://generativelanguage.googleapis.com/v1beta/models/$Model`:generateContent?key=$ApiKey"

# Definir Rutas Relativas
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$ProjectRoot = Split-Path -Parent $ScriptDir

$ImgFolder = Join-Path $ProjectRoot "db\img\donation"
$AllianceFile = Join-Path $ProjectRoot "db\alliance\alliance-50358851.json"
$OutputFile = Join-Path $ProjectRoot "db\alliance\alliance-contribution.json"

# --- 2. VALIDACIÓN DE ARCHIVOS ---
if (-not (Test-Path $ImgFolder)) { Write-Error "No se encontró: $ImgFolder"; exit 1 }
if (-not (Test-Path $AllianceFile)) { Write-Error "No se encontró: $AllianceFile"; exit 1 }

# --- 3. CONSTRUIR DICCIONARIO UNIFICADO (roster + inactive + retired) ---
$AllianceData = Get-Content -Path $AllianceFile -Raw | ConvertFrom-Json
$OfficialPlayers = @{}

# Función auxiliar para agregar nombres de forma segura
function Add-PlayerNames {
    param($List, $SourceName)
    if ($null -ne $List) {
        foreach ($Member in $List) {
            if (-not [string]::IsNullOrWhiteSpace($Member.name)) {
                $OfficialPlayers[$Member.name] = @{
                    name   = $Member.name
                    source = $SourceName
                }
            }
        }
    }
}

Add-PlayerNames -List $AllianceData.roster   -SourceName "roster"
Add-PlayerNames -List $AllianceData.inactive -SourceName "inactive"
Add-PlayerNames -List $AllianceData.retired  -SourceName "retired"

Write-Host "👥 Diccionario unificado de jugadores: $($OfficialPlayers.Count)" -ForegroundColor Cyan
Write-Host "   - roster: $(@($AllianceData.roster).Count)" -ForegroundColor Gray
Write-Host "   - inactive: $(@($AllianceData.inactive).Count)" -ForegroundColor Gray
Write-Host "   - retired: $(@($AllianceData.retired).Count)" -ForegroundColor Gray

# --- 4. OBTENER IMÁGENES ---
$Images = @(Get-ChildItem -Path "$ImgFolder\*" -File -Include *.png, *.jpg) | Sort-Object Name

if ($Images.Count -eq 0) {
    Write-Host "⚠️ No se encontraron imágenes .png o .jpg en $ImgFolder" -ForegroundColor Yellow
    Write-Host "   Verifica que los archivos estén directamente en esa carpeta (sin subcarpetas)." -ForegroundColor Yellow
    exit 0
}

Write-Host "`n📸 Imágenes a procesar: $($Images.Count)" -ForegroundColor Cyan
foreach ($img in $Images) { Write-Host "   - $($img.Name)" -ForegroundColor Gray }

# --- 5. PREPARAR PROMPT E IMÁGENES ---
$Parts = @()
$Parts += @{ text = "Eres un experto en extracción de datos. Tu tarea es leer las imágenes proporcionadas y extraer el nombre del jugador (Doctor) y su contribución (Contribution)." }
$Parts += @{ text = "IMPORTANTE: Usa esta lista de nombres oficiales (incluye activos, inactivos y retirados) para corregir errores tipográficos: $($OfficialPlayers.Keys -join ', ')" }
$Parts += @{ text = "Devuelve ÚNICAMENTE un array JSON válido con la estructura exacta: [{`"player`": `"NombreCorrecto`", `"contribution`": 12345}]. No agregues texto adicional ni markdown." }

foreach ($Img in $Images) {
    Write-Host "  -> Cargando: $($Img.Name)" -ForegroundColor Gray
    $Bytes = [System.IO.File]::ReadAllBytes($Img.FullName)
    $Base64 = [System.Convert]::ToBase64String($Bytes)
    $MimeType = if ($Img.Extension -eq ".png") { "image/png" } else { "image/jpeg" }
    
    $Parts += @{
        inline_data = @{
            mime_type = $MimeType
            data = $Base64
        }
    }
}

$Body = @{
    contents = @( @{ parts = $Parts } )
    generationConfig = @{
        response_mime_type = "application/json"
        temperature = 0.1
    }
} | ConvertTo-Json -Depth 10 -Compress

# --- 6. LLAMADA A LA API ---
try {
    Write-Host "`n🤖 Analizando imágenes con Gemini ($Model)..." -ForegroundColor Cyan
    $Response = Invoke-RestMethod -Uri $Uri -Method Post -ContentType "application/json" -Body $Body -ErrorAction Stop
    
    $GeneratedJson = $Response.candidates[0].content.parts[0].text
    $GeneratedJson = $GeneratedJson -replace '```json', '' -replace '```', ''
    $NewData = $GeneratedJson | ConvertFrom-Json

    # --- 7. LÓGICA DE ACUMULACIÓN (3 CASOS) ---
    $CurrentTimestamp = [int][double]::Parse((Get-Date -UFormat %s))
    
    if (Test-Path $OutputFile) {
        Write-Host "📂 Cargando historial existente..." -ForegroundColor Cyan
        $HistoricalData = Get-Content -Path $OutputFile -Raw | ConvertFrom-Json
    } else {
        Write-Host "📂 Creando nuevo historial..." -ForegroundColor Cyan
        $HistoricalData = @()
    }

    # Diccionario del historial
    $HistoryDict = @{}
    foreach ($OldItem in $HistoricalData) {
        $HistoryDict[$OldItem.player] = $OldItem
    }

    # Diccionario de nuevas contribuciones (validando contra el diccionario unificado)
    $NewDataDict = @{}
    foreach ($NewItem in $NewData) {
        $CleanName = $NewItem.player.Trim()
        if ($OfficialPlayers.ContainsKey($CleanName)) {
            $NewDataDict[$CleanName] = [int]$NewItem.contribution
        } else {
            Write-Host "⚠️ Nombre no reconocido, ignorando: $CleanName" -ForegroundColor Yellow
        }
    }

    $FinalData = @()

    # Iterar sobre TODOS los jugadores del diccionario unificado
    foreach ($PlayerName in $OfficialPlayers.Keys) {
        $Existing = $HistoryDict[$PlayerName]
        $HasNewContribution = $NewDataDict.ContainsKey($PlayerName)
        $NewContribution = if ($HasNewContribution) { $NewDataDict[$PlayerName] } else { 0 }

        if ($null -ne $Existing) {
            if ($HasNewContribution) {
                # CASO 1: Existe en historial Y en imágenes
                $Existing.contribution = $NewContribution
                $Existing.accumulate = [int]$Existing.accumulate + $NewContribution
                $Existing.update = $CurrentTimestamp
            } else {
                # CASO 3: Existe en historial pero NO en imágenes
                $Existing.contribution = 0
                $Existing.update = $CurrentTimestamp
            }
            $FinalData += $Existing
        } else {
            if ($HasNewContribution) {
                # CASO 2: Nuevo en historial pero SÍ en imágenes
                $NewEntry = [PSCustomObject]@{
                    player       = $PlayerName
                    contribution = $NewContribution
                    accumulate   = $NewContribution
                    update       = $CurrentTimestamp
                }
                $FinalData += $NewEntry
            }
            # Si no existe en historial ni en imágenes, no se agrega
        }
    }

    # Ordenar por accumulate descendente
    $FinalData = $FinalData | Sort-Object -Property accumulate -Descending

    # --- 8. GUARDAR RESULTADO ---
    $FinalData | ConvertTo-Json -Depth 10 | Out-File -FilePath $OutputFile -Encoding UTF8
    
    Write-Host "`n✅ Proceso completado." -ForegroundColor Green
    Write-Host "📁 Archivo actualizado: $OutputFile" -ForegroundColor Green
    Write-Host "📊 Registros en historial final: $($FinalData.Count)" -ForegroundColor Green
    
    # Resumen de casos
    $Case1 = ($FinalData | Where-Object { $_.contribution -gt 0 -and $_.accumulate -gt $_.contribution }).Count
    $Case2 = ($FinalData | Where-Object { $_.contribution -gt 0 -and $_.accumulate -eq $_.contribution }).Count
    $Case3 = ($FinalData | Where-Object { $_.contribution -eq 0 }).Count
    Write-Host "   - CASO 1 (actualizados): $Case1" -ForegroundColor Gray
    Write-Host "   - CASO 2 (nuevos): $Case2" -ForegroundColor Gray
    Write-Host "   - CASO 3 (sin contribución actual): $Case3" -ForegroundColor Gray
}
catch {
    Write-Host "`n❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) { Write-Host "Detalle: $($_.ErrorDetails.Message)" -ForegroundColor Yellow }
}
