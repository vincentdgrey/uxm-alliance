<#
.SYNOPSIS
    Script para extraer puntos de Alliance Duel desde imágenes, corregir nombres
    y mantener un historial acumulado.
.DESCRIPTION
    Lee imágenes de ./db/img/duel/, extrae datos vía Gemini, corrige nombres usando
    los 3 listados (roster, inactive, retired) del archivo de alianza y actualiza
    ./db/alliance/alliance-points-ad.json con lógica de 3 casos.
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

$ImgFolder    = Join-Path $ProjectRoot "db\img\duel"
$AllianceFile = Join-Path $ProjectRoot "db\alliance\alliance-50358851.json"
$OutputFile   = Join-Path $ProjectRoot "db\alliance\alliance-points-ad.json"

# --- 2. VALIDACIÓN DE ARCHIVOS ---
if (-not (Test-Path $ImgFolder)) { Write-Error "No se encontró: $ImgFolder"; exit 1 }
if (-not (Test-Path $AllianceFile)) { Write-Error "No se encontró: $AllianceFile"; exit 1 }

# --- 3. CONSTRUIR DICCIONARIO UNIFICADO (roster + inactive + retired) ---
$AllianceData = Get-Content -Path $AllianceFile -Raw | ConvertFrom-Json
$OfficialPlayers = @{}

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
Write-Host "   - roster:   $(@($AllianceData.roster).Count)"   -ForegroundColor Gray
Write-Host "   - inactive: $(@($AllianceData.inactive).Count)" -ForegroundColor Gray
Write-Host "   - retired:  $(@($AllianceData.retired).Count)"  -ForegroundColor Gray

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
$Parts += @{ text = "Eres un experto en extracción de datos. Tu tarea es leer las imágenes proporcionadas y extraer el nombre del jugador (Doctor) y sus puntos (Points) del evento Alliance Duel." }
$Parts += @{ text = "IMPORTANTE: Usa esta lista de nombres oficiales (incluye activos, inactivos y retirados) para corregir errores tipográficos: $($OfficialPlayers.Keys -join ', ')" }
$Parts += @{ text = "Devuelve ÚNICAMENTE un array JSON válido con la estructura exacta: [{`"player`": `"NombreCorrecto`", `"points`": 12345}]. No agregues texto adicional ni markdown." }

foreach ($Img in $Images) {
    Write-Host "  -> Cargando: $($Img.Name)" -ForegroundColor Gray
    $Bytes  = [System.IO.File]::ReadAllBytes($Img.FullName)
    $Base64 = [System.Convert]::ToBase64String($Bytes)
    $MimeType = if ($Img.Extension -eq ".png") { "image/png" } else { "image/jpeg" }
    
    $Parts += @{
        inline_data = @{
            mime_type = $MimeType
            data      = $Base64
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
    
    # Cargar historial existente (estructura con code/event/imported/clasification)
    $HistoricalList = @()
    if (Test-Path $OutputFile) {
        Write-Host "📂 Cargando historial existente..." -ForegroundColor Cyan
        $OldContent = Get-Content -Path $OutputFile -Raw | ConvertFrom-Json
        if ($null -ne $OldContent.clasification) {
            $HistoricalList = $OldContent.clasification
        }
    } else {
        Write-Host "📂 Creando nuevo historial..." -ForegroundColor Cyan
    }

    $HistoryDict = @{}
    foreach ($OldItem in $HistoricalList) {
        $HistoryDict[$OldItem.player] = $OldItem
    }

    # Diccionario de nuevos puntos (validando contra el diccionario unificado)
    $NewDataDict = @{}
    foreach ($NewItem in $NewData) {
        $CleanName = $NewItem.player.Trim()
        if ($OfficialPlayers.ContainsKey($CleanName)) {
            $NewDataDict[$CleanName] = [int64]$NewItem.points
        } else {
            Write-Host "⚠️ Nombre no reconocido, ignorando: $CleanName" -ForegroundColor Yellow
        }
    }

    $FinalList = @()

    # Iterar sobre TODOS los jugadores del diccionario unificado
    foreach ($PlayerName in $OfficialPlayers.Keys) {
        $Existing = $HistoryDict[$PlayerName]
        $HasNewPoints = $NewDataDict.ContainsKey($PlayerName)
        $NewPoints = if ($HasNewPoints) { $NewDataDict[$PlayerName] } else { 0 }

        if ($null -ne $Existing) {
            if ($HasNewPoints) {
                # CASO 1: Existe en historial Y en imágenes -> actualizar y acumular
                $Existing.points     = $NewPoints
                $Existing.accumulate = [int64]$Existing.accumulate + $NewPoints
                $Existing.update     = $CurrentTimestamp
            } else {
                # CASO 3: Existe en historial pero NO en imágenes -> puntos actuales a 0, acumulado intacto
                $Existing.points = 0
                $Existing.update = $CurrentTimestamp
            }
            $FinalList += $Existing
        } else {
            if ($HasNewPoints) {
                # CASO 2: Nuevo en historial pero SÍ en imágenes
                $NewEntry = [PSCustomObject]@{
                    player     = $PlayerName
                    points     = $NewPoints
                    accumulate = $NewPoints
                    update     = $CurrentTimestamp
                }
                $FinalList += $NewEntry
            }
            # Si no existe en historial ni en imágenes, no se agrega
        }
    }

    # Ordenar por puntos actuales descendente
    $FinalList = $FinalList | Sort-Object -Property points -Descending

    # --- 8. CONSTRUIR Y GUARDAR JSON FINAL ---
    $FinalOutput = [PSCustomObject]@{
        code          = "AD"
        event         = "Alliance Duel"
        imported      = $CurrentTimestamp
        clasification = $FinalList
    }

    $FinalOutput | ConvertTo-Json -Depth 10 | Out-File -FilePath $OutputFile -Encoding UTF8
    
    Write-Host "`n✅ Proceso completado." -ForegroundColor Green
    Write-Host "📁 Archivo actualizado: $OutputFile" -ForegroundColor Green
    Write-Host "📊 Registros en clasificación: $($FinalList.Count)" -ForegroundColor Green
    
    # Resumen de casos
    $Case1 = ($FinalList | Where-Object { $_.points -gt 0 -and $_.accumulate -gt $_.points }).Count
    $Case2 = ($FinalList | Where-Object { $_.points -gt 0 -and $_.accumulate -eq $_.points }).Count
    $Case3 = ($FinalList | Where-Object { $_.points -eq 0 }).Count
    Write-Host "   - CASO 1 (actualizados): $Case1" -ForegroundColor Gray
    Write-Host "   - CASO 2 (nuevos): $Case2" -ForegroundColor Gray
    Write-Host "   - CASO 3 (sin puntos actuales): $Case3" -ForegroundColor Gray
}
catch {
    Write-Host "`n❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) { Write-Host "Detalle: $($_.ErrorDetails.Message)" -ForegroundColor Yellow }
}
