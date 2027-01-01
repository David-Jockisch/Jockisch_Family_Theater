@echo off
setlocal
cd /d "%~dp0"
echo JFT Game Playtimes - IGDB
echo.
git branch --show-current | findstr /x "mobile_importer" >nul || goto wrongbranch
for /f "delims=" %%A in ('git status --porcelain') do goto dirty
git pull --ff-only origin mobile_importer || goto failed
git rev-parse HEAD > "%TEMP%\jft-playtime-head.txt"
git rev-parse origin/mobile_importer > "%TEMP%\jft-playtime-remote.txt"
fc /b "%TEMP%\jft-playtime-head.txt" "%TEMP%\jft-playtime-remote.txt" >nul || goto ahead
node tools\igdb-playtimes.js || goto failed
echo.
echo The generated file is apps/collection/playtimes-data.mjs.
echo If the result looks good, publish ONLY this file to Collections.
choice /c YN /m "Publish the generated playtimes now"
if errorlevel 2 goto done
git diff --quiet -- apps/collection/playtimes-data.mjs && goto nochange
git add -- apps/collection/playtimes-data.mjs || goto failed
git commit --only -m "Publish IGDB game playtimes" -- apps/collection/playtimes-data.mjs || goto failed
git push origin mobile_importer || goto failed
echo Published. Refresh Collections after GitHub Pages rebuilds.
goto done
:wrongbranch
echo Please switch to the mobile_importer branch first.
goto failed
:dirty
echo There are existing local changes. Commit or resolve them before using this launcher.
goto failed
:ahead
echo Local branch differs from GitHub. Resolve your existing commits before publishing.
goto failed
:nochange
echo The catalog is unchanged.
goto done
:failed
echo Playtimes publishing stopped. Review the error above.
pause
exit /b 1
:done
pause
exit /b 0
