#!/usr/bin/env python3
"""SONORA local static server. Pure standard library, zero dependencies."""
import http.server
import os
import socket
import socketserver
import threading
import webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))
START_PORT = 8765


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".mp3": "audio/mpeg",
        ".svg": "image/svg+xml",
        ".json": "application/json; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass


class ThreadedServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    # On Windows SO_REUSEADDR lets a second process hijack an active listening port;
    # disable it there and use SO_EXCLUSIVEADDRUSE plus a TCP connect probe below.
    allow_reuse_address = (os.name != "nt")
    request_queue_size = 64
    daemon_threads = True

    def server_bind(self):
        if os.name == "nt":
            try:
                self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            except (AttributeError, OSError):
                pass
        super().server_bind()


def is_port_in_use(port):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(0.2)
    try:
        return s.connect_ex(("127.0.0.1", port)) == 0
    finally:
        s.close()


def main():
    os.chdir(ROOT)
    server = None
    port = START_PORT
    for candidate in range(START_PORT, START_PORT + 30):
        if is_port_in_use(candidate):
            continue
        try:
            server = ThreadedServer(("127.0.0.1", candidate), Handler)
            port = candidate
            break
        except OSError:
            continue
    if server is None:
        print("No free local port found between 8765 and 8794.")
        input("Press Enter to exit...")
        return

    url = f"http://127.0.0.1:{port}/"
    print("=" * 56, flush=True)
    print("  SONORA - Virtual Piano & Guitar Studio", flush=True)
    print(f"  Open in browser: {url}", flush=True)
    print("  Keep this window open while playing. Press Ctrl+C to stop.", flush=True)
    print("=" * 56, flush=True)
    def open_browser_safe():
        try:
            webbrowser.open(url)
        except Exception as exc:
            print(f"Could not open browser automatically ({exc}). Please open {url} manually.")

    threading.Timer(0.8, open_browser_safe).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
