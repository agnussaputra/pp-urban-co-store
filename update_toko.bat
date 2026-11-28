@echo off
title Update Otomatis Toko P&P Urban Co.
cd /d "%~dp0"

echo ==================================================
echo   UPDATE OTOMATIS TOKO P&P URBAN CO. -> VERCEL
echo ==================================================
echo.

set "ZIP_FILE=%~1"

if "%ZIP_FILE%"=="" (
    echo Pilih file ZIP update terbaru yang baru kamu download...
    for /f "usebackq delims=" %%I in (`powershell -NoProfile -STA -Command "Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.OpenFileDialog; $f.Title = 'Pilih File ZIP Update P&P Urban Co.'; $f.Filter = 'File ZIP (*.zip)|*.zip'; if ($f.ShowDialog() -eq 'OK') { Write-Output $f.FileName }"`) do set "ZIP_FILE=%%I"
)

if "%ZIP_FILE%"=="" (
    echo Dibatalkan. Tidak ada file ZIP yang dipilih.
    pause
    exit /b 0
)

echo.
echo [1/3] Mengekstrak dan menimpa file dari:
echo       "%ZIP_FILE%"
powershell -NoProfile -Command "Expand-Archive -LiteralPath '%ZIP_FILE%' -DestinationPath '%cd%' -Force"
if errorlevel 1 (
    echo.
    echo GAGAL mengekstrak file ZIP! Pastikan file tidak rusak.
    pause
    exit /b 1
)

echo.
echo [2/3] Menyimpan perubahan ke Git...
git add .
git commit -m "Update otomatis toko P&P Urban Co."

echo.
echo [3/3] Mengirim ke GitHub (otomatis deploy ke Vercel)...
git push
if errorlevel 1 (
    echo.
    echo GAGAL push ke GitHub! Cek koneksi internet atau pesan di atas.
    pause
    exit /b 1
)

echo.
echo ==================================================
echo   SELESAI! Tunggu +-1 menit sampai Vercel hijau.
echo   Link: https://pp-urban-co-store.vercel.app
echo ==================================================
pause
