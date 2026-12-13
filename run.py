"""
Zero-dependency local launcher & offline PDF parser fallback for UniCV Studio.
Run: python run.py
"""
import http.server
import io
import json
import os
import re
import socketserver
import threading
import webbrowser
import zlib

PORT = 8080
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))


def _unescape_pdf_string(raw_bytes):
    """Decode a PDF literal string (...) handling basic escapes."""
    out = bytearray()
    i = 0
    n = len(raw_bytes)
    while i < n:
        b = raw_bytes[i]
        if b == 0x5C and i + 1 < n:  # backslash
            nxt = raw_bytes[i + 1]
            escapes = {
                ord('n'): 0x0A, ord('r'): 0x0D, ord('t'): 0x09,
                ord('b'): 0x08, ord('f'): 0x0C,
                ord('('): ord('('), ord(')'): ord(')'), ord('\\'): ord('\\')
            }
            if nxt in escapes:
                out.append(escapes[nxt])
                i += 2
                continue
            # Octal escape \ddd
            if 0x30 <= nxt <= 0x37:
                oct_digits = bytes([nxt])
                j = i + 2
                while j < n and len(oct_digits) < 3 and 0x30 <= raw_bytes[j] <= 0x37:
                    oct_digits += bytes([raw_bytes[j]])
                    j += 1
                out.append(int(oct_digits, 8) & 0xFF)
                i = j
                continue
        out.append(b)
        i += 1
    try:
        return out.decode('utf-8')
    except UnicodeDecodeError:
        return out.decode('latin-1', errors='ignore')


def _extract_text_from_content_stream(stream_bytes):
    """Extract text lines from a PDF content stream (BT ... ET blocks)."""
    lines = []
    # Find text blocks BT ... ET
    for block in re.findall(rb'BT\b(.*?)\bET', stream_bytes, flags=re.DOTALL):
        buf = []
        # Match literal strings (...) followed by Tj or inside [...] TJ
        for match in re.finditer(rb'\(((?:\\.|[^\\)])*)\)\s*Tj|\[(.*?)\]\s*TJ|\bT\*|\bTd\b|\bTD\b', block, flags=re.DOTALL):
            if match.group(1) is not None:
                buf.append(_unescape_pdf_string(match.group(1)))
            elif match.group(2) is not None:
                parts = re.findall(rb'\(((?:\\.|[^\\)])*)\)', match.group(2))
                buf.append(''.join(_unescape_pdf_string(p) for p in parts))
            else:
                text = ''.join(buf).strip()
                if text:
                    lines.append(text)
                buf = []
        tail = ''.join(buf).strip()
        if tail:
            lines.append(tail)
    return lines


def extract_pdf_lines_fallback(pdf_bytes):
    """Extract text lines from PDF bytes using pypdf if installed, else built-in zlib parser."""
    # Try pypdf / PyPDF2 first if user happens to have it
    for mod_name in ('pypdf', 'PyPDF2'):
        try:
            mod = __import__(mod_name)
            reader = mod.PdfReader(io.BytesIO(pdf_bytes))
            lines = []
            for page in reader.pages:
                text = page.extract_text() or ''
                lines.extend([ln.strip() for ln in text.splitlines() if ln.strip()])
            return lines, len(reader.pages)
        except Exception:
            pass

    # Pure stdlib fallback: decompress FlateDecode streams & parse BT..ET text ops
    lines = []
    page_count = max(1, len(re.findall(rb'/Type\s*/Page\b', pdf_bytes)))
    for m in re.finditer(rb'stream\r?\n(.*?)\r?\nendstream', pdf_bytes, flags=re.DOTALL):
        raw = m.group(1)
        data = raw
        try:
            data = zlib.decompress(raw)
        except zlib.error:
            pass
        if b'BT' in data and (b'Tj' in data or b'TJ' in data):
            lines.extend(_extract_text_from_content_stream(data))

    return lines, page_count


class UniCVHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def do_POST(self):
        if self.path == '/api/parse-pdf':
            try:
                length = int(self.headers.get('Content-Length', 0))
                if length <= 0 or length > 25 * 1024 * 1024:
                    self._send_json(400, {'error': 'Invalid PDF size (max 25 MB).'})
                    return
                pdf_bytes = self.rfile.read(length)
                if not pdf_bytes.startswith(b'%PDF'):
                    self._send_json(400, {'error': 'Uploaded file does not look like a valid PDF.'})
                    return
                lines, num_pages = extract_pdf_lines_fallback(pdf_bytes)
                self._send_json(200, {'lines': lines, 'numPages': num_pages})
            except Exception as exc:
                self._send_json(500, {'error': str(exc)})
        else:
            self.send_error(404, 'Not Found')

    def _send_json(self, status, payload):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main():
    os.chdir(ROOT_DIR)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('127.0.0.1', PORT), UniCVHandler) as httpd:
        url = f'http://127.0.0.1:{PORT}/index.html'
        print(f'UniCV Studio running at {url}')
        print('Press Ctrl+C to stop.')
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\nShutting down UniCV Studio.')


if __name__ == '__main__':
    main()
