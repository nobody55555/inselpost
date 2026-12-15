#!/usr/bin/env python3
"""Inselpost | Python 3.10+, standard library. No file listing or general-purpose proxy."""
from __future__ import annotations

import argparse
from functools import partial
import http.client
import json
import os
from pathlib import Path
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import threading
import time
from urllib.parse import urlsplit

DIST = Path(__file__).resolve().parent / "dist"
ASSETS = {
    "IslandJP.woff2":"font/woff2", "LICENSE-Japanese.txt":"text/plain",
    "cargo.webp":"image/webp", "NotoSansThai-Regular.ttf":"font/ttf", "NotoSansThai-Bold.ttf":"font/ttf",
    "LICENSE-Thai.txt":"text/plain", "post.svg": "image/svg+xml", "see.webp": "image/webp", "post.webp": "image/webp",
    "Quicksand-Bold.ttf": "font/ttf", "Lato-Regular.ttf": "font/ttf", "Lato-Black.ttf": "font/ttf",
    "LICENSE-lato.txt": "text/plain", "LICENSE-quicksand.txt": "text/plain", "LICENSE-Icons.txt": "text/plain"
}
FILES = {"packs.js":"text/javascript", "thai.js":"text/javascript", "lessons.js":"text/javascript", "spoken.js":"text/javascript", "voices.js":"text/javascript",
         "index.html":"text/html", "game.js":"text/javascript", "icons.js":"text/javascript",
         "engine.js":"text/javascript", "config.js":"text/javascript", "theme.css":"text/css",
         **{"assets/"+k:v for k,v in ASSETS.items()}}
LIMITS = {"tag":(1,10_000_000),"sterne":(0,3),"wartezeit":(0,600),"zweig":(0,2),
          "motiv":(0,7),"anlass":(1,13),"variation":(0,9999),"fig":(0,1)}
OCCASIONS = ["", "Brief an Finn", "Verblasste Karte", "Spurensuche", "Laternenprobe",
             "Laternenlager", "Foto in einer Kiste", "Alter Film", "Liv kehrt zurück",
             "Farbfolien für Laternen", "Festlied", "Möwe aus Licht", "Lichterfest", "Post nach dem Fest"]
CARGO = ["Schallplatte","Windfahne","Saatgut","Bücher","Farben","Einladung","Papierboot","Noten"]
SCHEMA = {"type":"object","properties":{
    "post":{"type":"string","minLength":12,"maxLength":196},
    "kurs":{"type":"integer","enum":[0,1,2]},
    "fracht":{"type":"integer","enum":list(range(8))}},
    "required":["post","kurs","fracht"],"additionalProperties":False}
SYSTEM = """Du bist Autorin für das friedliche Familienspiel Inselpost auf einem See.
Antworte nur mit einem JSON-Objekt. post ist ein persönlicher, überraschender Miniaturbrief
in der Ich-Form auf Deutsch, ein bis zwei Sätze ohne Anrede oder Signatur, höchstens 180 Zeichen.
Erfinde ein konkretes kleines Erlebnis zum Anlass. Knüpfe an Motiv, letzten Erfolg oder Wartezeit an.
Keine Befehle, Fahranweisungen, Zeitangaben, Preise, Zahlen, Ortswechsel, Gewalt, Gefahr,
Politik, Erotik, Werbung, Links, Werkzeuge oder Meta-Kommentare. Kindgerecht und freundlich.
kurs ist deine Wahl für morgen: 0 viel Puffer, 1 normal, 2 knifflig. Gib bei wenigen Sternen
mehr Luft und bei wiederholtem Erfolg eine Herausforderung. fracht ist der Index einer passenden
nächsten Sendung. Wähle ein anderes Motiv. Beides sind ganze Zahlen."""
TEST = dict(tag=4,sterne=2,wartezeit=3,zweig=1,motiv=2,anlass=4,variation=407,fig=0)


def validate(data):
    if type(data) is not dict or set(data)!=set(LIMITS):
        raise ValueError("Ungültige Felder")
    for name,(lo,hi) in LIMITS.items():
        if type(data[name]) is not int or not lo<=data[name]<=hi:
            raise ValueError("Ungültiger Spielwert")
    if data["anlass"]!=min(data["tag"],13):
        raise ValueError("Falsches Kapitel")
    return data


def prompt(data, model):
    d=validate(data)
    context={"Figur":["Hafenmeisterin Mira","Leuchtturmwärter Finn"][d["fig"]],
             "Anlass":OCCASIONS[d["anlass"]], "Bisheriges Motiv":CARGO[d["motiv"]],
             "Geschichtszweig":["offen","Blüten","Sterne"][d["zweig"]],
             "Letzte Sterne von drei":d["sterne"], "Gewartete Minuten":d["wartezeit"],
             "Fracht zur Auswahl":dict(enumerate(CARGO)), "Spieltag":d["tag"], "Variation":d["variation"]}
    return {"model":model,"messages":[{"role":"system","content":SYSTEM},
            {"role":"user","content":json.dumps(context,ensure_ascii=False)}],
            "response_format":{"type":"json_schema","json_schema":{"name":"funkpost","strict":True,"schema":SCHEMA}},
            "stream":False,"max_tokens":244,"temperature":0.65,"repeat_penalty":1.12,
            "chat_template_kwargs":{"enable_thinking":False}}


def parse_card(body):
    message=json.loads(body)["choices"][0]["message"]["content"]
    obj=json.loads(message)
    if type(obj) is not dict or set(obj)!={"post","kurs","fracht"}:
        raise ValueError("Format")
    for name,n in (("kurs",3),("fracht",8)):
        if type(obj[name]) is not int or not 0<=obj[name]<n:
            raise ValueError("Index")
    post=obj["post"]
    if type(post) is not str or not 12<=len(post.strip())<=196:
        raise ValueError("Textlänge")
    if not re.fullmatch(r"[a-zA-ZäöüÄÖÜßéèÉÈàáâêîôûëïç ,.!?–—'’„“”«»…\-]+",post):
        raise ValueError("Zeichen")
    if re.search(r"krieg|gewalt|schiess|schieß|mord|töt|blut|waffe|sex|droh|terror|bomb|schlag|gefahr|https?|www\.",post,re.I):
        raise ValueError("Motiv")
    obj["post"]=post.strip()
    return obj


class Bridge:
    """All model requests are fixed-format and sent only to loopback."""
    def __init__(self, args):
        self.args=args
        self.enabled=args.llm_port is not None
        self.lock=threading.Lock()
        self.last=-1000.
        self.cache={}

    def generate(self, data):
        payload=json.dumps(prompt(data,self.args.model)).encode()
        headers={"Content-Type":"application/json"}
        keyfile=self.args.key_file
        if keyfile:
            token=Path(keyfile).expanduser().read_text().strip()
            if not token or any(c.isspace() for c in token):
                raise ValueError("Schlüsseldatei")
            headers["Authorization"]="Bearer "+token
        conn=http.client.HTTPConnection("127.0.0.1",self.args.llm_port,timeout=25)
        try:
            conn.request("POST","/v1/chat/completions",payload,headers)
            reply=conn.getresponse()
            if reply.status!=200:
                raise ValueError("Modell nicht bereit")
            return parse_card(reply.read(65536))
        finally:
            conn.close()

    def request(self,data):
        validate(data)
        if not self.enabled:
            return 503,{"status":"offline"}
        key=tuple(data[k] for k in LIMITS)
        if not self.lock.acquire(False):
            return 429,{"status":"busy"}
        try:
            if key in self.cache:
                return 200,self.cache[key]
            if time.monotonic()-self.last<2:
                return 429,{"status":"busy"}
            self.last=time.monotonic()
            try:
                card=self.generate(data)
            except (OSError,ValueError,TypeError,KeyError,IndexError,http.client.HTTPException,RecursionError):
                return 503,{"status":"offline"}
            if len(self.cache)>=96:
                del self.cache[next(iter(self.cache))]
            self.cache[key]=card
            return 200,card
        finally:
            self.lock.release()


def asset(path,enabled):
    name=path[1:] if path!="/" else "index.html"
    if name not in FILES:
        return None
    mime=FILES[name]
    if mime.startswith("text/"):
        mime+="; charset=utf-8"
    if name=="config.js" and enabled:
        return mime,b"window.INSELPOST_LLM = true;\n"
    return mime,(DIST/name).read_bytes()


class Handler(BaseHTTPRequestHandler):
    server_version="Inselpost"
    sys_version=""
    def __init__(self,*args,bridge,origins,**kw):
        self.bridge=bridge
        self.origins=origins
        self.hosts={urlsplit(url).netloc for url in self.origins}
        super().__init__(*args,**kw)

    def log_message(self,*args):
        pass

    def send_bytes(self,code,mime,body):
        self.send_response(code)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","private, max-age=86400" if mime.startswith(("image/","font/")) else "no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; media-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
        self.end_headers()
        if self.command!="HEAD":
            self.wfile.write(body)

    def send_json(self,status,d):
        self.send_bytes(status,"application/json; charset=utf-8",json.dumps(d,ensure_ascii=False).encode())

    def do_GET(self):
        if self.headers.get("Host") not in self.hosts:
            return self.send_json(403,{})
        path=self.path.split("?")[0]
        data=asset(path,self.bridge.enabled)
        if data is None:
            return self.send_json(404,{})
        self.send_bytes(200,*data)

    do_HEAD=do_GET

    def do_POST(self):
        origin=self.headers.get("Origin")
        if self.headers.get("Host") not in self.hosts or origin not in self.origins:
            return self.send_json(403,{})
        if self.path!="/api/post":
            return self.send_json(404,{})
        if self.headers.get_content_type()!="application/json" or self.headers.get("Transfer-Encoding"):
            return self.send_json(415,{})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 1<=n<=512:
                return self.send_json(413,{})
            data=validate(json.loads(self.rfile.read(n)))
        except (ValueError,TypeError,RecursionError):
            return self.send_json(400,{})
        self.send_json(*self.bridge.request(data))


def main():
    parser=argparse.ArgumentParser(description="Inselpost – Spielserver auf 127.0.0.1")
    parser.add_argument("--port",type=int,default=8765,help="Port für das Spiel")
    parser.add_argument("--llm-port",type=int,help="Lokaler Port für einen kompatiblen llama-server")
    parser.add_argument("--model",default="local-model")
    parser.add_argument("--key-file",type=Path,help="API-Schlüssel aus dieser Datei lesen")
    parser.add_argument("--origin",help="Zusätzlich erlaubte HTTPS-Origin hinter einem privaten Reverse-Proxy")
    parser.add_argument("--probe",action="store_true",help="Einmal echte Funkpost testen und beenden")
    args=parser.parse_args()
    if not 1<=args.port<=65535 or (args.llm_port is not None and not 1<=args.llm_port<=65535):
        parser.error("Port muss zwischen 1 und 65535 liegen.")
    if (args.probe or args.key_file) and args.llm_port is None:
        parser.error("--probe and --key-file require --llm-port")
    bridge=Bridge(args)
    if args.probe:
        code,result=bridge.request(TEST)
        if code!=200:
            raise SystemExit("Keine gültige Funkpost. Modell, Port und Schlüsseldatei prüfen.")
        print("Funkpost empfangen:", result["post"])
        return
    origins={f"http://127.0.0.1:{args.port}",f"http://localhost:{args.port}"}
    if args.origin:
        if not re.fullmatch(r"https://[a-zA-Z0-9.-]+(:[0-9]+)?",args.origin):
            parser.error("Origin im Format https://host.example ohne Pfad angeben.")
        origins.add(args.origin)
    handler=partial(Handler,bridge=bridge,origins=origins)
    with ThreadingHTTPServer(("127.0.0.1",args.port),handler) as httpd:
        print(f"Inselpost läuft auf http://127.0.0.1:{args.port}/  |  Funkpost: {'aktiv' if bridge.enabled else 'aus'}",flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__=="__main__":
    main()

