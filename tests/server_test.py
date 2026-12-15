"""Exercises the HTTP parser and gateway with memory streams only."""
import argparse
import email
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server as s

CARD={"post":"Heute segelt ein Blütenblatt auf meiner Teetasse.","kurs":1,"fracht":3}
def body(card):
    return json.dumps({"choices":[{"message":{"content":json.dumps(card)}}]}).encode()

class Stream:
    def __init__(self,data):
        self.out=io.BytesIO()
        self.data=data
    def makefile(self,*args):
        return io.BytesIO(self.data)
    def sendall(self,d):
        self.out.write(d)

ORIGIN="http://127.0.0.1:8765"

class TestBridge(unittest.TestCase):
    def setUp(self):
        self.args=argparse.Namespace(llm_port=8080,model='local-model',key_file=None)
        self.bridge=s.Bridge(self.args)

    def route(self,path="/api/post",data=s.TEST,origin=ORIGIN,method="POST",mime="application/json",host="127.0.0.1:8765"):
        data=json.dumps(data).encode()
        stream=Stream((f"{method} {path} HTTP/1.1\r\nHost: {host}\r\nOrigin: {origin}\r\nContent-Type: {mime}\r\nContent-Length: {len(data)}\r\n\r\n").encode()+data)
        s.Handler(stream,("127.0.0.1",0),None,bridge=self.bridge,origins={ORIGIN})
        head,content=stream.out.getvalue().split(b"\r\n\r\n",1)
        status,headers=head.split(b"\r\n",1)
        return int(status.split()[1]),email.message_from_bytes(headers),content

    def test_static(self):
        for name in [*s.FILES,""]:
            status,headers,content=self.route("/"+name,method="GET")
            self.assertEqual(status,200)
            self.assertGreater(len(content),5)
            self.assertEqual(int(headers["Content-Length"]),len(content))
            self.assertIn("frame-ancestors 'none'",headers["Content-Security-Policy"])
        self.assertIn(b"true",self.route("/config.js",method="GET")[2])
        self.assertIn(b"false",s.asset("/config.js",False)[1])
        for file in ["/server.py","/.env","/../README.md","/assets/../../server.py","/assets/","/..%2fserver.py"]:
            self.assertEqual(self.route(file,method="GET")[0],404)
        self.assertEqual(self.route("/",method="HEAD")[2],b"")

    def test_origin_and_limits(self):
        self.assertEqual(self.route(origin="https://unknown.example")[0],403)
        self.assertEqual(self.route(host="unknown.example")[0],403)
        self.assertEqual(self.route(mime="text/plain")[0],415)
        self.assertEqual(self.route(data={"x":"x"*550})[0],413)
        self.assertEqual(self.route(path="/v1/chat/completions")[0],404)
        for bad in [[],None,{**s.TEST,"tag":-1},{**s.TEST,"sterne":True},{**s.TEST,"variation":10000},{**s.TEST,"prompt":"free text"}]:
            self.assertEqual(self.route(data=bad)[0],400)

    def test_upstream(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(s.http.client,"HTTPConnection") as connect:
            file=Path(tmp)/"example.txt"
            file.write_text("EXAMPLE_TOKEN\n")
            self.args.key_file=file
            response=connect.return_value.getresponse.return_value
            response.status=200
            response.read.return_value=body(CARD)
            code,_,text=self.route()
            self.assertEqual(code,200)
            self.assertEqual(json.loads(text),CARD)
            connect.assert_called_once_with("127.0.0.1",8080,timeout=25)
            method,path,raw,headers=connect.return_value.request.call_args.args
            req=json.loads(raw)
            self.assertEqual((method,path),("POST","/v1/chat/completions"))
            self.assertEqual(headers["Authorization"],"Bearer EXAMPLE_TOKEN")
            self.assertEqual(req["model"],"local-model")
            self.assertFalse(req["chat_template_kwargs"]["enable_thinking"])
            self.assertEqual(req["response_format"]["json_schema"]["schema"],s.SCHEMA)
            self.assertNotIn(b"EXAMPLE_TOKEN",text+raw)
            self.assertEqual(self.route()[0],200)
            self.assertEqual(connect.call_count,1)
            self.assertEqual(self.route(data={**s.TEST,"variation":88})[0],429)
            self.assertTrue(connect.return_value.close.called)

    def test_refusal(self):
        for val in [None,[],{**CARD,"kurs":True},{**CARD,"fracht":8},{**CARD,"post":"<svg onload='foo'>"},
                    {**CARD,"post":"Kontaktiere https://example.org"},{**CARD,"post":"Hier brauche ich eine Waffe."},
                    {**CARD,"post":"Ein Satz mit 40 Minuten."},{**CARD,"post":"A"*201}]:
            with self.assertRaises(ValueError):
                s.parse_card(body(val))

    def test_outage(self):
        with patch.object(self.bridge,'generate',side_effect=TimeoutError()):
            code,_,text=self.route()
            self.assertEqual(code,503)
            self.assertEqual(json.loads(text),{"status":"offline"})
        self.bridge.enabled=False
        self.assertEqual(self.route()[0],503)

    def test_concurrent(self):
        with self.bridge.lock:
            self.assertEqual(self.route()[0],429)

if __name__=="__main__":
    unittest.main()
