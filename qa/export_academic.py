"""Erzeugt die drei bearbeitbaren Word-Unterlagen und die PowerPoint-Datei mit Pandoc."""
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
ACADEMIC = ROOT / "docs/academic"
PRESENTATION = ROOT / "docs/presentation"


def export_concept(name):
    source = ACADEMIC / (name + ".md")
    content = source.read_text()
    if name == "DV_KONZEPT":
        # Word zeigt die bereits gerenderten Diagramme. Die Markdown-Fassung behält die Mermaid-Quellen.
        illustrations = ["../diagrams/kontext.png", "../../doku/datenmodell/er-diagramm.png", "../diagrams/schreibablauf.png"]
        pattern = r"```mermaid\n.*?\n```"
        if len(re.findall(pattern, content, re.S)) != len(illustrations):
            raise ValueError("Die Diagrammzuordnung für die Word-Ausgabe prüfen.")
        images = iter(illustrations)
        content = re.sub(pattern, lambda _: "![](" + next(images) + "){width=95%}", content, flags=re.S)
    subprocess.run(["pandoc", "-f", "markdown+pipe_tables+link_attributes", "--metadata", "lang=de-DE",
                    "-o", str(source.with_suffix(".docx"))], input=content, text=True, cwd=ACADEMIC, check=True)


if __name__ == "__main__":
    for concept in ["FACHKONZEPT", "DV_KONZEPT", "KI_KONZEPT"]:
        export_concept(concept)
    subprocess.run(["pandoc", "Folien.md", "--slide-level=2", "-o", "FA-Digital.pptx"],
                   cwd=PRESENTATION, check=True)
