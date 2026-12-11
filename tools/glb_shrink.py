"""Shrink a GLB by downscaling its embedded textures (keeps meshes, skeleton and skin weights).

usage: python glb_shrink.py in.glb out.glb [max_texture_size=1024] [jpeg_quality=85]
"""
import io, json, struct, sys
from PIL import Image


def read_glb(path):
    data = open(path, 'rb').read()
    magic, version, length = struct.unpack_from('<III', data, 0)
    assert magic == 0x46546C67, 'not a GLB'
    off, js, binc = 12, None, b''
    while off < length:
        clen, ctype = struct.unpack_from('<II', data, off)
        chunk = data[off + 8: off + 8 + clen]
        if ctype == 0x4E4F534A:
            js = json.loads(chunk.decode('utf-8'))
        elif ctype == 0x004E4942:
            binc = chunk
        off += 8 + clen
    return js, binc


def write_glb(path, js, binc):
    jb = json.dumps(js, separators=(',', ':')).encode('utf-8')
    jb += b' ' * ((4 - len(jb) % 4) % 4)
    binc += b'\0' * ((4 - len(binc) % 4) % 4)
    total = 12 + 8 + len(jb) + 8 + len(binc)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(jb), 0x4E4F534A)); f.write(jb)
        f.write(struct.pack('<II', len(binc), 0x004E4942)); f.write(binc)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    max_size = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
    quality = int(sys.argv[4]) if len(sys.argv) > 4 else 85
    js, binc = read_glb(src)
    # editors (e.g. Miora) can store huge metadata in `extras`; the game does not need it
    for key in ('nodes', 'meshes', 'materials', 'scenes'):
        for item in js.get(key, []):
            item.pop('extras', None)
    views = js.get('bufferViews', [])
    replaced = {}
    for img in js.get('images', []):
        if 'bufferView' not in img:
            continue
        bv = views[img['bufferView']]
        raw = binc[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']]
        im = Image.open(io.BytesIO(raw))
        has_alpha = im.mode in ('RGBA', 'LA') and im.getextrema()[-1][0] < 255
        im.thumbnail((max_size, max_size), Image.LANCZOS)
        out = io.BytesIO()
        if has_alpha:
            im.save(out, 'PNG', optimize=True); img['mimeType'] = 'image/png'
        else:
            im.convert('RGB').save(out, 'JPEG', quality=quality, optimize=True); img['mimeType'] = 'image/jpeg'
        replaced[img['bufferView']] = out.getvalue()
        print(f"image {img.get('name', '?')}: {len(raw)//1024} KB -> {len(replaced[img['bufferView']])//1024} KB, {im.size}")
    # rebuild the binary chunk, view by view
    nb = bytearray()
    for i, bv in enumerate(views):
        data = replaced.get(i)
        if data is None:
            o = bv.get('byteOffset', 0); data = binc[o: o + bv['byteLength']]
        nb += b'\0' * ((4 - len(nb) % 4) % 4)
        bv['byteOffset'] = len(nb); bv['byteLength'] = len(data); bv['buffer'] = 0
        nb += data
    js['buffers'] = [{'byteLength': len(nb)}]
    write_glb(dst, js, bytes(nb))
    skins = len(js.get('skins', []))
    joints = [js['nodes'][j].get('name') for j in js['skins'][0]['joints']] if skins else []
    print(f"done: {dst}  skins={skins} joints={len(joints)} anims={len(js.get('animations', []))}")
    if joints:
        print('joints:', ', '.join(joints))


if __name__ == '__main__':
    main()
