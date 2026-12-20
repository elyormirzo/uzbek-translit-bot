@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

rem ================== SOZLAMALAR (shu yerni o'zgartiring) ==================
rem Asosiy video (to'liq qo'yiladi)
set "VIDEO1=1.mp4"

rem 2-videodan kesiladigan qism (soat:daqiqa:soniya)
set "VIDEO2=2.mp4"
set "V2_BOSH=00:00:10"
set "V2_OXIR=00:00:25"

rem 3-videodan kesiladigan qism
set "VIDEO3=3.mp4"
set "V3_BOSH=00:00:05"
set "V3_OXIR=00:00:20"

rem Musiqa fayli (bo'lmasa, musiqasiz chiqadi)
set "MUSIQA=musiqa.mp3"
rem Musiqa balandligi (1 = asl), videoning asl ovozi (0 = o'chiriladi)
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
echo file 'seg01.mp4'>tmp\list.txt

echo [2/5] 2-videodan qism kesilmoqda...
ffmpeg -hide_banner -loglevel error -y -i "%VIDEO2%" -ss %V2_BOSH% -to %V2_OXIR% -vf "%VF%" %ENC% tmp\seg02.mp4 || goto :xato
echo file 'seg02.mp4'>>tmp\list.txt

echo [3/5] 3-videodan qism kesilmoqda...
ffmpeg -hide_banner -loglevel error -y -i "%VIDEO3%" -ss %V3_BOSH% -to %V3_OXIR% -vf "%VF%" %ENC% tmp\seg03.mp4 || goto :xato
echo file 'seg03.mp4'>>tmp\list.txt

echo [4/5] Rasmlar va yozuvlar qo'shilmoqda...
set N=0
for %%f in (rasm*.jpg rasm*.jpeg rasm*.png) do call :rasm "%%f" || goto :xato

echo [5/5] Birlashtirilmoqda va musiqa qo'yilmoqda...
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i tmp\list.txt -c copy tmp\joined.mp4 || goto :xato

if not exist "%MUSIQA%" (
  copy /y tmp\joined.mp4 "%NATIJA%" >nul
  goto :tayyor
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
echo file 'img%N%.mp4'>>tmp\list.txt
exit /b 0
