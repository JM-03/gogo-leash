// vidrec proxy-console — serves the PUBLIC console page (docs/console/) with
// its RPC rewritten to a local proxy, so the sandbox browser (no direct
// internet) can talk to the real QoreChain EVM RPC through Node. Same page,
// same vault, same chain — including the vendored qorex-types.mjs import.
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = "/home/hatch/workspace/qorechain-gogo-leash/docs/console";
const RPC_UPSTREAM = "https://evm-testnet.qore.host/";
const PORT = 8938;

const MIME = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript" };

const server = createServer(async (req, res) => {
  if (req.url === "/rpc" && req.method === "POST") {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    try {
      const up = await fetch(RPC_UPSTREAM, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: Buffer.concat(chunks),
      });
      res.writeHead(up.status, { "content-type": "application/json" });
      res.end(await up.text());
    } catch (e) {
      res.writeHead(502, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: String(e?.message ?? e) }));
    }
    return;
  }
  const path = req.url === "/" || req.url === "/console/" ? "/index.html" : req.url.split("?")[0];
  const file = join(ROOT, path);
  if (!existsSync(file) || !file.startsWith(ROOT)) {
    res.writeHead(404);
    res.end();
    return;
  }
  let body = readFileSync(file, "utf8");
  if (path.endsWith(".html")) {
    body = body.replace(
      "const RPC = 'https://evm-testnet.qore.host/';",
      "const RPC = '/rpc';"
    );
  }
  const ext = path.slice(path.lastIndexOf("."));
  res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream" });
  res.end(body);
});

server.listen(PORT, () => console.log(`console proxy on :${PORT}`));
