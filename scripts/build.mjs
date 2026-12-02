import { execFileSync } from 'node:child_process';
import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(project, 'dist');
const output = join(dist, 'server');
const archive = resolve(process.argv[2] || join(tmpdir(), 'chisha-lunch-compass.tar.gz'));

async function filesIn(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || (directory === dist && entry.name === 'server')) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesIn(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

const staticAssets = {};
for (const file of (await filesIn(dist)).sort()) {
  const path = '/' + relative(dist, file).split(sep).join('/');
  staticAssets[path] = (await readFile(file)).toString('base64');
}
if (!staticAssets['/index.html']) throw new Error('Missing dist/index.html');
const catalog = await readFile(join(dist, 'catalog.js'), 'utf8');
const api = await readFile(join(project, 'server/api.mjs'), 'utf8');
const http = await readFile(join(project, 'scripts/http.mjs'), 'utf8');

// These are the three known ES modules used by this dependency-free Worker.
// Reject new imports explicitly so module changes cannot silently break production.
const catalogImport = /^import\s*\{([\w,\s]+)\}\s*from\s*['"]\.\.\/dist\/catalog\.js['"];?/m;
const imported = api.match(catalogImport);
if (!imported) throw new Error('Expected the API to import its selection functions from dist/catalog.js');
const declarations = source => source.replace(/^export\s+(?=(?:async\s+)?function|const\s)/gm, '');
const apiBody = declarations(api.replace(catalogImport, ''));
for (const source of [catalog, apiBody, http]) {
  if (/^\s*import\s/m.test(source)) throw new Error('Additional imports must be included in the Worker build');
}
const bundle = [
  'const catalogModule = (() => {',
  declarations(catalog),
  'return {' + imported[1] + '};\n})();',
  'const handleApi = (() => {',
  'const {' + imported[1] + '} = catalogModule;',
  apiBody,
  'return handleApi;\n})();',
  declarations(http),
  'const assets = ' + JSON.stringify(staticAssets) + ';',
  `function readAsset(path) {
  if (!Object.hasOwn(assets, path)) return null;
  const encoded = atob(assets[path]);
  return Uint8Array.from(encoded, ch => ch.charCodeAt(0));
}
export default {
  fetch(request, env) {
    return serve(request, env, handleApi, readAsset);
  }
};`,
].join('\n');
await mkdir(output, { recursive: true });
const destination = join(output, 'index.js');
const temporary = destination + '.tmp';
await writeFile(temporary, bundle);
await rename(temporary, destination);

// The Sites API requires a root manifest plus the Worker module under dist/server.
const manifest = JSON.parse(await readFile(join(project, '.openai/hosting.json'), 'utf8'));
if (!manifest.project_id || manifest.static) throw new Error('Expected a server-backed Sites manifest with project_id');
execFileSync('tar', ['-czf', archive + '.tmp', '-C', project, '.openai/hosting.json', 'dist/server/index.js'], { stdio: 'inherit' });
await rename(archive + '.tmp', archive);
console.log('Built ' + Object.keys(staticAssets).length + ' static assets and the API into ' + destination);
console.log(archive);
