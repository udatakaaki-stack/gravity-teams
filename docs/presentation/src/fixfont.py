import sys, zipfile, shutil, re
src = sys.argv[1]; tmp = src + ".tmp"
with zipfile.ZipFile(src) as zi, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zo:
    for it in zi.infolist():
        d = zi.read(it.filename)
        if it.filename.startswith("ppt/theme/theme"):
            t = d.decode("utf-8")
            t = t.replace('<a:ea typeface=""/>', '<a:ea typeface="Yu Gothic"/>')
            t = t.replace('script="Jpan" typeface="游ゴシック Light"', 'script="Jpan" typeface="游ゴシック"')
            d = t.encode("utf-8")
        zo.writestr(it, d)
shutil.move(tmp, src)
print("fonts fixed")
