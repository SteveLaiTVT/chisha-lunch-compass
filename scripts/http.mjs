export const mimeTypes = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  png: 'image/png',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  ico: 'image/x-icon',
  woff: 'font/woff',
  woff2: 'font/woff2',
  txt: 'text/plain; charset=utf-8',
};

export async function serve(request, env, handleApi, readAsset) {
  const { pathname } = new URL(request.url);
  if (pathname.startsWith('/api/')) return handleApi(request, env);

  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  let path;
  try {
    path = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
  } catch {
    return new Response('Invalid path', { status: 400 });
  }
  const segments = path.slice(1).split('/');
  if (segments.some(segment => !segment || segment.startsWith('.') || segment.includes('\\') || segment.includes('\0')) || segments[0] === 'server') {
    return new Response('Not found', { status: 404 });
  }

  const body = await readAsset(path);
  if (body == null) return new Response('Not found', { status: 404 });
  const extension = path.split('.').pop().toLowerCase();
  return new Response(request.method === 'HEAD' ? null : body, {
    headers: {
      'Content-Type': mimeTypes[extension] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    },
  });
}
