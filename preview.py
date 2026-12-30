"""Loopback-only, hardened static PREVIEW; do not deploy as a production server."""
import argparse
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

BASE = Path(__file__).resolve().parent
SITE = BASE / "site"
HEADERS = json.loads((BASE / "deployment" / "security_headers.json").read_text())
EXPECTED = set(json.loads((BASE / "deployment" / "public_files.json").read_text()))
ACTUAL = {f.relative_to(SITE).as_posix() for f in SITE.rglob("*") if f.is_file() or f.is_symlink()}
if ACTUAL != EXPECTED or any((SITE / name).is_symlink() or not (SITE / name).resolve().is_relative_to(SITE) for name in EXPECTED):
    raise RuntimeError("The deployment directory differs from the reviewed public-file manifest.")
PUBLIC = {"/" + name for name in EXPECTED}
PUBLIC.add("/")

class Handler(SimpleHTTPRequestHandler):
    server_version = "WCO-Preview"
    sys_version = ""
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE), **kwargs)
    def allowed(self):
        port = self.server.server_port
        host = self.headers.get("Host", "")
        if host not in (f"127.0.0.1:{port}", f"localhost:{port}"):
            self.send_error(400, "Invalid Host")
            return False
        try:
            path = urlsplit(self.path).path
        except ValueError:
            self.send_error(400)
            return False
        if path not in PUBLIC:
            self.send_error(404)
            return False
        return True
    def do_GET(self):
        if self.allowed():
            super().do_GET()
    def do_HEAD(self):
        if self.allowed():
            super().do_HEAD()
    def do_POST(self):
        self.send_error(405)
    do_PUT = do_DELETE = do_PATCH = do_OPTIONS = do_POST
    def list_directory(self, path):
        self.send_error(404)
        return None
    def end_headers(self):
        for name, value in HEADERS.items():
            if name != "Strict-Transport-Security":
                self.send_header(name, value)
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8083)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        print(f"Preview: http://localhost:{server.server_port}", flush=True)
        try: server.serve_forever()
        except KeyboardInterrupt: pass

if __name__ == "__main__":
    main()
