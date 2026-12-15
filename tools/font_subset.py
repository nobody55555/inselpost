"""Optional local font maintenance for the static game. Requires Linux, HarfBuzz and woff2."""
from pathlib import Path
import ctypes as c
import re
import sys

root = Path(__file__).resolve().parents[1]
assets = root/'dist'/'assets'
compact = root/'tools'/'compact'
hb = c.CDLL('libharfbuzz.so.0')
sub = c.CDLL('libharfbuzz-subset.so.0')
enc = c.CDLL('libwoff2enc.so.1.0.2')
dec = c.CDLL('libwoff2dec.so.1.0.2')
P, N, Z = c.c_void_p, c.c_uint, c.c_size_t

def fn(lib, name, result, *params):
    func = getattr(lib, name)
    func.restype, func.argtypes = result, list(params)
    return func

blob_create = fn(hb,'hb_blob_create',P,P,N,N,P,P)
face_create = fn(hb,'hb_face_create',P,P,N)
get_blob = fn(hb,'hb_face_reference_blob',P,P)
get_bytes = fn(hb,'hb_blob_get_data',P,P,c.POINTER(N))
font_create = fn(hb,'hb_font_create',P,P)
glyph = fn(hb,'hb_font_get_nominal_glyph',c.c_int,P,N,c.POINTER(N))
new_input = fn(sub,'hb_subset_input_create_or_fail',P)
charset = fn(sub,'hb_subset_input_unicode_set',P,P)
add = fn(hb,'hb_set_add',None,P,N)
subset = fn(sub,'hb_subset_or_fail',P,P,P)
capacity = fn(enc,'_ZN5woff222MaxWOFF2CompressedSizeEPKhm',Z,P,Z)
compress = fn(enc,'_ZN5woff217ConvertTTFToWOFF2EPKhmPhPm',c.c_bool,P,Z,P,c.POINTER(Z))
decompress = fn(dec,'_ZN5woff217ConvertWOFF2ToTTFEPhmPKhm',c.c_bool,P,Z,P,Z)

def face(data):
    # Face 0 of NotoSansCJK-Regular.ttc is Japanese. HB_MEMORY_MODE_DUPLICATE copies the blob.
    return face_create(blob_create(data,len(data),0,None,None),0)

def check(data, chars):
    font = font_create(face(data))
    missing = [ch for ch in chars if not glyph(font,ord(ch),c.byref(N()))]
    if missing:
        raise ValueError('Missing glyphs '+''.join(missing))

def pack(data, output, chars=()):
    sz = Z(capacity(data,len(data)))
    target = c.create_string_buffer(sz.value)
    if not compress(data,len(data),target,c.byref(sz)):
        raise ValueError('Font encoding failed')
    result = target.raw[:sz.value]
    n = int.from_bytes(result[16:20],'big')
    decoded = c.create_string_buffer(n)
    if result[:4]!=b'wOF2' or not decompress(decoded,n,result,len(result)) or decoded.raw[:4]!=data[:4]:
        raise ValueError('Invalid WOFF2')
    check(decoded.raw, chars)
    print(output.name,len(data),'->',len(result),'bytes')
    output.write_bytes(result)

def japanese(path):
    text = ''.join((root/'dist'/file).read_text(encoding='utf-8') for file in ['game.js','packs.js','lessons.js'])
    chars = set(re.findall('[　-ヿ一-鿿！-￯]',text))
    chars.add('日')
    font = path.read_bytes()
    check(font, chars)
    conf = new_input()
    codepoints = charset(conf)
    for ch in sorted(chars):
        add(codepoints,ord(ch))
    # This is a horizontal Japanese subset. Keep only the horizontal default
    # glyphs from the Japanese face. Skip hinting and inline CFF subroutines.
    fn(sub,'hb_subset_input_set_flags',None,P,N)(conf,1|4)
    drop = fn(sub,'hb_subset_input_set',P,P,N)(conf,3)  # HB_SUBSET_SETS_DROP_TABLE_TAG
    for tag in ['BASE','GSUB','GPOS','GDEF','VORG','vmtx','vhea']:
        add(drop,int.from_bytes(tag.encode(),'big'))
    selected = subset(face(font),conf)
    if not selected:
        raise ValueError('Font subsetting failed')
    length = N()
    data = get_bytes(get_blob(selected),c.byref(length))
    print('Japanese characters',len(chars))
    pack(c.string_at(data,length.value),assets/'IslandJP.woff2',chars)

if __name__=='__main__':
    japanese(Path(sys.argv[1]) if len(sys.argv)>1 else Path('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'))
    for name in ['Quicksand-Bold','NotoSansThai-Regular','NotoSansThai-Bold']:
        pack((assets/(name+'.ttf')).read_bytes(),compact/(name+'.woff2'))
