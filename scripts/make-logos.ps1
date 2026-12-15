# Builds small recoloured PNG logos from scripts/brand-source/logo-green.svg (embedded PNG + colour filter).
Add-Type -AssemblyName System.Drawing
$brand = Join-Path $PSScriptRoot '..\public\brand'
$svg = Get-Content (Join-Path $PSScriptRoot "brand-source\logo-green.svg") -Raw
$b64 = [regex]::Match($svg, 'base64,([^"]+)"').Groups[1].Value
$src = New-Object System.Drawing.Bitmap (New-Object System.IO.MemoryStream (,[Convert]::FromBase64String($b64)))

function Save-Tinted($rect, $hex, $outW, $name) {
  $c = [System.Drawing.ColorTranslator]::FromHtml($hex)
  $outH = [int]($outW * $rect.Height / $rect.Width)
  $dst = New-Object System.Drawing.Bitmap $outW, $outH, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($dst)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $outW, $outH), $rect, 'Pixel')
  $g.Dispose()
  # keep alpha, replace colour
  $data = $dst.LockBits((New-Object System.Drawing.Rectangle 0, 0, $outW, $outH), 'ReadWrite', 'Format32bppArgb')
  $bytes = New-Object byte[] ($data.Stride * $outH)
  [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
  for ($i = 0; $i -lt $bytes.Length; $i += 4) { $bytes[$i] = $c.B; $bytes[$i+1] = $c.G; $bytes[$i+2] = $c.R }
  [System.Runtime.InteropServices.Marshal]::Copy($bytes, 0, $data.Scan0, $bytes.Length)
  $dst.UnlockBits($data)
  $dst.Save((Join-Path $brand $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $dst.Dispose()
}

$W = $src.Width; $H = $src.Height
# find bounding box of the mark (top part) and full logo from alpha
$minX=$W;$minY=$H;$maxX=0;$maxY=0
for ($y = 0; $y -lt $H; $y += 2) { for ($x = 0; $x -lt $W; $x += 2) { if ($src.GetPixel($x,$y).A -gt 40) { if($x -lt $minX){$minX=$x}; if($x -gt $maxX){$maxX=$x}; if($y -lt $minY){$minY=$y}; if($y -gt $maxY){$maxY=$y} } } }
# the wordmark starts at the first empty row gap below the mark
$gapY = $minY
for ($y = $minY + 50; $y -lt $maxY; $y += 2) {
  $empty = $true
  for ($x = $minX; $x -le $maxX; $x += 3) { if ($src.GetPixel($x,$y).A -gt 40) { $empty = $false; break } }
  if ($empty) { $gapY = $y; break }
}
$pad = 6
$mark = New-Object System.Drawing.Rectangle ($minX-$pad), ($minY-$pad), ($maxX-$minX+2*$pad), ($gapY-$minY+2*$pad)
$full = New-Object System.Drawing.Rectangle ($minX-$pad), ($minY-$pad), ($maxX-$minX+2*$pad), ($maxY-$minY+2*$pad)
Save-Tinted $mark '#f5f3ec' 240 'mark-white.png'
Save-Tinted $mark '#1c7150' 240 'mark-green.png'
Save-Tinted $mark '#c9f45b' 240 'mark-volt.png'
Save-Tinted $full '#1c7150' 512 'logo-green.png'
Save-Tinted $full '#f5f3ec' 512 'logo-white.png'
Write-Output "mark $mark full $full"
