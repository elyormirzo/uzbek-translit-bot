@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

rem ============ SOZLAMALAR ============
rem Video va qayerdan boshlanishi (soniya)
set "VIDEO=3.mp4"
set "BOSH=15"
rem Qo'shiq va "We are the champions" boshlanadigan joy (soniya)
set "MUSIQA=musiqa.mp3"
set "NAQAROT=34"
rem Videoning asl ovozi: 0 = faqat qo'shiq, 0.3 = past eshitiladi
set "ASL_OVOZ=0"
set "MUSIQA_BALAND=1"
set "NATIJA=3_musiqali.mp4"
rem ====================================

if not exist "%VIDEO%" (
  echo XATO: %VIDEO% topilmadi.
  pause & exit /b 1
)
if exist "%MUSIQA%" goto :bor
set "MUSIQA="
for %%m in (*.mp3 *.m4a *.wav *.aac *.ogg *.wma) do if not defined MUSIQA set "MUSIQA=%%m"
if not defined MUSIQA (
  echo XATO: qo'shiq fayli topilmadi.
  pause & exit /b 1
)
:bor
echo Video:  %VIDEO%  (%BOSH%-soniyadan)
echo Qo'shiq: %MUSIQA%  (%NAQAROT%-soniyadan)

rem video uzunligi -> oxirida qo'shiqni sekin pasaytirish uchun
set "D=0"
for /f "tokens=1 delims=." %%d in ('ffprobe -v error -show_entries format^=duration -of csv^=p^=0 "%VIDEO%"') do set "D=%%d"
set /a FADE=D-BOSH-3
if %FADE% LSS 1 set FADE=1

set "MF=atrim=start=%NAQAROT%,asetpts=PTS-STARTPTS,volume=%MUSIQA_BALAND%,afade=t=out:st=%FADE%:d=3"

echo Ishlanmoqda, kuting...
if "%ASL_OVOZ%"=="0" (
  ffmpeg -hide_banner -loglevel error -y -ss %BOSH% -i "%VIDEO%" -stream_loop -1 -i "%MUSIQA%" -filter_complex "[1:a]%MF%[a]" -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "%NATIJA%"
) else (
  ffmpeg -hide_banner -loglevel error -y -ss %BOSH% -i "%VIDEO%" -stream_loop -1 -i "%MUSIQA%" -filter_complex "[0:a]volume=%ASL_OVOZ%[v];[1:a]%MF%[m];[v][m]amix=inputs=2:duration=first:normalize=0[a]" -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "%NATIJA%"
)
if errorlevel 1 (
  echo.
  echo XATO yuz berdi. Shu oynani rasmga olib yuboring.
  pause & exit /b 1
)
echo.
echo TAYYOR: %NATIJA%
pause
