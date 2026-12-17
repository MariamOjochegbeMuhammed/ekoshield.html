// Temporary local static file server used only for manual testing during
// development. Not part of the deployed site — safe to delete.
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = 8080;

const MIME = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain",
  ".xml": "application/xml", ".png": "image/png", ".jpg": "image/jpeg"
};

http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath === "/") urlPath = "/index.html";
  const filePath = path.join(root, urlPath);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found: " + urlPath);
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
}).listen(port, () => console.log("EkoShield dev server running at http://localhost:" + port));
