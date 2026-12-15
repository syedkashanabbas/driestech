# Draws public/og-image.png (1200x630) and public/apple-touch-icon.png (180x180) with System.Drawing.
Add-Type -AssemblyName System.Drawing
$pub = Join-Path $PSScriptRoot '..\public'

function New-Color($hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }

# --- OG image ---
$bmp = New-Object System.Drawing.Bitmap 1200, 630
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
$g.Clear((New-Color '#0e4b35'))
$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(70, 201, 244, 91)), 1.2
for ($x = -40; $x -lt 1240; $x += 16) {
  $pts = @()
  for ($k = 0; $k -le 12; $k++) {
    $d = ($x - 820) / 260.0; $amp = 12 + 34 * [Math]::Exp(-$d * $d)
    $pts += New-Object System.Drawing.PointF ([float]($x + ($k % 2) * $amp)), ([float]($k * 55 - 10))
  }
  $g.DrawLines($pen, [System.Drawing.PointF[]]$pts)
}
$g.FillRectangle((New-Object System.Drawing.SolidBrush (New-Color '#1c7150')), 0, 0, 70, 630)
$font = New-Object System.Drawing.Font 'Impact', 150
$orange = New-Object System.Drawing.SolidBrush (New-Color '#c9f45b')
$cream = New-Object System.Drawing.SolidBrush (New-Color '#f5f3ec')
$mk = [System.Drawing.Image]::FromFile((Join-Path $pub 'brand\mark-white.png'))
$g.DrawImage($mk, 950, 400, 170, 164)
$g.DrawString('DRIESTECH', $font, $cream, 100, 120)
$serif = New-Object System.Drawing.Font 'Georgia', 34
$cream = New-Object System.Drawing.SolidBrush (New-Color '#f5f3ec')
$g.DrawString('Custom software, CRM & apps - Karachi', $serif, $cream, 112, 340)
$small = New-Object System.Drawing.Font 'Impact', 24
$g.DrawString('DRIESTECH.NETLIFY.APP', $small, $orange, 114, 530)
$bmp.Save((Join-Path $pub 'og-image.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()

# --- Apple touch icon ---
$bmp = New-Object System.Drawing.Bitmap 180, 180
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
$g.Clear((New-Color '#1c7150'))
$f = New-Object System.Drawing.Font 'Impact', 52
$fmt = New-Object System.Drawing.StringFormat; $fmt.Alignment = 'Center'
$mk2 = [System.Drawing.Image]::FromFile((Join-Path $pub 'brand\mark-white.png'))
$g.DrawImage($mk2, 30, 32, 120, 116)
$bmp.Save((Join-Path $pub 'apple-touch-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output 'og + icon written'
