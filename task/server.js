const http = require("http");
const fs = require("fs").promises;
const path = require("path");

const PORT = 3000;

function getContentType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === ".html") return "text/html; charset=utf-8";
    if (ext === ".css") return "text/css; charset=utf-8";
    if (ext === ".js") return "text/javascript; charset=utf-8";
    if (ext === ".png") return "image/png";
    if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
    if (ext === ".ico") return "image/x-icon";
    return "application/octet-stream";
}

const publicDir = path.join(__dirname, "public");

const server = http.createServer(async (req, res) => {
    try {
        if (req.url === "/request") {
            res.writeHead(200, {"Content-Type": "text/html; charset=utf-8"});

            const headersHtml = Object.entries(req.headers)
                .map(([k, v]) => `<li><b>${k}</b>: ${String(v)}</li>`)
                .join("");

            res.end(`
        <h1>Request details</h1>
        <ul>
          <li><b>Method</b>: ${req.method}</li>
          <li><b>URL</b>: ${req.url}</li>
          <li><b>HTTP version</b>: ${req.httpVersion}</li>
        </ul>
        <h2>Headers</h2>
        <ul>${headersHtml}</ul>
      `);
            return;
        }

        const urlPath = req.url === "/" ? "/index.html" : req.url;
        const filePath = path.join(publicDir, urlPath);

        const data = await fs.readFile(filePath);
        res.writeHead(200, {"Content-Type": getContentType(filePath)});
        res.end(data);
    } catch (err) {
        res.writeHead(404, {"Content-Type": "text/html; charset=utf-8"});
        res.end(`<h1>Not Found</h1><p>${req.url}</p>`);
    }
});

server.listen(PORT, () => {
    console.log(`Basic HTTP server running: http://localhost:${PORT}`);
});
