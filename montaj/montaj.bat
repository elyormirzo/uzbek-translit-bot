@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

rem ================== SOZLAMALAR (shu yerni o'zgartiring) ==================
rem 1-video: boshida to'liq qo'yiladi
set "VIDEO1=1.mp4"

rem 2-video: hozir qo'shilmaydi (V2_SONI=0). Qo'shish uchun V2_SONI=5 qiling
rem 2-video: butun video emas, qisqa bo'laklar olinadi
rem (video bo'ylab teng tarqalgan V2_SONI ta bo'lak, har biri V2_UZUNLIK soniya)
set "VIDEO2=2.mp4"
set "V2_SONI=0"
set "V2_UZUNLIK=3"

rem 3-video: kubok topshirish. V3_OXIR bo'sh bo'lsa, video oxirigacha
set "VIDEO3=3.mp4"
set "V3_BOSH=00:00:15"
set "V3_OXIR="

rem Qo'shiq butun video davomida chalinadi. musiqa.mp3 bo'lmasa, papkadagi
rem birinchi audio fayl (mp3, m4a, wav, aac, ogg, wma) olinadi.
rem MUSIQA_NAQAROT - qo'shiq faylida "We are the champions" deb boshlanadigan joy
rem (daqiqa:soniya). 3-video boshlanganda aynan shu joy chalinadi.
set "MUSIQA=musiqa.mp3"
set "MUSIQA_NAQAROT=00:34"
rem Musiqa balandligi (1 = asl), videolarning asl ovozi (0 = o'chiriladi)
set "MUSIQA_BALAND=0.8"
set "ASL_OVOZ=0.3"

rem Oxirida papkadagi BARCHA rasmlar (jpg, png...) nomi bo'yicha tartibda chiqadi.
rem Rasm ustiga yozuv: rasm bilan bir xil nomli .txt fayl (masalan IMG_1.txt)
rem Har bir rasm necha soniya turadi
set "RASM_SONIYA=4"

rem Yakuniy yozuv (yakun.png) necha soniya turadi - videoning eng oxirida
set "YAKUN=yakun.png"
set "YAKUN_SONIYA=6"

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
set "FF=ffmpeg -hide_banner -loglevel error -y"

if exist tmp rmdir /s /q tmp
mkdir tmp
type nul >tmp\oldi.txt
type nul >tmp\keyin.txt

echo [1/6] 1-video tayyorlanmoqda...
%FF% -i "%VIDEO1%" -vf "%VF%" %ENC% tmp\seg01.mp4 || goto :xato
echo file 'seg01.mp4'>>tmp\oldi.txt

echo [2/6] 2-videodan bo'laklar olinmoqda...
if %V2_SONI% EQU 0 goto :v2siz
call :davom "%VIDEO2%" D2
set /a QADAM=D2/(V2_SONI+1)/1000
for /L %%i in (1,1,%V2_SONI%) do call :bolak %%i || goto :xato
:v2siz

echo [3/6] 3-videodan kubok qismi kesilmoqda...
set "TO3="
if not "%V3_OXIR%"=="" set "TO3=-to %V3_OXIR%"
%FF% -i "%VIDEO3%" -ss %V3_BOSH% %TO3% -vf "%VF%" %ENC% tmp\seg03.mp4 || goto :xato
echo file 'seg03.mp4'>>tmp\keyin.txt

echo [4/6] Rasmlar va yozuvlar qo'shilmoqda...
set N=0
for %%f in (*.jpg *.jpeg *.png *.webp *.bmp) do if /i not "%%~nxf"=="%YAKUN%" call :rasm "%%f" || goto :xato
if %N% EQU 0 echo DIQQAT: papkada rasm topilmadi.
echo Rasmlar soni: %N%
if not exist "%YAKUN%" goto :yakunsiz
set /a YST=YAKUN_SONIYA-1
%FF% -loop 1 -t %YAKUN_SONIYA% -i "%YAKUN%" -f lavfi -t %YAKUN_SONIYA% -i anullsrc=r=48000:cl=stereo -vf "%VF%,fade=t=in:d=1,fade=t=out:st=%YST%:d=1" %ENC% -shortest tmp\yakun.mp4 || goto :xato
echo file 'yakun.mp4'>>tmp\keyin.txt
:yakunsiz

echo [5/6] Videolar birlashtirilmoqda...
%FF% -f concat -safe 0 -i tmp\oldi.txt -c copy tmp\oldi.mp4 || goto :xato
echo file 'oldi.mp4'>tmp\hammasi.txt
type tmp\keyin.txt>>tmp\hammasi.txt
%FF% -f concat -safe 0 -i tmp\hammasi.txt -c copy tmp\joined.mp4 || goto :xato

if exist "%MUSIQA%" goto :musiqabor
set "MUSIQA="
for %%m in (*.mp3 *.m4a *.wav *.aac *.ogg *.wma) do if not defined MUSIQA set "MUSIQA=%%m"
if defined MUSIQA goto :musiqabor
echo.
echo DIQQAT: papkada qo'shiq fayli (mp3, m4a, wav...) topilmadi. Video qo'shiqsiz chiqadi.
copy /y tmp\joined.mp4 "%NATIJA%" >nul
goto :tayyor
:musiqabor
echo Qo'shiq: %MUSIQA%

echo [6/6] Qo'shiq qo'yilmoqda...
rem P = 3-video boshlanadigan vaqt, C = naqarot vaqti, L = qo'shiq uzunligi (ms)
call :davom tmp\oldi.mp4 P
call :davom "%MUSIQA%" L
call :davom tmp\joined.mp4 T
for /f "tokens=1,2 delims=:" %%a in ("%MUSIQA_NAQAROT%") do set /a C=(1%%a-100)*60000+(1%%b-100)*1000
rem qo'shiqni qayerdan boshlash kerakki, P vaqtida naqarot kelsin
set /a OFF=((C-P) %% L + L) %% L
set /a OS=OFF/1000, OM=OFF%%1000+1000
set /a FADE=T/1000-3
if %FADE% LSS 0 set FADE=0

%FF% -i tmp\joined.mp4 -stream_loop -1 -i "%MUSIQA%" -filter_complex "[0:a]volume=%ASL_OVOZ%[a0];[1:a]atrim=start=%OS%.%OM:~1%,asetpts=PTS-STARTPTS,volume=%MUSIQA_BALAND%,afade=t=in:d=1,afade=t=out:st=%FADE%:d=3[a1];[a0][a1]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest "%NATIJA%" || goto :xato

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

rem ---- fayl davomiyligi millisekundda: call :davom fayl ozgaruvchi ----
:davom
set "DI=0"
set "DF=000"
for /f "tokens=1,2 delims=." %%a in ('ffprobe -v error -show_entries format^=duration -of csv^=p^=0 "%~1"') do (
  set "DI=%%a"
  set "DF=%%b000"
)
set /a %2=DI*1000+1%DF:~0,3%-1000
exit /b 0

rem ---- 2-videodan bitta bo'lak ----
:bolak
set /a S=QADAM*%1
%FF% -ss %S% -t %V2_UZUNLIK% -i "%VIDEO2%" -vf "%VF%" %ENC% tmp\v2_%1.mp4 || exit /b 1
echo file 'v2_%1.mp4'>>tmp\oldi.txt
exit /b 0

rem ---- bitta rasmni videoga aylantirish (yozuvi bilan) ----
:rasm
set /a N+=1
set /a FST=RASM_SONIYA-1
set "IMG=%~1"
set "TXT=%~n1.txt"
set "DT="
if not exist "%TXT%" goto :yozuvsiz
set "DT=,drawtext=fontfile='%SHRIFT%':textfile='%TXT%':fontcolor=white:fontsize=%SHRIFT_OLCHAM%:line_spacing=12:box=1:boxcolor=black@0.55:boxborderw=24:x=(w-text_w)/2:y=h-text_h-90"
:yozuvsiz
%FF% -loop 1 -t %RASM_SONIYA% -i "%IMG%" -f lavfi -t %RASM_SONIYA% -i anullsrc=r=48000:cl=stereo -vf "%VF%%DT%,fade=t=in:d=0.5,fade=t=out:st=%FST%:d=1" %ENC% -shortest tmp\img%N%.mp4 || exit /b 1
echo file 'img%N%.mp4'>>tmp\keyin.txt
exit /b 0
