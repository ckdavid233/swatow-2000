"""Bundle a checked release, its two covers, copy and historical notes."""
import argparse
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile
from PIL import Image
from cinema import EDITIONS, verify


def bundle(with_phone=False, minute=False, copy=None):
    release = EDITIONS["minute" if minute else "release"]
    out = release.file.parent
    stem = EDITIONS["release"].stem
    verify(release.file, release, 1800)
    files = [(release.file, release.file.name)]
    if with_phone:
        mobile = EDITIONS["portrait" if minute else "phone"]
        verify(mobile.file, mobile, 1800)
        files.append((mobile.file, mobile.file.name))
    for name in [stem + "-横封面.jpg", stem + "-竖封面.jpg", "汕头小公园·四个年份.jpg"]:
        src = out / name
        with Image.open(src) as im:
            im.verify()
        files.append((src, name))
    if copy is not None:
        files.append((copy, stem + "-发布文案.txt"))
    dest = out / ("鱼灯亮时·一分钟发布包.zip" if minute else "鱼灯亮时·抖音发布包.zip")
    partial = dest.with_suffix(".partial.zip")
    with ZipFile(partial, "w", compression=ZIP_STORED) as archive:
        for src, name in files:
            archive.write(src, name)
    with ZipFile(partial) as archive:
        if archive.testzip() is not None or len(files) != len(archive.namelist()):
            raise IOError("Export failed integrity checks")
    partial.replace(dest)
    print(dest.name, len(files), round(dest.stat().st_size / 2**20, 2), "MiB")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--with-phone", action="store_true")
    parser.add_argument("--minute", action="store_true")
    parser.add_argument("--copy", type=Path, help="Optional local UTF-8 text for the post")
    args = parser.parse_args()
    bundle(args.with_phone, args.minute, args.copy)
