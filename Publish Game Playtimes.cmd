@echo off
setlocal
cd /d "%~dp0" || goto failed
echo JFT Game Playtimes - IGDB
echo.
where git.exe >nul 2>&1 || goto nogit
git rev-parse --is-inside-work-tree >nul 2>&1 || goto norepo
set "JFT_BRANCH="
for /f "delims=" %%B in ('git symbolic-ref --quiet --short HEAD') do set "JFT_BRANCH=%%B"
if not defined JFT_BRANCH goto detached
echo Repository: "%CD%"
echo Git branch: %JFT_BRANCH%
if /i not "%JFT_BRANCH%"=="mobile_importer" goto wrongbranch
git status --porcelain >nul || goto failed
for /f "delims=" %%A in ('git status --porcelain') do goto dirty
git pull --ff-only origin mobile_importer || goto failed
set "JFT_HEAD="
set "JFT_REMOTE="
for /f "delims=" %%H in ('git rev-parse HEAD') do set "JFT_HEAD=%%H"
for /f "delims=" %%H in ('git rev-parse origin/mobile_importer') do set "JFT_REMOTE=%%H"
if not defined JFT_HEAD goto failed
if not defined JFT_REMOTE goto failed
if not "%JFT_HEAD%"=="%JFT_REMOTE%" goto ahead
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
echo Git actually reports branch "%JFT_BRANCH%".
echo Open the JFT folder in VS Code and switch to mobile_importer first.
goto failed
:nogit
echo Git is not on this Command Prompt's PATH.
echo Open the JFT project in VS Code, open its terminal, and run this launcher there.
goto failed
:norepo
echo Git cannot find a repository in "%CD%".
echo Run this launcher from the root of your JFT repository.
goto failed
:detached
echo Git reports a detached HEAD or could not read the branch.
echo Open the JFT repository in VS Code and check git status.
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
