"""A read-only file over HTTP range requests, for pyarrow.parquet to read parts of remote Parquet files."""
import io, threading, requests

BLOCK = 1 << 20
_session = threading.local()

def session():
    s = getattr(_session, 's', None)
    if s is None:
        s = _session.s = requests.Session()
    return s

class HttpFile(io.RawIOBase):
    def __init__(self, url, size=None):
        self.url, self.pos, self.cache = url, 0, {}
        self.fetched = 0
        if size is None:
            r = session().head(url, timeout=60)
            r.raise_for_status()
            size = int(r.headers['Content-Length'])
        self.size = size
    def readable(self): return True
    def seekable(self): return True
    def tell(self): return self.pos
    def seek(self, off, whence=0):
        self.pos = off if whence == 0 else self.pos + off if whence == 1 else self.size + off
        return self.pos
    def _block(self, i):
        b = self.cache.get(i)
        if b is None:
            a, z = i * BLOCK, min(self.size, (i + 1) * BLOCK) - 1
            for attempt in range(4):
                try:
                    r = session().get(self.url, headers={'Range': f'bytes={a}-{z}'}, timeout=120)
                    r.raise_for_status()
                    b = r.content
                    break
                except Exception:
                    if attempt == 3: raise
            self.fetched += len(b)
            self.cache[i] = b
        return b
    def read(self, n=-1):
        if n is None or n < 0: n = self.size - self.pos
        n = max(0, min(n, self.size - self.pos))
        out = bytearray()
        while n > 0:
            i, off = divmod(self.pos, BLOCK)
            chunk = self._block(i)[off:off + n]
            out += chunk; self.pos += len(chunk); n -= len(chunk)
        return bytes(out)
    def readinto(self, b):
        d = self.read(len(b)); b[:len(d)] = d; return len(d)
