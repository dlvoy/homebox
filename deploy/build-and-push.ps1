# Runs deploy/build-and-push.sh in WSL: builds the image and pushes it to registry.dzienia.pl.
# Usage: .\deploy\build-and-push.ps1 [registry-username]
#
# $env:REGISTRY_USERNAME and $env:REGISTRY_PASSWORD, when set in this PowerShell session, reach
# the script; without them it uses the stored registry login in WSL, or prompts.
$repo = (Resolve-Path "$PSScriptRoot\..").ProviderPath
$wslRepo = (& wsl.exe -e wslpath -a $repo | Select-Object -First 1).Trim()
if ($LASTEXITCODE -ne 0 -or -not $wslRepo) { throw "wslpath could not convert '$repo' (is WSL running?)" }

$saved = $env:WSLENV
try {
    $extra = @('REGISTRY_USERNAME', 'REGISTRY_PASSWORD') | Where-Object { Test-Path "Env:$_" }
    if ($extra) { $env:WSLENV = (@($saved) + $extra | Where-Object { $_ }) -join ':' }
    & wsl.exe --cd $wslRepo -e bash -lc 'exec bash deploy/build-and-push.sh "$@"' bash @args
} finally {
    $env:WSLENV = $saved
}
exit $LASTEXITCODE
