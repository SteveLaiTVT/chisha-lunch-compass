import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { handleApi } from '../server/api.mjs';
import { serve } from './http.mjs';

const staticRoot = fileURLToPath(new URL('../dist/', import.meta.url));
const args = process.argv.slice(2);
function option(name, fallback) {
  const index = args.indexOf(name);
  const inline = args.find(value => value.startsWith(name + '='));
  return inline?.slice(name.length + 1) || (index >= 0 && args[index + 1] && !args[index + 1].startsWith('-') ? args[index + 1] : fallback);
}
const host = option('--host', process.env.HOST || '0.0.0.0');
const port = Number(option('--port', process.env.PORT || '3000'));

async function readAsset(path) {
  try {
    return await readFile(join(staticRoot, path));
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) return null;
    throw error;
  }
}

createServer(async (req, res) => {
  try {
    const incomingHost = String(req.headers['x-forwarded-host'] || req.headers.host).split(',')[0].trim();
    const scheme = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
    const url = new URL(req.url, scheme + '://' + incomingHost);
    const init = { method: req.method, headers: req.headers };
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = req;
      init.duplex = 'half';
    }
    const response = await serve(new Request(url, init), process.env, handleApi, readAsset);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(response.body ? Buffer.from(await response.arrayBuffer()) : undefined);
  } catch {
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Unable to handle request');
  }
}).listen(port, host, () => console.log('Food Compass is listening on ' + host + ':' + port));
