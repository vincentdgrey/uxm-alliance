<#
.SYNOPSIS
    Script para importar datos de contribución desde imágenes usando OCR y guardarlos en JSON.
.DESCRIPTION
    Lee imágenes de ./db/img/donation/, extrae Clasificación, Doctor y Contribución usando Tesseract,
    y actualiza el archivo ./db/alliance/donation.json sin duplicar registros.
    Instalación Tesseract:
    winget search tesseract
    winget install UB-Mannheim.TesseractOCR
    tesseract --list-langs
#>

# ==========================================
# CONFIGURACIÓN DE RUTAS
# ==========================================
$ScriptRoot = $PSScriptRoot
if (-not $ScriptRoot) { $ScriptRoot = (Get-Location).Path }

# Rutas relativas basadas en la ubicación del script (./analitics/)
$BasePath = Split-Path -Parent $ScriptRoot 
$InputDir = Join-Path $BasePath "db\img\donation"
$OutputFile = Join-Path $BasePath "db\alliance\donation.json"

# Ruta del ejecutable de Tesseract (AJUSTA ESTA RUTA SI ES DIFERENTE)
$TesseractPath = "C:\Program Files\Tesseract-OCR\tesseract.exe"

# Crear directorios si no existen
if (-not (Test-Path $InputDir)) { New-Item -ItemType Directory -Path $InputDir -Force | Out-Null }
if (-not (Test-Path (Split-Path -Parent $OutputFile))) { New-Item -ItemType Directory -Path (Split-Path -Parent $OutputFile) -Force | Out-Null }

# ==========================================
# FUNCIÓN DE PROCESAMIENTO OCR
# ==========================================
function Process-OCRImage {
    param([string]$ImagePath)

    $tempTextFile = [System.IO.Path]::GetTempFileName()

    Write-Warning "- Check tempTextFile : $tempTextFile"
    
    # Ejecutar Tesseract en modo silencioso, en español (spa), salida a archivo de texto
    $arguments = "`"$ImagePath`" `"$tempTextFile`" -l spa+eng+rus --psm 6"
    $process = Start-Process -FilePath $TesseractPath -ArgumentList $arguments -NoNewWindow -Wait -PassThru
    
    if ($process.ExitCode -ne 0) {
        Write-Warning "Error procesando OCR en: $ImagePath"
        Remove-Item $tempTextFile -ErrorAction SilentlyContinue
        return @()
    }

    $rawText = Get-Content $tempTextFile -Raw
    Remove-Item $tempTextFile -ErrorAction SilentlyContinue

    $parsedData = @()
    $lines = $rawText -split "`n"

    # Expresión regular para capturar: Clasificación (número), Doctor (texto/nombres), Contribución (número final)
    # Se adapta a los diferentes formatos y niveles (R1, R2, etc.) que aparecen en las imágenes
    $regex = '^\s*(\d+)\s+[^\s]+\s+(.+?)\s+([\d,]+)\s*$'

    foreach ($line in $lines) {
        $cleanLine = $line.Trim()

        if ($cleanLine -match $regex) {
            $rank = [int]$matches[1]
            $doctor = $matches[2].Trim()
            $contribution = [int]($matches[3] -replace ',', '')

            # Filtrar encabezados falsos o filas de la interfaz
            if ($doctor -notmatch 'Doctor|Clasificación|Contribución|Donar|Semanal|Diario') {
                $parsedData += [PSCustomObject]@{
                    Clasificacion = $rank
                    Doctor        = $doctor
                    Contribucion  = $contribution
                }
            }
        }
    }

    return $parsedData
}

# ==========================================
# PROCESO PRINCIPAL
# ==========================================
Write-Host "Iniciando importación de datos desde imágenes..." -ForegroundColor Cyan

# Verificar que Tesseract esté instalado
if (-not (Test-Path $TesseractPath)) {
    Write-Error "No se encontró Tesseract OCR en: $TesseractPath. Por favor, instálalo o ajusta la ruta en el script."
    exit 1
}

# Leer datos existentes
$existingData = @()
if (Test-Path $OutputFile) {
    try {
        $jsonContent = Get-Content $OutputFile -Raw | ConvertFrom-Json
        if ($jsonContent) { $existingData = @($jsonContent) }
    } catch {
        Write-Warning "El archivo JSON existente está vacío o corrupto. Se creará uno nuevo."
    }
}

# Obtener imágenes (jpg, png)
$images = Get-ChildItem -Path $InputDir -Include *.png, *.jpg, *.jpeg -File

Write-Host "- Check InputDir : $InputDir" -ForegroundColor DarkGray
# D:\arquitech\uxm-alliance\db\img\donation\Screenshot 2026-12-08 212532.png

Write-Host "- Check Files : $($images.Count)" -ForegroundColor DarkGray

foreach ($img in $images) {
    Write-Host "Procesando imagen: $($img.Name)..."
    $newData = Process-OCRImage -ImagePath $img.FullName

    foreach ($record in $newData) {
        # Lógica de actualización: Si el doctor ya existe, se actualiza su contribución y clasificación.
        # Si no existe, se agrega.
        $existingRecord = $existingData | Where-Object { $_.Doctor -eq $record.Doctor }
        
        if ($existingRecord) {
            $existingRecord.Clasificacion = $record.Clasificacion
            $existingRecord.Contribucion = $record.Contribucion
        } else {
            $existingData += $record
        }
    }
}

# Ordenar los datos por clasificación antes de guardar (opcional)
$existingData = $existingData | Sort-Object -Property Clasificacion

# Guardar en JSON
$existingData | ConvertTo-Json -Depth 5 | Set-Content -Path $OutputFile -Encoding UTF8

Write-Host "¡Importación completada! Datos guardados en: $OutputFile" -ForegroundColor Green
