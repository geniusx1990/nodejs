const http = require("http");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const {Transform} = require("stream");
const WebSocket = require("ws");
const {URL} = require("url");

let PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const TARGET_DIR = path.resolve(process.cwd(), "target");

function getContentType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    switch (ext) {
        case ".html":
            return "text/html; charset=utf-8";
        case ".css":
            return "text/css; charset=utf-8";
        case ".js":
            return "application/javascript; charset=utf-8";
        case ".png":
            return "image/png";
        case ".jpg":
        case ".jpeg":
            return "image/jpeg";
        default:
            return "application/octet-stream";
    }
}

function safeResolve(urlPath) {
    let rel = decodeURIComponent(urlPath || "/");
    if (rel.startsWith("/")) rel = rel.slice(1);
    if (rel === "") rel = "file.html";

    const abs = path.resolve(TARGET_DIR, rel);
    if (!abs.startsWith(TARGET_DIR)) return null;
    return abs;
}

function createInjectTransform(getPort) {
    let injected = false;
    let tail = "";

    return new Transform({
        transform(chunk, _, cb) {
            if (injected) return cb(null, chunk);

            const str = tail + chunk.toString();
            const idx = str.toLowerCase().lastIndexOf("</body>");

            if (idx !== -1) {
                injected = true;
                const script = `
<script>
(() => {
  const ws = new WebSocket("ws://" + location.hostname + ":${getPort()}");
  ws.onmessage = () => location.reload();
})();
</script>
`;
                return cb(null, Buffer.from(
                    str.slice(0, idx) + script + str.slice(idx)
                ));
            }

            tail = str.slice(-64);
            cb(null, Buffer.from(str.slice(0, str.length - 64)));
        },
        flush(cb) {
            cb(null, Buffer.from(tail));
        }
    });
}

// HTTP server

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const filePath = safeResolve(url.pathname);

    if (!filePath) {
        res.writeHead(403);
        return res.end("Forbidden");
    }

    try {
        const stat = await fsp.stat(filePath);
        if (!stat.isFile()) throw new Error();

        res.writeHead(200, {"Content-Type": getContentType(filePath)});
        const stream = fs.createReadStream(filePath);

        if (filePath.endsWith(".html")) {
            stream
                .pipe(createInjectTransform(() => PORT))
                .pipe(res);
        } else {
            stream.pipe(res);
        }
    } catch {
        res.writeHead(404);
        res.end("Not found");
    }
});

// WebSocket

const wss = new WebSocket.Server({server});

function broadcastReload() {
    for (const c of wss.clients) {
        if (c.readyState === WebSocket.OPEN) {
            c.send("reload");
        }
    }
}

// Directory watcher

fs.watch(TARGET_DIR, {recursive: true}, () => {
    broadcastReload();
});

// Start with auto-port

function start(port) {
    server.once("error", (err) => {
        if (err.code === "EADDRINUSE") {
            console.log(`Port ${port} busy → trying ${port + 1}`);
            start(port + 1);
        } else {
            throw err;
        }
    });

    server.listen(port, () => {
        PORT = port;
        console.log(`Live Server running at http://localhost:${PORT}`);
    });
}

start(PORT);
