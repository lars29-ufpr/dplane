#!/usr/bin/env python3
import http.server
import shutil
import socket
import socketserver
import subprocess
import threading
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, format, *args):
        pass

class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True

def find_free_port(preferred=8765):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(("127.0.0.1", preferred)) != 0:
            return preferred
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]

def open_app_window(url):
    browsers = [
        "microsoft-edge", "microsoft-edge-stable",
        "google-chrome", "google-chrome-stable",
        "chromium", "chromium-browser", "brave-browser"
    ]
    for b in browsers:
        exe = shutil.which(b)
        if exe:
            try:
                subprocess.Popen(
                    [exe, f"--app={url}", "--window-size=1440,900"],
                    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
                )
                return
            except Exception:
                pass
    webbrowser.open(url)

def main():
    port = find_free_port()
    server = ThreadedHTTPServer(("127.0.0.1", port), QuietHandler)
    url = f"[http://127.0.0.1](http://127.0.0.1):{port}/index.html"
    print(f"dplane v3.0 rodando localmente em {url}")
    print("Pressione Ctrl+C para encerrar.")
    threading.Timer(0.35, open_app_window, args=(url,)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nEncerrando servidor local do dplane...")
        server.shutdown()

if __name__ == "__main__":
    main()
