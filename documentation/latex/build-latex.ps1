$ErrorActionPreference = "Stop"

if (-not (Get-Command pdflatex -ErrorAction SilentlyContinue)) {
    Write-Error "pdflatex n'est pas installe. Installez MiKTeX ou TeX Live, puis relancez ce script."
}

$root = $PSScriptRoot
$targets = @(
    "rapports\rapport-fonctionnel.tex",
    "rapports\rapport-conceptuel.tex",
    "rapports\rapport-technique.tex",
    "diagrammes\01-use-case-admin-user.tex",
    "diagrammes\02-architecture-5-couches.tex",
    "diagrammes\03-sequence-measurement.tex",
    "diagrammes\04-sequence-command.tex",
    "diagrammes\05-class-diagram.tex",
    "diagrammes\06-mongodb-collections-indexes.tex"
)

foreach ($relative in $targets) {
    $path = Join-Path $root $relative
    $directory = Split-Path $path -Parent
    Push-Location $directory
    try {
        & pdflatex -interaction=nonstopmode -halt-on-error (Split-Path $path -Leaf)
        if ($LASTEXITCODE -ne 0) { throw "Compilation echoue pour $relative" }
    } finally {
        Pop-Location
    }
}

Write-Host "Compilation LaTeX terminee."
