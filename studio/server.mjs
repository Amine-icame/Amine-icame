// Serves the studio and saves the frames it renders: node studio/server.mjs, then open http://localhost:4321
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, normalize, extname } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".md": "text/plain; charset=utf-8" };
createServer(async (q, r) => {
  try {
    const url = new URL(q.url, "http://x"), path = normalize(decodeURIComponent(url.pathname)).replace(/^[\\/]+/, "");
    if (q.method === "POST") {
      const m = path.replace(/\\/g, "/").match(/^frames\/([a-z0-9-]+)\/(\d{4}|still)$/); if (!m) { r.writeHead(400).end(); return; }
      const dir = join(root, "studio", ".frames", m[1]); await mkdir(dir, { recursive: true });
      const parts = []; for await (const c of q) parts.push(c); await writeFile(join(dir, `${m[2]}.png`), Buffer.concat(parts)); r.writeHead(204).end(); return;
    }
    const file = join(root, path || "studio/index.html"); if (!file.startsWith(root)) throw 0;
    const body = await readFile(file);
    r.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
  } catch { r.writeHead(404).end("not found"); }
}).listen(4321, "127.0.0.1", () => console.log("studio on http://localhost:4321"));
