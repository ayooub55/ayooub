#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fabrique des versions HTML autonomes (un seul fichier, images incluses) des
pages de révision, pour les télécharger et les ouvrir hors ligne.

  index.html                           -> cours/biochimie-structurale-cours-hors-ligne.html
  cours/biochimie-fiche-expliquee.html -> cours/biochimie-fiche-expliquee-hors-ligne.html

et, à la racine, deux fichiers « projet entier » à envoyer tel quel :
  index.html          -> index-autonome.html          (le site, un seul fichier)
  telechargements.html -> telechargements-autonome.html (la page des téléchargements)

Les images référencées sont converties en data: URI (base64) : le fichier
obtenu fonctionne sans dossier voisin, sans serveur et sans internet.

Usage : python3 tools/build_offline.py
"""

import base64
import mimetypes
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent

PAGES = [
    ("index.html", "cours/biochimie-structurale-cours-hors-ligne.html"),
    ("cours/biochimie-fiche-expliquee.html", "cours/biochimie-fiche-expliquee-hors-ligne.html"),
    ("index.html", "index-autonome.html"),
    ("telechargements.html", "telechargements-autonome.html"),
]

# Les pages à la racine incluent aussi les feuilles de style et les scripts locaux :
# le fichier devient vraiment autonome (aucun dossier voisin, aucune requête réseau).
INLINE_CSS_JS = {"index-autonome.html", "telechargements-autonome.html"}

DEFAULT_CSS = """
:root{--bg:#f6f8fb;--card:#fff;--ink:#1b2530;--muted:#5b6b7c;--line:#dfe6ee;--acc:#0f766e}
@media (prefers-color-scheme:dark){:root{--bg:#0d1620;--card:#131f2b;--ink:#e7eef6;--muted:#9fb0c0;--line:#243343;--acc:#3ddad0}}
html{background:var(--bg)}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}
a{color:var(--acc)}
.wrap{max-width:1080px;margin:0 auto;padding:0 18px}
.hero{background:linear-gradient(135deg,#12283f,#0f766e);color:#fff;padding:34px 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin:16px 0}
.btn{display:inline-block;padding:9px 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);text-decoration:none;font-weight:650}
.btn.p{background:#fcd34d;border-color:#fcd34d;color:#1b2530}
.note{color:var(--muted);font-size:14px}
"""

BANNER = (
    '<div style="position:fixed;left:0;right:0;bottom:0;z-index:99;background:#0f1c2b;color:#dbe6f2;'
    'font:13px/1.5 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;padding:8px 14px;'
    'box-shadow:0 -6px 18px rgba(0,0,0,.25)">'
    '<b style="color:#7dead9">Version hors ligne</b> — ce fichier contient tout le cours et ses images : '
    'aucune connexion n\'est nécessaire. Les liens vers Drive et les PDF du site ne fonctionnent '
    'qu\'avec une connexion.'
    '<span style="float:right;cursor:pointer;opacity:.75" onclick="this.parentNode.remove()">✕</span>'
    '</div>'
)


def inline_images(html_text, base_dir):
    """Remplace chaque src="..." local par un data: URI."""
    def repl(m):
        src = m.group(2)
        if src.startswith(("data:", "http://", "https://")):
            return m.group(0)
        path = (base_dir / src).resolve()
        if not path.exists():
            return m.group(0)
        mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        b64 = base64.b64encode(path.read_bytes()).decode("ascii")
        return '%s="data:%s;base64,%s"' % (m.group(1), mime, b64)

    return re.sub(r'\b(src)="([^"]+)"', repl, html_text)


FOLDER = "https://drive.google.com/drive/folders/1lSD3Jn6nN3pMgqYK5POfiY0XiL9kOWCd"

# Dans les fichiers « projet entier », les fichiers voisins n'existent pas : on renvoie
# les liens locaux vers la copie Drive correspondante, pour qu'aucun bouton ne casse.
DRIVE_MAP = {
    "cours/biochimie-structurale-cours-hors-ligne.html":
        "https://drive.google.com/file/d/1Ffo--ioYEzeXSnI6FXAexKxTgDqENuef/view",
    "cours/biochimie-structurale-cours.pdf":
        "https://drive.google.com/file/d/17HLQyk4cpYAN_jCg-rTBzrds4QUOZm4y/view",
    "cours/biochimie-fiche-expliquee-hors-ligne.html":
        "https://drive.google.com/file/d/1s8arT0ct6CfQlnPn3mtXxRbYPQgrtv_v/view",
    "cours/biochimie-fiche-expliquee.html":
        "https://drive.google.com/file/d/1s8arT0ct6CfQlnPn3mtXxRbYPQgrtv_v/view",
    "cours/biochimie-fiche-expliquee.pdf":
        "https://drive.google.com/file/d/14SHp7nwEMr7aDwqUROaIHPypo7SjYQYA/view",
    "cours/plan-biochimie-structurale.pdf":
        "https://drive.google.com/file/d/13SdxeMcayL3izZNZb3h79XicwGWra9QP/view",
    "cours/biochimie-structurale.html": FOLDER,
    "cours/biochimie-structurale-plan.html": FOLDER,
    "cours/biochimie-structurale-naamane-93-diapos.pdf": FOLDER,
    "telechargements.html": "telechargements.html",
    "portail.html": FOLDER,
    "documents.html": FOLDER,
    "biochimie.html": FOLDER,
}


def remap_links(html_text):
    def repl(m):
        href = m.group(1)
        if href in DRIVE_MAP:
            return 'href="%s" target="_blank" rel="noopener"' % DRIVE_MAP[href]
        return m.group(0)
    return re.sub(r'href="([^"]+)"', repl, html_text)


def inline_css_js(html_text, base_dir):
    """Remplace <link rel=stylesheet href=...> et <script src=...> locaux par leur contenu."""
    def css_repl(m):
        href = m.group(2)
        if href.startswith(("data:", "http://", "https://", "//")):
            return m.group(0)
        path = (base_dir / href).resolve()
        if not path.exists():
            return m.group(0)
        return "<style>\n%s\n</style>" % path.read_text(encoding="utf-8")

    def js_repl(m):
        src = m.group(2)
        if src.startswith(("data:", "http://", "https://", "//")):
            return m.group(0)
        path = (base_dir / src).resolve()
        if not path.exists():
            return m.group(0)
        return "<script>\n%s\n</script>" % path.read_text(encoding="utf-8")

    html_text = re.sub(
        r'<link\b[^>]*?\bhref="([^"]+)"[^>]*>',
        lambda m: (css_repl(m) if "stylesheet" in m.group(0) else m.group(0)),
        html_text)
    html_text = re.sub(r'<script\b[^>]*?\bsrc="([^"]+)"[^>]*>\s*</script>', js_repl, html_text)
    return html_text


def build():
    for src_rel, out_rel in PAGES:
        src = ROOT / src_rel
        out = ROOT / out_rel
        html_text = src.read_text(encoding="utf-8")

        before = len(html_text)
        if out_rel in INLINE_CSS_JS:   # fichiers « projet entier » : aucun voisin
            html_text = remap_links(html_text)
        if out_rel in INLINE_CSS_JS:
            html_text = inline_css_js(html_text, src.parent)
            if "<style>" not in html_text and "</style>" not in html_text:
                html_text = html_text.replace("</head>", "<style>%s</style>\n</head>" % DEFAULT_CSS, 1)
        html_text = inline_images(html_text, src.parent)

        # une seule page, mais un titre explicite
        html_text = html_text.replace(
            "<head>", "<head>\n<!-- Fichier autonome généré par tools/build_offline.py -->", 1)

        # bandeau d'information avant </body>
        if "</body>" in html_text:
            html_text = html_text.replace("</body>", BANNER + "\n</body>", 1)

        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html_text, encoding="utf-8")
        print("%-58s %6.1f Ko  (%+d Ko d'images incluses)"
              % (out_rel, out.stat().st_size / 1024,
                 round((len(html_text) - before) / 1024)))


if __name__ == "__main__":
    build()
