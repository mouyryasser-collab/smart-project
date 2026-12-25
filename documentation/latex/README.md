# Sources LaTeX

Ce dossier contient les versions PDF des rapports et des six diagrammes.

## Rapports
- `rapports/rapport-fonctionnel.tex`
- `rapports/rapport-conceptuel.tex`
- `rapports/rapport-technique.tex`

## Diagrammes
- `diagrammes/01-use-case-admin-user.tex`
- `diagrammes/02-architecture-5-couches.tex`
- `diagrammes/03-sequence-measurement.tex`
- `diagrammes/04-sequence-command.tex`
- `diagrammes/05-class-diagram.tex`
- `diagrammes/06-mongodb-collections-indexes.tex`

## Compilation sous Windows
Installer MiKTeX ou TeX Live, puis exécuter:

```powershell
Set-Location documentation\latex
.\build-latex.ps1
```

Les PDF seront créés dans les dossiers `rapports/` et `diagrammes/`.
