@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; if (Test-Path .git) { $tracked=git ls-files -- .env; if ($LASTEXITCODE -ne 0 -or $tracked) { throw 'Update JFT first. Cannot confirm that .env is untracked.' } }; $lines=@(); if(Test-Path .env){ $lines=@(Get-Content .env | Where-Object { $_ -notmatch '^\s*(TWITCH_CLIENT_ID|TWITCH_CLIENT_SECRET|TMDB_ACCESS_TOKEN)\s*=' }) }; foreach($name in 'TWITCH_CLIENT_ID','TWITCH_CLIENT_SECRET','TMDB_ACCESS_TOKEN'){ $value=Read-Host $name -AsSecureString; if(!$value.Length){throw 'Empty value. No changes made.'}; $lines+=($name+'='+[System.Net.NetworkCredential]::new('', $value).Password.Trim()) }; [System.IO.File]::WriteAllLines((Join-Path $PWD '.env'),[string[]]$lines,[System.Text.UTF8Encoding]::new($false)); Write-Host 'Saved locally. Restart the JFT server.'"
pause
