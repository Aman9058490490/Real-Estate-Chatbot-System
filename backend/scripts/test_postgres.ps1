param(
    [string]$ComposeFile = "docker-compose.postgres-test.yml"
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Error "Docker is not installed or not in PATH. Install Docker Desktop first."
    exit 1
}

if (-not (Get-Command py -ErrorAction SilentlyContinue)) {
    Write-Error "Python launcher 'py' not found. Install Python 3.12+ with py launcher."
    exit 1
}

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$dbUrl = "postgresql+psycopg://klwin:klwin@127.0.0.1:54329/klwin"

try {
    docker compose -f $ComposeFile up -d --wait

    $env:DATABASE_URL = $dbUrl
    $env:TEST_DATABASE_URL = $dbUrl

    py -3.12 -m alembic upgrade head
    py -3.12 -m pytest -q
}
finally {
    docker compose -f $ComposeFile down -v
}
