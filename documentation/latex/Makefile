.PHONY: all clean rapports diagrams

all: rapports diagrams

rapports:
	cd rapports && pdflatex -interaction=nonstopmode rapport-fonctionnel.tex
	cd rapports && pdflatex -interaction=nonstopmode rapport-conceptuel.tex
	cd rapports && pdflatex -interaction=nonstopmode rapport-technique.tex

diagrams:
	cd diagrammes && pdflatex -interaction=nonstopmode 01-use-case-admin-user.tex
	cd diagrammes && pdflatex -interaction=nonstopmode 02-architecture-5-couches.tex
	cd diagrammes && pdflatex -interaction=nonstopmode 03-sequence-measurement.tex
	cd diagrammes && pdflatex -interaction=nonstopmode 04-sequence-command.tex
	cd diagrammes && pdflatex -interaction=nonstopmode 05-class-diagram.tex
	cd diagrammes && pdflatex -interaction=nonstopmode 06-mongodb-collections-indexes.tex

clean:
	find . -type f \( -name '*.aux' -o -name '*.log' -o -name '*.out' -o -name '*.toc' -o -name '*.synctex.gz' \) -delete
