#!/usr/bin/env python3
"""Rebuild the portable edition without a package manager or network connection."""
import argparse
import base64
import html
import json
import re
from pathlib import Path

ROOT=Path(__file__).resolve().parent
DIST=ROOT/"dist"
LIGHT=ROOT/"tools"/"compact"
MIME={".woff2":"font/woff2",".ttf":"font/ttf",".svg":"image/svg+xml",".webp":"image/webp"}


def inline_asset(name,compact=False):
    p=DIST/name
    if compact and p.suffix in {".webp",".woff2"} and p.name!="IslandJP.woff2":
        p=LIGHT/p.name
    encoded=base64.b64encode(p.read_bytes()).decode("ascii")
    return "data:"+MIME[p.suffix]+";base64,"+encoded


def build(compact=False):
    doc=(DIST/"index.html").read_text(encoding="utf-8")
    css=(DIST/"theme.css").read_text(encoding="utf-8")
    if compact:
        css=re.sub(r'^@font-face\{font-family:Lato;[^\n]*\n','',css,flags=re.M)
        css=css.replace('.ttf")','.woff2")')
        css=css.replace('Lato,IslandThai,Arial','Lato,Arial,IslandThai')
        doc=doc.replace('<title>Inselpost · Sprachreise</title>', '<title>Inselpost · Kompakt</title>')
    css=re.sub(r'url\("(assets/[^"]+)"\)',lambda m:'url("'+inline_asset(m[1],compact)+'")',css)
    doc=doc.replace('href="assets/post.svg"','href="'+inline_asset('assets/post.svg')+'"')
    doc=doc.replace('<link rel="stylesheet" href="theme.css">','<style>\n'+css+'\n</style>')
    for filename in ["config.js","icons.js","engine.js","packs.js","thai.js","lessons.js","spoken.js","voices.js","game.js"]:
        contents=(DIST/filename).read_text(encoding="utf-8")
        if compact and filename=="config.js":
            contents+="\nwindow.INSELPOST_COMPACT=true;\n"
        if filename=="spoken.js":
            if compact:
                contents=(LIGHT/filename).read_text(encoding="utf-8")
            pre,body=contents.split('const VOICE_TRACKS=',1)
            tracks=json.loads(body.strip().removesuffix(';'))
            contents=pre+'const VOICE_TRACKS='+json.dumps(tracks,ensure_ascii=False,indent=1)+';\n'
        if "</script" in contents.lower():
            raise ValueError("Unexpected script end in "+filename)
        doc=doc.replace('<script src="'+filename+'"></script>','<script>\n'+contents+'\n</script>')
    notices="\n\n".join(p.read_text(encoding="utf-8") for p in sorted((DIST/"assets").glob("LICENSE-*.txt")))
    doc=doc.replace("</body>",'<template id="credits"><pre>'+html.escape(notices)+'</pre></template>\n</body>')
    assert '<script src=' not in doc and 'url("assets/' not in doc
    return doc


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--compact",action="store_true")
    parser.add_argument("output",nargs="?",type=Path)
    args=parser.parse_args()
    out=args.output or ROOT/("Inselpost-Kompakt.html" if args.compact else "Inselpost-Sprachreise.html")
    out.write_text(build(args.compact),encoding="utf-8")
    print(out)

