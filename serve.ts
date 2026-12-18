// Tiny static server for playing Alley Duel locally: node serve.ts
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameRoot = join(fileURLToPath(new URL(".", import.meta.url)), "game");
const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname));
  const file = join(gameRoot, path === "/" ? "index.html" : path);
  if (!file.startsWith(gameRoot)) {
    response.writeHead(403).end("outside the alley");
    return;
  }
  try {
    const body = await readFile(file);
    response.writeHead(200, { "content-type": contentTypes[extname(file)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404).end("no such table");
  }
}).listen(8080, () => console.log("Alley Duel at http://localhost:8080"));
