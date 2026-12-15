#!/usr/bin/env python3
"""Optional offline re-recording of the German and English fallbacks, using libespeak-ng and LAME."""
import ctypes as C
from pathlib import Path
import array, json, base64, subprocess, argparse
BASE=Path(__file__).resolve().parents[1]
args=argparse.ArgumentParser()
args.add_argument('--compact',action='store_true')
compact=args.parse_args().compact
es=C.CDLL('libespeak-ng.so.1')
mp=C.CDLL('libmp3lame.so.0')
P=C.c_void_p
I=C.c_int
def function(lib,name,restype,*args):
    f=getattr(lib,name)
    f.restype=restype
    f.argtypes=list(args)
    return f

rate=es.espeak_Initialize(2,0,None,0x8000)
assert rate>10000
block=[]
@C.CFUNCTYPE(I,P,I,P)
def synth_callback(ptr,length,events):
    if ptr and length:
        block.append(C.string_at(ptr,2*length))
    return 0
es.espeak_SetSynthCallback(synth_callback)
synth=function(es,'espeak_Synth',I,C.c_char_p,C.c_size_t,I,I,I,I,P,P)
init=function(mp,'lame_init',P)
configure=[(function(mp,'lame_set_'+key,I,P,I),v) for key,v in
           [('num_channels',1),('in_samplerate',rate),('out_samplerate',16000 if compact else 22050),
            ('brate',16 if compact else 32),('mode',3),('quality',2 if compact else 5),('bWriteVbrTag',0)]]
start=function(mp,'lame_init_params',I,P)
write=function(mp,'lame_encode_buffer',I,P,P,P,I,P,I)
finish=function(mp,'lame_encode_flush',I,P,P,I)
close=function(mp,'lame_close',I,P)
def speech(text,lang,speaker):
    voice=(['de','en'][lang]+('+f3' if speaker=='Mira' else '+m3')).encode()
    assert es.espeak_SetVoiceByName(voice)==0
    assert es.espeak_SetParameter(1,152,0)==0
    block.clear()
    spoken=text.replace('Käpt’n','Kapitän').replace('“',' ').replace('”',' ').replace('«',' ').replace('»',' ')
    data=spoken.encode('utf8')
    rc=synth(data,len(data)+1,0,1,0,1|0x1000,None,None)
    assert rc==0
    raw=b''.join(block)
    samples=array.array('h',raw)
    assert len(samples)>rate*.28 and max(samples)>1000, (text,len(samples))
    # Keep a short break between words, without silence filling the timeline.
    end=len(samples)
    while end>1 and abs(samples[end-1])<40:end-=1
    length=min(len(samples),end+int(.13*rate))
    out=C.create_string_buffer(length*2+8192)
    encoder=init()
    try:
        for f,x in configure:assert f(encoder,x)==0
        assert start(encoder)==0
        size=write(encoder,raw,None,length,out,len(out))
        assert size>=0
        extra=finish(encoder,C.byref(out,size),len(out)-size)
        assert extra>0
        return base64.b64encode(out.raw[:size+extra]).decode('ascii')
    finally:
        close(encoder)
tracks=json.loads(subprocess.check_output(['node',str(BASE/'tools/audio_lines.cjs')]+(['--compact'] if compact else []),text=True))
for lang,catalog in enumerate(tracks):
    for text,speaker in catalog.items():
        catalog[text]=speech(text,lang,speaker)
    print(['DE','EN'][lang],len(catalog),'clips',sum(map(len,catalog.values())),flush=True)
out=BASE/('tools/compact/spoken.js' if compact else 'dist/spoken.js')
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text('// Offline fallback, eSpeak NG & LAME. Regenerate with tools/voices.py.\nconst VOICE_TRACKS='+json.dumps(tracks,ensure_ascii=False,separators=(',',':'))+';\n',encoding="utf-8")

