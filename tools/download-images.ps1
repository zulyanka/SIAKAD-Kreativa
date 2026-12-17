# Mengunduh semua foto asli (dari Stitch/Google) ke assets/img/photos lalu mengganti link-nya jadi lokal.
# Jalankan SEKALI dari terminal Antigravity (folder siakad-kreativa), butuh internet:
#   powershell -ExecutionPolicy Bypass -File tools\download-images.ps1
$root  = Split-Path $PSScriptRoot -Parent
$out   = Join-Path $root 'assets\img\photos'
New-Item -ItemType Directory -Force $out | Out-Null
$utf8  = New-Object System.Text.UTF8Encoding $false
$files = Get-ChildItem $root -Recurse -File -Include *.html,*.js | Where-Object { $_.FullName -notmatch 'node_modules|\\tools\\' }
$map = @{}; $n = 0
foreach ($f in $files) {
  $t = [System.IO.File]::ReadAllText($f.FullName)
  foreach ($m in [regex]::Matches($t, 'https://lh3\.googleusercontent\.com/[^"''\s)\\]+')) {
    $u = $m.Value
    if (-not $map.ContainsKey($u)) {
      $n++; $name = 'foto-{0:D2}.jpg' -f $n
      try { Invoke-WebRequest -Uri $u -OutFile (Join-Path $out $name) -UseBasicParsing; $map[$u] = $name; Write-Host "OK  $name" }
      catch { Write-Host "GAGAL (dilewati): $u" -ForegroundColor Yellow }
    }
  }
}
foreach ($f in $files) {
  $t = [System.IO.File]::ReadAllText($f.FullName); $old = $t
  $prefix = if ($f.DirectoryName -eq $root) { 'assets/img/photos/' } else { '../assets/img/photos/' }
  foreach ($u in $map.Keys) { $t = $t.Replace($u, $prefix + $map[$u]) }
  if ($t -ne $old) { [System.IO.File]::WriteAllText($f.FullName, $t, $utf8) }
}
Write-Host "Selesai: $($map.Count) foto tersimpan di assets\img\photos" -ForegroundColor Green
