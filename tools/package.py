"""Build the Pages directory and portable release with Python and Node.js."""
import hashlib
from pathlib import Path
import shutil
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "_site"
RELEASE = ROOT / "release"
VERSION = "1.2"
ZIP = f"Inselpost-Vollversion-{VERSION}.zip"
COMPACT = f"Inselpost-Kompakt-{VERSION}.html"
GUIDE = f"Inselpost-DE-TH-{VERSION}.html"

def digest(data):
    return hashlib.sha256(data).hexdigest()

def source_files():
    files = ["README.md", "LICENSE", "CONTRIBUTING.md", "THIRD_PARTY.md",
             "CHANGELOG.md", "server.py", "build.py", "Inselpost-DE-TH.html"]
    for folder in ["dist", "tools", "tests"]:
        for item in (ROOT / folder).rglob("*"):
            if item.is_symlink():
                raise ValueError("Unexpected symlink " + str(item))
            if item.is_file() and item.suffix in {
                ".html", ".js", ".cjs", ".css", ".py", ".svg", ".webp", ".ttf", ".woff2", ".txt"
            } and not any(part.startswith(".") for part in item.relative_to(ROOT).parts):
                files.append(item.relative_to(ROOT).as_posix())
    return sorted(files)

def write_zip():
    checks = []
    with zipfile.ZipFile(RELEASE / ZIP, "w") as z:
        def write(name, data):
            info = zipfile.ZipInfo("Inselpost/" + name, (2026, 12, 15, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
        for path in source_files():
            data = (ROOT / path).read_bytes()
            if path == "README.md":
                data = data.replace(b"(screenshots/voyage.jpg)", b"(https://raw.githubusercontent.com/nobody55555/inselpost/v1.2.0/screenshots/voyage.jpg)")
                data = data.replace(b'src="screenshots/letter.jpg"', b'src="https://raw.githubusercontent.com/nobody55555/inselpost/v1.2.0/screenshots/letter.jpg"')
            write(path, data)
            checks.append(digest(data) + "  " + path + "\n")
        write("SHA256SUMS", "".join(checks).encode())

def main():
    RELEASE.mkdir(exist_ok=True)
    SITE.mkdir(exist_ok=True)
    subprocess.run(["node", "tools/review.cjs"], cwd=ROOT, check=True)
    subprocess.run([sys.executable, "-B", "build.py", "--compact", str(RELEASE / COMPACT)], cwd=ROOT, check=True)
    shutil.copyfile(ROOT / "Inselpost-DE-TH.html", RELEASE / GUIDE)
    for path in source_files():
        if path.startswith("dist/"):
            dest = SITE / path[5:]
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / path, dest)
    for route, file in [("compact", COMPACT), ("de-th", GUIDE)]:
        (SITE / route).mkdir(exist_ok=True)
        shutil.copyfile(RELEASE / file, SITE / route / "index.html")
    write_zip()
    sums = "".join(digest((RELEASE / name).read_bytes()) + "  " + name + "\n" for name in (ZIP, COMPACT, GUIDE))
    (RELEASE / "SHA256SUMS.txt").write_bytes(sums.encode())
    print(sums, end="")

if __name__ == "__main__":
    main()
