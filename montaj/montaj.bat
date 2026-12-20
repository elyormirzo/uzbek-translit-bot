@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

rem ================== SOZLAMALAR (shu yerni o'zgartiring) ==================
rem Asosiy video (to'liq qo'yiladi)
set "VIDEO1=1.mp4"

rem 2-videodan butun video emas, qisqa bo'laklar olinadi:
rem video bo'ylab teng tarqalgan V2_SONI ta bo'lak, har biri V2_UZUNLIK soniya
set "VIDEO2=2.mp4"
set "V2_SONI=5"
set "V2_UZUNLIK=3"

rem 3-videodan kesiladigan qism (kubok topshirish).
rem V3_OXIR bo'sh qolsa, video oxirigacha olinadi
set "VIDEO3=3.mp4"
set "V3_BOSH=00:00:15"
set "V3_OXIR="

rem Musiqa ("We Are the Champions"). Fayl bo'lmasa, musiqasiz chiqadi.
rem MUSIQA_DAN=2 : musiqa 2-video bo'laklaridan boshlanadi
rem MUSIQA_DAN=3 : musiqa faqat 3-video (kubok) qismidan boshlanadi
set "MUSIQA_DAN=2"
set "MUSIQA=musiqa.mp3"
rem Qo'shiqning qaysi joyidan boshlansin (masalan, naqarotdan: 00:00:45)
set "MUSIQA_BOSH=00:00:00"
rem Musiqa balandligi (1 = asl), musiqa ostidagi videolarning asl ovozi (0 = o'chiriladi)
set "MUSIQA_BALAND=0.8"
set "ASL_OVOZ=0.3"

rem Oxiridagi har bir rasm necha soniya turadi
set "RASM_SONIYA=4"

rem Yozuv shrifti va o'lchami
set "SHRIFT=C\:/Windows/Fonts/arialbd.ttf"
set "SHRIFT_OLCHAM=64"

rem Tayyor video nomi
set "NATIJA=Qorakol_tayyor.mp4"
rem ==========================================================================

where ffmpeg >nul 2>&1 || if not exist ffmpeg.exe (
  echo XATO: ffmpeg.exe topilmadi. Uni shu papkaga nusxalang.
  pause & exit /b 1
)

set "VF=scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p"
set "ENC=-c:v libx264 -preset veryfast -crf 20 -c:a aac -ar 48000 -ac 2"

if exist tmp rmdir /s /q tmp
mkdir tmp

echo [1/5] Asosiy video tayyorlanmoqda...
ffmpeg -hide_banner -loglevel error -y -i "%VIDEO1%" -vf "%VF%" %ENC% tmp\seg01.mp4 || goto :xato
type nul >tmp\list.txt
type nul >tmp\list2.txt
echo file 'seg01.mp4'>>tmp\list.txt

echo [2/5] 2-videodan bo'laklar olinmoqda...
set "L2=list.txt"
if "%MUSIQA_DAN%"=="2" set "L2=list2.txt"
for /f "tokens=1 delims=." %%d in ('ffprobe -v error -show_entries format^=duration -of csv^=p^=0 "%VIDEO2%"') do set D2=%%d
set /a QADAM=D2/(V2_SONI+1)
for /L %%i in (1,1,%V2_SONI%) do call :bolak %%i || goto :xato

echo [3/5] 3-videodan qism kesilmoqda...
set "TO3="
if not "%V3_OXIR%"=="" set "TO3=-to %V3_OXIR%"
ffmpeg -hide_banner -loglevel error -y -i "%VIDEO3%" -ss %V3_BOSH% %TO3% -vf "%VF%" %ENC% tmp\seg03.mp4 || goto :xato
echo file 'seg03.mp4'>>tmp\list2.txt

echo [4/5] Rasmlar va yozuvlar qo'shilmoqda...
set N=0
for %%f in (rasm*.jpg rasm*.jpeg rasm*.png) do call :rasm "%%f" || goto :xato

echo [5/5] Musiqa qo'yilmoqda va birlashtirilmoqda...
rem musiqali qism (2-video bo'laklari, 3-video, rasmlar)
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i tmp\list2.txt -c copy tmp\part2.mp4 || goto :xato

if not exist "%MUSIQA%" (
  copy /y tmp\part2.mp4 tmp\part2m.mp4 >nul
  goto :birlashtir
)

for /f "tokens=1 delims=." %%d in ('ffprobe -v error -show_entries format^=duration -of csv^=p^=0 tmp\part2.mp4') do set DUR=%%d
set /a FADE=DUR-3
if %FADE% LSS 0 set FADE=0

ffmpeg -hide_banner -loglevel error -y -i tmp\part2.mp4 -ss %MUSIQA_BOSH% -stream_loop -1 -i "%MUSIQA%" -filter_complex "[0:a]volume=%ASL_OVOZ%[a0];[1:a]volume=%MUSIQA_BALAND%,afade=t=in:d=1,afade=t=out:st=%FADE%:d=3[a1];[a0][a1]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -ar 48000 -ac 2 -shortest tmp\part2m.mp4 || goto :xato

:birlashtir
echo file 'part2m.mp4'>>tmp\list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i tmp\list.txt -c copy "%NATIJA%" || goto :xato

:tayyor
)

for /f "tokens=1 delims=." %%d in ('ffprobe -v error -show_entries format^=duration -of csv^=p^=0 tmp\joined.mp4') do set DUR=%%d
set /a FADE=DUR-3
if %FADE% LSS 0 set FADE=0

ffmpeg -hide_banner -loglevel error -y -i tmp\joined.mp4 -stream_loop -1 -i "%MUSIQA%" -filter_complex "[0:a]volume=%ASL_OVOZ%[a0];[1:a]volume=%MUSIQA_BALAND%,afade=t=in:d=1,afade=t=out:st=%FADE%:d=3[a1];[a0][a1]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "%NATIJA%" || goto :xato

:tayyor
rmdir /s /q tmp
echo.
echo TAYYOR: %NATIJA%
pause
exit /b 0

:xato
echo.
echo XATO yuz berdi. Fayl nomlari va vaqtlarni tekshiring.
pause
exit /b 1

rem ---- bitta rasmni videoga aylantirish (yozuvi bilan) ----
:rasm
set /a N+=1
set "IMG=%~1"
set "TXT=%~n1.txt"
set /a FST=RASM_SONIYA-1
set "DT="
if not exist "%TXT%" goto :yozuvsiz
set "DT=,drawtext=fontfile='%SHRIFT%':textfile='%TXT%':fontcolor=white:fontsize=%SHRIFT_OLCHAM%:line_spacing=12:box=1:boxcolor=black@0.55:boxborderw=24:x=(w-text_w)/2:y=h-text_h-90"
:yozuvsiz
ffmpeg -hide_banner -loglevel error -y -loop 1 -t %RASM_SONIYA% -i "%IMG%" -f lavfi -t %RASM_SONIYA% -i anullsrc=r=48000:cl=stereo -vf "%VF%%DT%,fade=t=in:d=0.5,fade=t=out:st=%FST%:d=1" %ENC% -shortest tmp\img%N%.mp4 || exit /b 1
echo file 'img%N%.mp4'>>tmp\list2.txt
exit /b 0

rem ---- 2-videodan bitta bo'lak ----
:bolak
set /a S=QADAM*%1
ffmpeg -hide_banner -loglevel error -y -ss %S% -t %V2_UZUNLIK% -i "%VIDEO2%" -vf "%VF%" %ENC% tmp\v2_%1.mp4 || exit /b 1
echo file 'v2_%1.mp4'>>tmp\%L2%
exit /b 0
